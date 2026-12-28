// Traces to: L2-002, L2-013, L2-017
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using TuttiHq.Api.Contracts;
using Xunit;

namespace TuttiHq.Api.Tests;

public sealed class PulseAgentsTelemetryNoteApiTests : IDisposable
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly string _tempDir;
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public PulseAgentsTelemetryNoteApiTests()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), $"tutti-hq-tests-{Guid.NewGuid():N}");
        Directory.CreateDirectory(_tempDir);
        var dbPath = Path.Combine(_tempDir, "test.db");
        var uploadsPath = Path.Combine(_tempDir, "uploads");

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.UseSetting("TuttiHq:DatabasePath", dbPath);
            builder.UseSetting("TuttiHq:UploadsPath", uploadsPath);
            builder.UseSetting("TuttiHq:StaticRoot", "");
        });
        _client = _factory.CreateClient();
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
        try
        {
            if (Directory.Exists(_tempDir))
            {
                Directory.Delete(_tempDir, recursive: true);
            }
        }
        catch (IOException)
        {
            // Ignore transient SQLite handle release on Windows during test cleanup.
        }
    }

    // Traces to: L2-017 (AC2, AC3, AC4), L2-002 (AC3)
    [Fact]
    public async Task WorkspaceSeed_ContainsPulseAgentsAndTelemetryValues()
    {
        var snapshot = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(snapshot);

        var dailyHq = Assert.Single(snapshot.Dashboards, d => d.Name == "Daily HQ");
        Assert.Contains(dailyHq.Cards, c => c.Kind == "life-pulse" && c.Title == "Life Stack pulse");
        Assert.Contains(snapshot.LifeAreas, a => a.Id == "wife-and-kids" && a.Name == "Wife and Kids");

        var consulting = Assert.Single(snapshot.Dashboards, d => d.Name == "Consulting Command");
        Assert.Contains(consulting.Cards, c => c.Kind == "agents");
        Assert.Contains(consulting.Cards, c => c.Kind == "metrics");

        Assert.Equal(3, snapshot.Telemetry.Count);
        Assert.Contains(snapshot.Telemetry, m => m.Label == "Consulting" && m.Value == "32.5 hrs");
        Assert.Contains(snapshot.Telemetry, m => m.Label == "Photography" && m.Value == "3 shoots");
        Assert.Contains(snapshot.Telemetry, m => m.Label == "Savings rate" && m.Value == "34.2%");
    }

    // Traces to: L2-013 (AC2)
    [Fact]
    public async Task NoteCard_UpdateTitleAndBody_PersistsAcrossReload()
    {
        const string newTitle = "Studio checklist";
        const string newBody = "Export high-res stills and confirm Morales golden-hour call time.";

        var patchRes = await _client.PatchAsJsonAsync(
            "/api/dashboards/dash-photo/cards/cp-note",
            new PatchCardRequest(newTitle, newBody, null));
        Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);

        var updated = await patchRes.Content.ReadFromJsonAsync<CardDto>(JsonOptions);
        Assert.NotNull(updated);
        Assert.Equal(newTitle, updated.Title);
        Assert.Equal(newBody, updated.NoteBody);

        // Reload full workspace snapshot and verify persistence
        var snapshot = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(snapshot);
        var photo = Assert.Single(snapshot.Dashboards, d => d.Id == "dash-photo");
        var note = Assert.Single(photo.Cards, c => c.Id == "cp-note");
        Assert.Equal(newTitle, note.Title);
        Assert.Equal(newBody, note.NoteBody);
    }
}
