// Traces to: L2-008, L2-009, L2-010, L2-012, L2-013, L2-014, L2-016, L2-017, L2-032, L2-034, L2-039, L2-041, L2-043
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class WorkspaceApiTests : IClassFixture<TuttiHqFactory>
{
    private readonly TuttiHqFactory _factory;
    private readonly HttpClient _client;

    public WorkspaceApiTests(TuttiHqFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Healthz_returns_200_without_credentials()
    {
        var res = await _client.GetAsync("/healthz");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadFromJsonAsync<HealthResponse>();
        Assert.Equal("Healthy", body?.Status);
        Assert.True(res.Headers.Contains("X-Correlation-Id"));
    }

    [Fact]
    public async Task Workspace_snapshot_contains_canonical_seeded_dataset()
    {
        var res = await _client.GetAsync("/api/workspace");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var snap = await res.Content.ReadFromJsonAsync<WorkspaceSnapshotDto>();
        Assert.NotNull(snap);
        Assert.Equal("Quinntyne Brown", snap.Operator.Name);
        Assert.Equal("QB", snap.Operator.Initials);
        Assert.Equal("dash-hq", snap.DefaultDashboardId);
        Assert.Equal(3, snap.Dashboards.Count);
        Assert.Equal(8, snap.LifeAreas.Count);
        Assert.Equal(8, snap.Projects.Count);
        Assert.Equal(3, snap.FamilyMembers.Count);
        Assert.Equal(8, snap.Agents.Count);
        Assert.Equal(4, snap.Conversations.Count);
        Assert.Equal(7, snap.Documents.Count);
        Assert.Equal(4, snap.Videos.Count);
        Assert.Equal(4, snap.Settings.TrustedFolders.Count);
        Assert.Equal(2, snap.Meetings.Count);
        Assert.Equal(2, snap.Approvals.Count);
        Assert.Equal(3, snap.ScheduledJobs.Count);
        Assert.Equal(3, snap.Telemetry.Count);
    }

    [Theory]
    [InlineData("/login")]
    [InlineData("/signin")]
    [InlineData("/register")]
    [InlineData("/auth/token")]
    public async Task No_authentication_routes_exist(string path)
    {
        var res = await _client.GetAsync(path);
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Dashboard_crud_validation_and_last_dashboard_guard()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        // Empty name -> 400
        var bad = await client.PostAsJsonAsync("/api/dashboards", new { name = "   " });
        Assert.Equal(HttpStatusCode.BadRequest, bad.StatusCode);

        // Create -> 201 with 3 starter cards
        var create = await client.PostAsJsonAsync("/api/dashboards", new { name = "Q1 Planning" });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var created = await create.Content.ReadFromJsonAsync<DashboardDto>();
        Assert.NotNull(created);
        Assert.Equal("Q1 Planning", created.Name);
        Assert.Equal(3, created.Cards.Count);

        // Rename -> 200
        var rename = await client.PatchAsJsonAsync($"/api/dashboards/{created.Id}", new { name = "Executive HQ" });
        Assert.Equal(HttpStatusCode.OK, rename.StatusCode);

        // Set default -> 200
        var setDef = await client.PutAsync($"/api/dashboards/{created.Id}/default", null);
        Assert.Equal(HttpStatusCode.OK, setDef.StatusCode);

        // Add card -> 201, patch colSpan clamped, delete
        var addCard = await client.PostAsJsonAsync($"/api/dashboards/{created.Id}/cards", new { kind = "note" });
        Assert.Equal(HttpStatusCode.Created, addCard.StatusCode);
        var card = await addCard.Content.ReadFromJsonAsync<CardDto>();
        Assert.NotNull(card);
        Assert.Equal(4, card.ColSpan);

        var patchCard = await client.PatchAsJsonAsync($"/api/dashboards/{created.Id}/cards/{card.Id}", new { title = "Updated Note", colSpan = 20 });
        Assert.Equal(HttpStatusCode.OK, patchCard.StatusCode);
        var patched = await patchCard.Content.ReadFromJsonAsync<CardDto>();
        Assert.Equal(12, patched?.ColSpan);

        // Reorder layout
        var reversed = created.Cards.Select(c => new { id = c.Id, colSpan = c.ColSpan }).Append(new { id = card.Id, colSpan = 12 }).Reverse().ToList();
        var layout = await client.PutAsJsonAsync($"/api/dashboards/{created.Id}/layout", new { cards = reversed });
        Assert.Equal(HttpStatusCode.OK, layout.StatusCode);

        // Delete active default -> reassigns default
        var delDef = await client.DeleteAsync($"/api/dashboards/{created.Id}");
        Assert.Equal(HttpStatusCode.OK, delDef.StatusCode);

        // Delete remaining until one left, then 409
        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        foreach (var d in snap!.Dashboards.Skip(1))
        {
            var r = await client.DeleteAsync($"/api/dashboards/{d.Id}");
            Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        }

        var last = snap.Dashboards[0];
        var lastDel = await client.DeleteAsync($"/api/dashboards/{last.Id}");
        Assert.Equal(HttpStatusCode.Conflict, lastDel.StatusCode);
    }

    [Fact]
    public async Task Approvals_meetings_and_scheduled_jobs_persist_and_audit()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var brief = await client.PostAsync("/api/meetings/m2/brief", null);
        Assert.Equal(HttpStatusCode.OK, brief.StatusCode);

        var approve = await client.PostAsJsonAsync("/api/approvals/ap-1/decision", new { decision = "approve" });
        Assert.Equal(HttpStatusCode.NoContent, approve.StatusCode);

        var run = await client.PostAsync("/api/scheduled-jobs/j1/run", null);
        Assert.Equal(HttpStatusCode.OK, run.StatusCode);
        var runningJob = await run.Content.ReadFromJsonAsync<ScheduledJobDto>();
        Assert.True(runningJob?.Running);

        var pause = await client.PutAsJsonAsync("/api/scheduled-jobs/j1/paused", new { paused = true });
        Assert.Equal(HttpStatusCode.OK, pause.StatusCode);
        var pausedJob = await pause.Content.ReadFromJsonAsync<ScheduledJobDto>();
        Assert.True(pausedJob?.Paused);

        await factory.WithDbAsync(async db =>
        {
            var events = await db.AuditEvents.Select(e => e.ActionType).ToListAsync();
            Assert.Contains("meeting.brief", events);
            Assert.Contains("approval.approve", events);
            Assert.Contains("scheduled-job.run", events);
            Assert.Contains("scheduled-job.pause", events);
        });
    }

    [Fact]
    public async Task Life_area_and_family_member_tasks_persist_and_validate_xss_verbatim()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var blank = await client.PostAsJsonAsync("/api/life-areas/photography/tasks", new { text = "  " });
        Assert.Equal(HttpStatusCode.BadRequest, blank.StatusCode);

        const string xss = "<script>alert(1)</script>";
        var addArea = await client.PostAsJsonAsync("/api/life-areas/photography/tasks", new { text = xss });
        Assert.Equal(HttpStatusCode.Created, addArea.StatusCode);
        var areaTask = await addArea.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.Equal(xss, areaTask?.Text);

        var toggle = await client.PatchAsJsonAsync($"/api/life-areas/photography/tasks/{areaTask!.Id}", new { done = true });
        Assert.Equal(HttpStatusCode.OK, toggle.StatusCode);

        var addMember = await client.PostAsJsonAsync("/api/family-members/olivia-brown/tasks", new { text = "Read chapter 3" });
        Assert.Equal(HttpStatusCode.Created, addMember.StatusCode);

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Contains(snap!.FamilyMembers.Single(m => m.Id == "olivia-brown").Tasks, t => t.Text == "Read chapter 3");
    }

    [Fact]
    public async Task Documents_search_matches_cabin()
    {
        var res = await _client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=cabin&skip=0&take=50");
        Assert.NotNull(res);
        Assert.Equal(1, res.Total);
        Assert.Contains("Cabin", res.Items[0].Title);
    }

    [Fact]
    public async Task Missing_entity_returns_problem_details_with_correlation_id()
    {
        var res = await _client.GetAsync("/api/documents?skip=-1&take=50");
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        var json = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(json.TryGetProperty("errors", out _));
        Assert.True(res.Headers.Contains("X-Correlation-Id"));
    }
}
