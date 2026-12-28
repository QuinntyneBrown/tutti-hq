// Traces to: L2-014
using System.Net;
using System.Net.Http.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class DashboardDragReorderAndResizeTests
{
    [Fact]
    public async Task Save_layout_persists_reordered_cards_and_clamps_col_span_to_3_through_12()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var initial = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        var hq = initial!.Dashboards.Single(d => d.Id == "dash-hq");
        Assert.True(hq.Cards.Count >= 2);

        var reversed = hq.Cards.AsEnumerable().Reverse().Select((c, i) => new
        {
            id = c.Id,
            colSpan = i == 0 ? 1 : i == 1 ? 20 : c.ColSpan,
        }).ToList();

        var put = await client.PutAsJsonAsync("/api/dashboards/dash-hq/layout", new { cards = reversed });
        Assert.Equal(HttpStatusCode.OK, put.StatusCode);

        var saved = await put.Content.ReadFromJsonAsync<DashboardDto>();
        Assert.NotNull(saved);
        Assert.Equal(reversed.Select(r => r.id), saved.Cards.Select(c => c.Id));
        Assert.Equal(3, saved.Cards[0].ColSpan);
        Assert.Equal(12, saved.Cards[1].ColSpan);

        var reloaded = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        var hqAfter = reloaded!.Dashboards.Single(d => d.Id == "dash-hq");
        Assert.Equal(reversed.Select(r => r.id), hqAfter.Cards.Select(c => c.Id));
        Assert.Equal(3, hqAfter.Cards[0].ColSpan);
        Assert.Equal(12, hqAfter.Cards[1].ColSpan);
    }

    [Fact]
    public async Task Save_layout_rejects_missing_or_duplicate_card_ids_with_400()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var initial = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        var hq = initial!.Dashboards.Single(d => d.Id == "dash-hq");

        var missing = await client.PutAsJsonAsync("/api/dashboards/dash-hq/layout", new
        {
            cards = new[] { new { id = hq.Cards[0].Id, colSpan = 6 } },
        });
        Assert.Equal(HttpStatusCode.BadRequest, missing.StatusCode);
        Assert.Contains("application/problem+json", missing.Content.Headers.ContentType?.MediaType);

        var dupes = hq.Cards.Select(_ => new { id = hq.Cards[0].Id, colSpan = 6 }).ToList();
        var duplicate = await client.PutAsJsonAsync("/api/dashboards/dash-hq/layout", new { cards = dupes });
        Assert.Equal(HttpStatusCode.BadRequest, duplicate.StatusCode);
        Assert.Contains("application/problem+json", duplicate.Content.Headers.ContentType?.MediaType);
    }

    [Theory]
    [InlineData(0, 3)]
    [InlineData(2, 3)]
    [InlineData(3, 3)]
    [InlineData(8, 8)]
    [InlineData(12, 12)]
    [InlineData(15, 12)]
    public async Task Patch_card_clamps_col_span_to_3_through_12(int requested, int expected)
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var initial = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        var card = initial!.Dashboards.Single(d => d.Id == "dash-hq").Cards[0];

        var patch = await client.PatchAsJsonAsync($"/api/dashboards/dash-hq/cards/{card.Id}", new { colSpan = requested });
        Assert.Equal(HttpStatusCode.OK, patch.StatusCode);

        var updated = await patch.Content.ReadFromJsonAsync<CardDto>();
        Assert.Equal(expected, updated?.ColSpan);
    }
}
