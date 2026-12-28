// Traces to: L2-024, L2-033, L2-039, L2-040
using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Tests;

public sealed class TrustedFolderGuardTests
{
    [Theory]
    [InlineData("", HttpStatusCode.BadRequest)]
    [InlineData("   ", HttpStatusCode.BadRequest)]
    [InlineData(@"projects\tutti-hq", HttpStatusCode.BadRequest)]
    [InlineData(@"C:\projects\unallowlisted", HttpStatusCode.Forbidden)]
    [InlineData(@"C:\projects\tutti-hq\..\..\Windows\System32", HttpStatusCode.Forbidden)]
    [InlineData(@"\\server\share\folder", HttpStatusCode.Forbidden)]
    public async Task Validate_folder_rejects_empty_relative_traversal_unc_and_unallowlisted_paths(
        string path, HttpStatusCode expectedStatus)
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var res = await client.PostAsJsonAsync("/api/folders/validate", new { path });
        Assert.Equal(expectedStatus, res.StatusCode);

        if (expectedStatus == HttpStatusCode.Forbidden)
        {
            await factory.WithDbAsync(async db =>
            {
                Assert.True(await db.AuditEvents.AnyAsync(e => e.ActionType == "folder.rejected" && e.Outcome == "denied"));
            });
        }
    }

    [Fact]
    public async Task Symlink_or_junction_resolving_outside_trusted_roots_returns_403_and_audits()
    {
        var baseDir = Path.Combine(Path.GetTempPath(), "tutti-hq-symlink-" + Guid.NewGuid().ToString("n"));
        var trustedRoot = Path.Combine(baseDir, "trusted");
        var outsideDir = Path.Combine(baseDir, "outside");
        var linkPath = Path.Combine(trustedRoot, "escape-link");
        Directory.CreateDirectory(trustedRoot);
        Directory.CreateDirectory(outsideDir);

        try
        {
            var created = CreateDirectoryLink(linkPath, outsideDir);
            Assert.True(created, "Failed to create test symlink or directory junction.");

            using var factory = new TuttiHqFactory();
            var client = factory.CreateClient();

            var addRes = await client.PostAsJsonAsync("/api/settings/trusted-folders", new { path = trustedRoot });
            Assert.Equal(HttpStatusCode.Created, addRes.StatusCode);

            var validateRes = await client.PostAsJsonAsync("/api/folders/validate", new { path = linkPath });
            Assert.Equal(HttpStatusCode.Forbidden, validateRes.StatusCode);

            await factory.WithDbAsync(async db =>
            {
                Assert.True(await db.AuditEvents.AnyAsync(e =>
                    e.ActionType == "folder.rejected" && e.TargetId == linkPath && e.Outcome == "denied"));
            });
        }
        finally
        {
            try
            {
                if (Directory.Exists(linkPath))
                {
                    Directory.Delete(linkPath);
                }

                if (Directory.Exists(baseDir))
                {
                    Directory.Delete(baseDir, recursive: true);
                }
            }
            catch
            {
                // Best-effort cleanup of temp link directories.
            }
        }
    }

    [Fact]
    public async Task Existing_conversation_referencing_removed_trusted_folder_returns_403_on_followup()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        const string folder = @"C:\projects\ephemeral-repo";
        var addRes = await client.PostAsJsonAsync("/api/settings/trusted-folders", new { path = folder });
        Assert.Equal(HttpStatusCode.Created, addRes.StatusCode);

        var convRes = await client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "atlas",
            text = "Initial check",
            folder,
        });
        Assert.Equal(HttpStatusCode.Created, convRes.StatusCode);
        var conv = await convRes.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(conv);
        Assert.Equal(folder, conv.Folder);

        var removeRes = await client.DeleteAsync($"/api/settings/trusted-folders?path={Uri.EscapeDataString(folder)}");
        Assert.Equal(HttpStatusCode.OK, removeRes.StatusCode);

        var followupRes = await client.PostAsJsonAsync($"/api/conversations/{conv.Id}/messages", new
        {
            agentId = "atlas",
            text = "Run again",
            folder,
        });
        Assert.Equal(HttpStatusCode.Forbidden, followupRes.StatusCode);

        await factory.WithDbAsync(async db =>
        {
            Assert.True(await db.AuditEvents.AnyAsync(e =>
                e.ActionType == "folder.rejected" && e.TargetId == folder && e.Outcome == "denied"));
        });
    }

    [Fact]
    public async Task Valid_folder_scoped_run_references_folder_and_emits_structured_telemetry_and_audit()
    {
        var logs = new CapturingLoggerProvider();
        using var factory = new TelemetryTuttiHqFactory(logs);
        var client = factory.CreateClient();

        const string folder = @"C:\projects\tutti-hq";
        var res = await client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "tutti-bot",
            text = "Summarize workspace structure",
            folder,
        });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var conv = await res.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(conv);
        Assert.Contains(folder, conv.Messages[1].Text);

        var finishedLog = logs.Entries.FirstOrDefault(e =>
            e.State.TryGetValue("AgentId", out var a) && Equals(a, "tutti-bot")
            && e.State.TryGetValue("Folder", out var f) && Equals(f, folder)
            && e.State.ContainsKey("DurationMs")
            && e.State.TryGetValue("Outcome", out var o) && Equals(o, "success"));

        Assert.NotNull(finishedLog);
        Assert.True(Convert.ToDouble(finishedLog.State["DurationMs"]) >= 0);

        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        Assert.True(await db.AuditEvents.AnyAsync(e =>
            e.ActionType == "agent.run" && e.TargetId == "tutti-bot" && e.Outcome == "success"));
    }

    private static bool CreateDirectoryLink(string linkPath, string targetPath)
    {
        try
        {
            Directory.CreateSymbolicLink(linkPath, targetPath);
            return true;
        }
        catch (Exception) when (OperatingSystem.IsWindows())
        {
            using var proc = Process.Start(new ProcessStartInfo("cmd.exe", $"/c mklink /J \"{linkPath}\" \"{targetPath}\"")
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            });
            proc?.WaitForExit(5000);
            return proc?.ExitCode == 0 && Directory.Exists(linkPath);
        }
    }

    private sealed class TelemetryTuttiHqFactory(CapturingLoggerProvider logs) : WebApplicationFactory<Program>
    {
        private readonly string _tempDir = Path.Combine(Path.GetTempPath(), "tutti-hq-tel-" + Guid.NewGuid().ToString("n"));

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Development");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["TuttiHq:DatabasePath"] = Path.Combine(_tempDir, "test.db"),
                    ["TuttiHq:UploadsPath"] = Path.Combine(_tempDir, "uploads"),
                    ["TuttiHq:StaticRoot"] = "",
                });
            });
            builder.ConfigureLogging(logging => logging.AddProvider(logs));
        }

        protected override void Dispose(bool disposing)
        {
            base.Dispose(disposing);
            if (disposing && Directory.Exists(_tempDir))
            {
                try { Directory.Delete(_tempDir, recursive: true); } catch { }
            }
        }
    }

    private sealed class CapturingLoggerProvider : ILoggerProvider
    {
        public List<LogEntry> Entries { get; } = [];

        public ILogger CreateLogger(string categoryName) => new CapturingLogger(Entries);

        public void Dispose() { }
    }

    private sealed record LogEntry(LogLevel Level, string Message, IReadOnlyDictionary<string, object?> State);

    private sealed class CapturingLogger(List<LogEntry> entries) : ILogger
    {
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
        {
            var dict = new Dictionary<string, object?>(StringComparer.Ordinal);
            if (state is IEnumerable<KeyValuePair<string, object?>> kvps)
            {
                foreach (var kvp in kvps)
                {
                    dict[kvp.Key] = kvp.Value;
                }
            }

            lock (entries)
            {
                entries.Add(new LogEntry(logLevel, formatter(state, exception), dict));
            }
        }
    }
}
