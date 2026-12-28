// Traces to: L2-018, L2-019, L2-032, L2-037
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class LifeStackOverviewAndPrioritiesTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    // Traces to: L2-018
    [Fact]
    public async Task Workspace_snapshot_returns_all_seven_life_stack_domains_in_exact_order()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(snap);
        Assert.Equal(
            [
                "Wife and Kids",
                "Projects",
                "Photography",
                "Software Consulting",
                "Health",
                "Nutrition",
                "Shopping",
                "Finance and Saving",
            ],
            snap.LifeAreas.Select(a => a.Name).ToArray());

        // Wife and Kids (2 open) and Photography (2 open) match seeded tasks
        Assert.Equal(2, snap.LifeAreas.Single(a => a.Id == "wife-and-kids").Tasks.Count(t => !t.Done));
        Assert.Equal(2, snap.LifeAreas.Single(a => a.Id == "photography").Tasks.Count(t => !t.Done));
    }

    // Traces to: L2-019, L2-032
    [Fact]
    public async Task Photography_add_task_prepends_persists_and_rejects_blank_or_over_500_chars()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        // Blank rejected
        var blank = await client.PostAsJsonAsync("/api/life-areas/photography/tasks", new { text = "   " });
        Assert.Equal(HttpStatusCode.BadRequest, blank.StatusCode);

        // > 500 chars rejected
        var tooLong = await client.PostAsJsonAsync("/api/life-areas/photography/tasks", new { text = new string('a', 501) });
        Assert.Equal(HttpStatusCode.BadRequest, tooLong.StatusCode);

        // Valid task prepends and persists
        const string taskText = "Confirm lighting modifiers for Morales shoot";
        var createdRes = await client.PostAsJsonAsync("/api/life-areas/photography/tasks", new { text = taskText });
        Assert.Equal(HttpStatusCode.Created, createdRes.StatusCode);
        var created = await createdRes.Content.ReadFromJsonAsync<TaskItemDto>(JsonOptions);
        Assert.NotNull(created);
        Assert.False(created.Done);
        Assert.Equal(taskText, created.Text);

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        var photo = snap!.LifeAreas.Single(a => a.Id == "photography");
        Assert.Equal(created.Id, photo.Tasks[0].Id);
        Assert.Equal(3, photo.Tasks.Count(t => !t.Done));
    }

    // Traces to: L2-018, L2-019
    [Fact]
    public async Task Toggling_photography_priority_persists_and_decrements_open_count()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var toggleRes = await client.PatchAsJsonAsync("/api/life-areas/photography/tasks/ph1", new { done = true });
        Assert.Equal(HttpStatusCode.OK, toggleRes.StatusCode);
        var toggled = await toggleRes.Content.ReadFromJsonAsync<TaskItemDto>(JsonOptions);
        Assert.True(toggled?.Done);

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        var photo = snap!.LifeAreas.Single(a => a.Id == "photography");
        Assert.Equal(1, photo.Tasks.Count(t => !t.Done));
    }

    // Traces to: L2-019
    [Fact]
    public async Task Ask_luma_prompt_from_photography_returns_deterministic_simulated_reply()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        const string prompt = "Write a warm gallery delivery email with print store link";
        var res1 = await client.PostAsJsonAsync("/api/conversations", new CreateConversationRequest("luma", prompt, null, null, "photography"));
        var res2 = await client.PostAsJsonAsync("/api/conversations", new CreateConversationRequest("luma", prompt, null, null, "photography"));
        Assert.Equal(HttpStatusCode.Created, res1.StatusCode);
        Assert.Equal(HttpStatusCode.Created, res2.StatusCode);

        var conv1 = await res1.Content.ReadFromJsonAsync<ConversationDto>(JsonOptions);
        var conv2 = await res2.Content.ReadFromJsonAsync<ConversationDto>(JsonOptions);
        Assert.Equal("luma", conv1!.AgentId);
        Assert.Equal("photography", conv1.LifeArea);
        Assert.Equal(2, conv1.Messages.Count);
        Assert.Equal("agent", conv1.Messages[1].Sender);
        Assert.Equal(conv1.Messages[1].Text, conv2!.Messages[1].Text);
        Assert.Contains("Luma", conv1.Messages[1].Text);
    }
}
