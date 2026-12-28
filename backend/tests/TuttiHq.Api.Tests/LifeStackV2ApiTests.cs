// Traces to: L2-018, L2-019, L2-020, L2-021, L2-032, L2-048
using System.Net;
using System.Net.Http.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class LifeStackV2ApiTests
{
    [Fact]
    public async Task Workspace_seeds_canonical_v2_life_stack_entries_shared_week_and_nutrition_state()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snap);

        Assert.Equal(6, snap.SharedFamilyWeek.Count);
        Assert.Equal(6, snap.LifeAreaEntries.Count(e => e.AreaId == "olivia-brown"));
        Assert.Equal(6, snap.LifeAreaEntries.Count(e => e.AreaId == "makayla-brown"));
        Assert.Equal(4, snap.LifeAreaEntries.Count(e => e.AreaId == "photography"));
        Assert.Equal(6, snap.LifeAreaEntries.Count(e => e.AreaId == "software-consulting"));
        Assert.Equal(6, snap.LifeAreaEntries.Count(e => e.AreaId == "health"));
        Assert.Equal(8, snap.LifeAreaEntries.Count(e => e.AreaId == "nutrition"));
        Assert.Equal(9, snap.LifeAreaEntries.Count(e => e.AreaId == "shopping")); // 7 Need + 2 Bought
        Assert.Equal(8, snap.LifeAreaEntries.Count(e => e.AreaId == "finance-and-saving"));

        Assert.Equal(2.5m, snap.NutritionState.WaterLiters);
        Assert.Equal(3.0m, snap.NutritionState.WaterGoalLiters);
        Assert.Equal(185, snap.NutritionState.ProteinGoalGrams);
        Assert.Equal(2450, snap.NutritionState.CalorieGoal);

        var areasById = snap.LifeAreas.ToDictionary(a => a.Id);
        Assert.Equal("$528.00", areasById["wife-and-kids"].HeadlineMetric);
        Assert.Equal("32.5 / 36h", areasById["software-consulting"].HeadlineMetric);
        Assert.Equal("$3,850.00", areasById["photography"].HeadlineMetric);
        Assert.Equal("4 / 5", areasById["health"].HeadlineMetric);
        Assert.Equal("165 / 185g", areasById["nutrition"].HeadlineMetric);
        Assert.Equal("7 items", areasById["shopping"].HeadlineMetric);
        Assert.Equal("34.2%", areasById["finance-and-saving"].HeadlineMetric);
    }

    [Fact]
    public async Task Domain_entries_crud_delete_restore_and_validation_work_and_recompute_kpis()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        // Validation errors
        var badBlank = await client.PostAsJsonAsync("/api/life-areas/photography/entries", new
        {
            category = "booked",
            title = "   ",
        });
        Assert.Equal(HttpStatusCode.BadRequest, badBlank.StatusCode);

        var unknownArea = await client.PostAsJsonAsync("/api/life-areas/no-such-area/entries", new
        {
            category = "general",
            title = "Item",
        });
        Assert.Equal(HttpStatusCode.NotFound, unknownArea.StatusCode);

        // Book a shoot ($1,000) -> headline metric becomes $4,850.00
        var createRes = await client.PostAsJsonAsync("/api/life-areas/photography/entries", new
        {
            category = "booked",
            title = "Nguyen Family Session",
            subtitle = "Jan 19 · Trinity Bellwoods · 50 selects",
            primaryMetric = "$1,000.00",
            secondaryMetric = "Booked · $500 due",
            numericValue = 1000m,
            secondaryNumericValue = 500m,
            status = "Booked",
            detail = "Golden hour outdoor family session.",
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var created = await createRes.Content.ReadFromJsonAsync<LifeAreaEntryDto>();
        Assert.NotNull(created);

        var afterAdd = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal("$4,850.00", afterAdd!.LifeAreas.Single(a => a.Id == "photography").HeadlineMetric);

        // Patch status to Editing
        var patchRes = await client.PatchAsJsonAsync($"/api/life-areas/photography/entries/{created.Id}", new
        {
            status = "Editing",
            category = "editing",
            secondaryMetric = "Editing · $500 due",
        });
        Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);
        var patched = await patchRes.Content.ReadFromJsonAsync<LifeAreaEntryDto>();
        Assert.Equal("Editing", patched!.Status);

        // Delete & restore (Undo)
        var delRes = await client.DeleteAsync($"/api/life-areas/photography/entries/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, delRes.StatusCode);

        var afterDel = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal("$3,850.00", afterDel!.LifeAreas.Single(a => a.Id == "photography").HeadlineMetric);

        var restoreRes = await client.PostAsync($"/api/life-areas/photography/entries/{created.Id}/restore", null);
        Assert.Equal(HttpStatusCode.OK, restoreRes.StatusCode);

        var afterRestore = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal("$4,850.00", afterRestore!.LifeAreas.Single(a => a.Id == "photography").HeadlineMetric);
    }

    [Fact]
    public async Task Nutrition_water_shopping_clear_restore_and_shared_family_week_persist()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        // Increment water +0.5L -> 3.0L
        var waterRes = await client.PostAsJsonAsync("/api/life-areas/nutrition/water", new { deltaLiters = 0.5m });
        Assert.Equal(HttpStatusCode.OK, waterRes.StatusCode);
        var waterState = await waterRes.Content.ReadFromJsonAsync<NutritionDailyStateDto>();
        Assert.Equal(3.0m, waterState!.WaterLiters);

        // Clear bought shopping items (2 seeded) & restore via batchId
        var clearRes = await client.PostAsync("/api/life-areas/shopping/clear-bought", null);
        Assert.Equal(HttpStatusCode.OK, clearRes.StatusCode);
        var cleared = await clearRes.Content.ReadFromJsonAsync<ClearBoughtResponse>();
        Assert.NotNull(cleared);
        Assert.Equal(2, cleared.ClearedIds.Count);

        var afterClear = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal(7, afterClear!.LifeAreaEntries.Count(e => e.AreaId == "shopping"));

        var restoreRes = await client.PostAsJsonAsync("/api/life-areas/shopping/restore-bought", new { batchId = cleared.BatchId });
        Assert.Equal(HttpStatusCode.OK, restoreRes.StatusCode);

        var afterRestore = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Equal(9, afterRestore!.LifeAreaEntries.Count(e => e.AreaId == "shopping"));

        // Shared family week add & delete
        var addEvt = await client.PostAsJsonAsync("/api/family-members/shared-week", new
        {
            timeLabel = "Sun 10:00",
            title = "Pancake breakfast",
            subtitle = "All 4 · Home",
            category = "together",
        });
        Assert.Equal(HttpStatusCode.Created, addEvt.StatusCode);
        var evt = await addEvt.Content.ReadFromJsonAsync<SharedFamilyWeekEventDto>();
        Assert.NotNull(evt);

        var delEvt = await client.DeleteAsync($"/api/family-members/shared-week/{evt.Id}");
        Assert.Equal(HttpStatusCode.NoContent, delEvt.StatusCode);
    }
}
