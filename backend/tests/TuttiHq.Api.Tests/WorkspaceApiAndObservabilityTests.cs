using System.Diagnostics;
using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;
using TuttiHq.Api.Middleware;
using Xunit;

namespace TuttiHq.Api.Tests;

public sealed class WorkspaceApiAndObservabilityTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    // Traces to: L2-041 (AC1, AC3), L2-043
    [Fact]
    public async Task GetWorkspace_CleanStoreWithoutCredentials_ReturnsCanonicalMagicPatternsSeed()
    {
        using var factory = new TuttiHqApiFactory();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/workspace");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.False(string.IsNullOrWhiteSpace(response.Headers.GetValues(CorrelationIdMiddleware.HeaderName).Single()));

        var snapshot = await response.Content.ReadFromJsonAsync<WorkspaceSnapshotDto>(JsonOptions);
        Assert.NotNull(snapshot);

        Assert.Equal("Quinntyne Brown", snapshot.Operator.Name);
        Assert.Equal("QB", snapshot.Operator.Initials);

        Assert.Equal(3, snapshot.Dashboards.Count);
        Assert.Equal("Daily HQ", snapshot.Dashboards.Single(d => d.Id == snapshot.DefaultDashboardId).Name);
        Assert.Contains(snapshot.Dashboards, d => d.Name == "Consulting Command");
        Assert.Contains(snapshot.Dashboards, d => d.Name == "Photo Side Hustle");

        Assert.Equal(7, snapshot.LifeAreas.Count);
        Assert.Equal(8, snapshot.Projects.Count);

        Assert.Equal(3, snapshot.FamilyMembers.Count);
        var vanessa = snapshot.FamilyMembers.Single(m => m.Name == "Vanessa Brown");
        var olivia = snapshot.FamilyMembers.Single(m => m.Name == "Olivia Brown");
        var makayla = snapshot.FamilyMembers.Single(m => m.Name == "Makayla Brown");
        Assert.Equal("#B84A39", vanessa.Tint);
        Assert.Equal("#3D5A6C", olivia.Tint);
        Assert.Equal("#1E7A56", makayla.Tint);

        Assert.Equal(8, snapshot.Agents.Count);
        var initials = snapshot.Agents.Select(a => a.Initials).ToHashSet(StringComparer.Ordinal);
        foreach (var expected in new[] { "LM", "NR", "PN", "VR", "ML" })
        {
            Assert.Contains(expected, initials);
        }

        Assert.Equal(4, snapshot.Conversations.Count);
        Assert.Equal(4, snapshot.ConversationTotal);
        Assert.Equal(7, snapshot.Documents.Count);
        Assert.Equal(4, snapshot.Videos.Count);

        Assert.Equal(
            [
                @"C:\projects\tutti-hq",
                @"C:\consulting\northstar-api",
                @"C:\photos\2026-chen-family",
                @"C:\Users\quinn\Documents\LifeStack",
            ],
            snapshot.Settings.TrustedFolders);
    }

    // Traces to: L2-041 (AC1)
    [Fact]
    public async Task Seeder_WhenCalledTwice_IsIdempotent()
    {
        using var factory = new TuttiHqApiFactory();
        _ = factory.CreateClient();

        await factory.WithDbAsync(async db =>
        {
            var seededAgain = await MagicPatternsDataSeeder.SeedAsync(db, DateTime.UtcNow);
            Assert.False(seededAgain);
            Assert.Equal(3, await db.Dashboards.CountAsync());
            Assert.Equal(7, await db.LifeAreas.CountAsync());
            Assert.Equal(8, await db.Projects.CountAsync());
            Assert.Equal(3, await db.FamilyMembers.CountAsync());
            Assert.Equal(8, await db.Agents.CountAsync());
        });
    }

    // Traces to: L2-034 (AC3)
    [Fact]
    public async Task GlobalExceptionMiddleware_UnhandledException_ReturnsSanitizedProblemDetailsWithCorrelationId()
    {
        const string expectedCorrelationId = "corr-unhandled-500-test";
        using var host = await new HostBuilder()
            .ConfigureWebHost(webBuilder =>
            {
                webBuilder.UseTestServer();
                webBuilder.ConfigureLogging(logging => logging.ClearProviders());
                webBuilder.Configure(app =>
                {
                    app.UseMiddleware<CorrelationIdMiddleware>();
                    app.UseMiddleware<GlobalExceptionMiddleware>();
                    app.Run(_ => throw new InvalidOperationException(
                        @"SQLite Error 1: SELECT * FROM Secrets at C:\server\private\TuttiHq.cs line 42"));
                });
            })
            .StartAsync();

        using var client = host.GetTestClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/boom");
        request.Headers.Add(CorrelationIdMiddleware.HeaderName, expectedCorrelationId);

        using var response = await client.SendAsync(request);
        var rawBody = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(expectedCorrelationId, response.Headers.GetValues(CorrelationIdMiddleware.HeaderName).Single());

        using var doc = JsonDocument.Parse(rawBody);
        var root = doc.RootElement;
        Assert.Equal(500, root.GetProperty("status").GetInt32());
        Assert.Equal("An unexpected error occurred.", root.GetProperty("title").GetString());
        Assert.Equal(expectedCorrelationId, root.GetProperty("correlationId").GetString());

        Assert.DoesNotContain("SQLite", rawBody, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("SELECT", rawBody, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain(@"C:\server", rawBody, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("StackTrace", rawBody, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("line 42", rawBody, StringComparison.OrdinalIgnoreCase);
    }

    // Traces to: L2-034 (AC1)
    [Fact]
    public async Task ProductionHttpsRequest_IncludesHstsHeaderWithRequiredDirectives()
    {
        using var factory = new TuttiHqApiFactory(environmentName: "Production");
        using var client = factory.CreateClient(new Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://tutti-hq.example.com"),
            AllowAutoRedirect = false,
        });

        using var response = await client.GetAsync("/healthz");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.TryGetValues("Strict-Transport-Security", out var values));
        var hsts = string.Join(";", values);
        Assert.Contains("includeSubDomains", hsts, StringComparison.OrdinalIgnoreCase);

        var maxAgeToken = hsts.Split(';', StringSplitOptions.TrimEntries)
            .FirstOrDefault(part => part.StartsWith("max-age=", StringComparison.OrdinalIgnoreCase));
        Assert.NotNull(maxAgeToken);
        var maxAgeSeconds = long.Parse(maxAgeToken["max-age=".Length..], CultureInfo.InvariantCulture);
        Assert.True(maxAgeSeconds >= 31536000, $"Expected HSTS max-age >= 31536000, got {maxAgeSeconds}");
    }

    // Traces to: L2-039 (AC1)
    [Fact]
    public async Task AuditedMutations_WriteAppendOnlyAuditRecordWithUtcTimestampOperatorAndCorrelationId()
    {
        using var factory = new TuttiHqApiFactory();
        using var client = factory.CreateClient();

        const string approvalCorrelation = "corr-audit-approval-001";
        using (var approveRequest = new HttpRequestMessage(HttpMethod.Post, "/api/approvals/ap-2/decision")
        {
            Content = JsonContent.Create(new { decision = "approve" }),
        })
        {
            approveRequest.Headers.Add(CorrelationIdMiddleware.HeaderName, approvalCorrelation);
            using var approveResponse = await client.SendAsync(approveRequest);
            Assert.Equal(HttpStatusCode.NoContent, approveResponse.StatusCode);
            Assert.Equal(approvalCorrelation, approveResponse.Headers.GetValues(CorrelationIdMiddleware.HeaderName).Single());
        }

        const string folderCorrelation = "corr-audit-folder-002";
        using (var folderRequest = new HttpRequestMessage(HttpMethod.Post, "/api/settings/trusted-folders")
        {
            Content = JsonContent.Create(new { path = @"C:\projects\client-app" }),
        })
        {
            folderRequest.Headers.Add(CorrelationIdMiddleware.HeaderName, folderCorrelation);
            using var folderResponse = await client.SendAsync(folderRequest);
            Assert.Equal(HttpStatusCode.Created, folderResponse.StatusCode);
        }

        await factory.WithDbAsync(async db =>
        {
            var events = await db.AuditEvents.OrderBy(e => e.Id).ToListAsync();
            Assert.True(events.Count >= 2);

            var approvalEvent = events.Single(e => e.CorrelationId == approvalCorrelation);
            Assert.Equal(AuditLogService.OperatorName, approvalEvent.Operator);
            Assert.Equal("approval.approve", approvalEvent.ActionType);
            Assert.Equal("ap-2", approvalEvent.TargetId);
            Assert.Equal("approved", approvalEvent.Outcome);
            Assert.True(DateTimeOffset.TryParseExact(
                approvalEvent.TimestampUtc,
                ["O", "yyyy-MM-dd'T'HH:mm:ss.fff'Z'"],
                CultureInfo.InvariantCulture,
                DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal,
                out _));

            var folderEvent = events.Single(e => e.CorrelationId == folderCorrelation);
            Assert.Equal(AuditLogService.OperatorName, folderEvent.Operator);
            Assert.Equal("trusted-folder.add", folderEvent.ActionType);
            Assert.Equal(@"C:\projects\client-app", folderEvent.TargetId);
            Assert.Equal("success", folderEvent.Outcome);

            // Append-only guard: modifying or deleting persisted audit events must throw.
            approvalEvent.Outcome = "tampered";
            await Assert.ThrowsAsync<InvalidOperationException>(() => db.SaveChangesAsync());
        });
    }

    // Traces to: L2-039 (AC3)
    [Fact]
    public async Task Healthz_HealthyStore_ReturnsOkWithin200msWithoutLeakingConfig()
    {
        using var factory = new TuttiHqApiFactory();
        using var client = factory.CreateClient();

        // Warm up host/connection once, then measure the steady-state poll.
        using (var warmup = await client.GetAsync("/healthz"))
        {
            Assert.Equal(HttpStatusCode.OK, warmup.StatusCode);
        }

        var sw = Stopwatch.StartNew();
        using var response = await client.GetAsync("/healthz");
        sw.Stop();

        var body = await response.Content.ReadAsStringAsync();
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(sw.ElapsedMilliseconds <= 200, $"Expected /healthz <= 200ms, got {sw.ElapsedMilliseconds}ms");

        using var doc = JsonDocument.Parse(body);
        Assert.Equal("Healthy", doc.RootElement.GetProperty("status").GetString());
        Assert.Single(doc.RootElement.EnumerateObject());
        Assert.DoesNotContain(factory.DatabasePath, body, StringComparison.OrdinalIgnoreCase);
    }

    // Traces to: L2-041 (AC3), L2-043
    [Theory]
    [InlineData("/login")]
    [InlineData("/signin")]
    [InlineData("/sign-in")]
    [InlineData("/register")]
    [InlineData("/signup")]
    [InlineData("/forgot-password")]
    [InlineData("/auth/login")]
    [InlineData("/api/auth/login")]
    public async Task AuthRoutes_DoNotExist(string route)
    {
        using var factory = new TuttiHqApiFactory();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(route);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
