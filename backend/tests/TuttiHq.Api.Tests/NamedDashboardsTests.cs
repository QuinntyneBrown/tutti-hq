// Traces to: L2-008, L2-009, L2-010, L2-032
using System.Net;
using System.Net.Http.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class NamedDashboardsTests
{
    [Fact]
    public async Task Seeded_workspace_contains_three_dashboards_with_daily_hq_as_default()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var snapshot = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snapshot);
        Assert.Equal("dash-hq", snapshot.DefaultDashboardId);
        Assert.Equal(["Daily HQ", "Consulting Command", "Photo Side Hustle"], snapshot.Dashboards.Select(d => d.Name).ToArray());
    }

    [Fact]
    public async Task Set_default_dashboard_persists_across_workspace_reads()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var put = await client.PutAsJsonAsync("/api/dashboards/dash-consulting/default", new { });
        Assert.Equal(HttpStatusCode.OK, put.StatusCode);

        var body = await put.Content.ReadFromJsonAsync<DefaultDashboardResponse>();
        Assert.Equal("dash-consulting", body?.DefaultDashboardId);

        var snapshot = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal("dash-consulting", snapshot?.DefaultDashboardId);
    }

    [Fact]
    public async Task Create_dashboard_seeds_three_starter_cards_with_expected_spans()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var create = await client.PostAsJsonAsync("/api/dashboards", new { name = "Q1 Planning" });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var created = await create.Content.ReadFromJsonAsync<DashboardDto>();
        Assert.NotNull(created);
        Assert.Equal("Q1 Planning", created.Name);
        Assert.Equal(3, created.Cards.Count);

        Assert.Equal(("quick-chat", "Ask Tutti Bot", 12), (created.Cards[0].Kind, created.Cards[0].Title, created.Cards[0].ColSpan));
        Assert.Equal(("note", "Q1 Planning", 6), (created.Cards[1].Kind, created.Cards[1].Title, created.Cards[1].ColSpan));
        Assert.Equal(("agents", "Agents", 6), (created.Cards[2].Kind, created.Cards[2].Title, created.Cards[2].ColSpan));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("0123456789012345678901234567890123456789012345678901234567891")]
    [InlineData("Bad\0Name")]
    public async Task Create_and_rename_reject_invalid_names_with_400_problem_details(string invalidName)
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var create = await client.PostAsJsonAsync("/api/dashboards", new { name = invalidName });
        Assert.Equal(HttpStatusCode.BadRequest, create.StatusCode);
        Assert.Contains("application/problem+json", create.Content.Headers.ContentType?.MediaType);

        var rename = await client.PatchAsJsonAsync("/api/dashboards/dash-hq", new { name = invalidName });
        Assert.Equal(HttpStatusCode.BadRequest, rename.StatusCode);
        Assert.Contains("application/problem+json", rename.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Rename_dashboard_updates_and_persists_name()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var patch = await client.PatchAsJsonAsync("/api/dashboards/dash-hq", new { name = "Executive HQ" });
        Assert.Equal(HttpStatusCode.OK, patch.StatusCode);

        var renamed = await patch.Content.ReadFromJsonAsync<DashboardDto>();
        Assert.Equal("Executive HQ", renamed?.Name);

        var snapshot = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal("Executive HQ", snapshot?.Dashboards.Single(d => d.Id == "dash-hq").Name);
    }

    [Fact]
    public async Task Deleting_default_reassigns_first_remaining_and_last_dashboard_returns_409()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var delDefault = await client.DeleteAsync("/api/dashboards/dash-hq");
        Assert.Equal(HttpStatusCode.OK, delDefault.StatusCode);
        var res1 = await delDefault.Content.ReadFromJsonAsync<DeleteDashboardResponse>();
        Assert.NotNull(res1);
        Assert.Equal("dash-consulting", res1.DefaultDashboardId);
        Assert.Equal(2, res1.Dashboards.Count);

        var delSecond = await client.DeleteAsync("/api/dashboards/dash-consulting");
        Assert.Equal(HttpStatusCode.OK, delSecond.StatusCode);
        var res2 = await delSecond.Content.ReadFromJsonAsync<DeleteDashboardResponse>();
        Assert.NotNull(res2);
        Assert.Equal("dash-photo", res2.DefaultDashboardId);
        Assert.Single(res2.Dashboards);

        var delLast = await client.DeleteAsync("/api/dashboards/dash-photo");
        Assert.Equal(HttpStatusCode.Conflict, delLast.StatusCode);
    }
}
