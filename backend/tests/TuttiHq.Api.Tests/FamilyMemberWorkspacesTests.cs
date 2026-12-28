// Traces to: L2-020, L2-021, L2-037
using System.Net;
using System.Net.Http.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class FamilyMemberWorkspacesTests : IClassFixture<TuttiHqFactory>
{
    private readonly HttpClient _client;

    public FamilyMemberWorkspacesTests(TuttiHqFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Workspace_snapshot_seeds_three_family_members_with_exact_identity_and_tints()
    {
        var snap = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snap);

        Assert.Equal(3, snap.FamilyMembers.Count);

        var vanessa = snap.FamilyMembers[0];
        Assert.Equal("vanessa-brown", vanessa.Id);
        Assert.Equal("Vanessa Brown", vanessa.Name);
        Assert.Equal("Wife", vanessa.RoleLabel);
        Assert.Equal("Wife", vanessa.ShortMeta);
        Assert.Null(vanessa.Age);
        Assert.Equal("VB", vanessa.Initials);
        Assert.Equal("#B84A39", vanessa.Tint);
        Assert.Equal("clara", vanessa.AgentId);
        Assert.True(vanessa.QuickPrompts.Count >= 2);
        Assert.Equal(2, vanessa.Tasks.Count(t => !t.Done));

        var olivia = snap.FamilyMembers[1];
        Assert.Equal("olivia-brown", olivia.Id);
        Assert.Equal("Olivia Brown", olivia.Name);
        Assert.Equal("Daughter · 10 years old", olivia.RoleLabel);
        Assert.Equal("10", olivia.ShortMeta);
        Assert.Equal(10, olivia.Age);
        Assert.Equal("OB", olivia.Initials);
        Assert.Equal("#3D5A6C", olivia.Tint);
        Assert.Equal("clara", olivia.AgentId);
        Assert.Equal(2, olivia.Tasks.Count(t => !t.Done));

        var makayla = snap.FamilyMembers[2];
        Assert.Equal("makayla-brown", makayla.Id);
        Assert.Equal("Makayla Brown", makayla.Name);
        Assert.Equal("Daughter · 6 years old", makayla.RoleLabel);
        Assert.Equal("6", makayla.ShortMeta);
        Assert.Equal(6, makayla.Age);
        Assert.Equal("MB", makayla.Initials);
        Assert.Equal("#1E7A56", makayla.Tint);
        Assert.Equal("clara", makayla.AgentId);
        Assert.Equal(2, makayla.Tasks.Count(t => !t.Done));
    }

    [Fact]
    public async Task Family_member_task_add_and_toggle_persist_and_reject_invalid_input()
    {
        var unknownAdd = await _client.PostAsJsonAsync("/api/family-members/unknown-member/tasks", new { text = "Test" });
        Assert.Equal(HttpStatusCode.NotFound, unknownAdd.StatusCode);

        var blankAdd = await _client.PostAsJsonAsync("/api/family-members/vanessa-brown/tasks", new { text = "   " });
        Assert.Equal(HttpStatusCode.BadRequest, blankAdd.StatusCode);

        var addRes = await _client.PostAsJsonAsync("/api/family-members/vanessa-brown/tasks", new { text = "Book florist for anniversary" });
        Assert.Equal(HttpStatusCode.Created, addRes.StatusCode);
        var created = await addRes.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.NotNull(created);
        Assert.Equal("Book florist for anniversary", created.Text);
        Assert.False(created.Done);

        var toggleRes = await _client.PatchAsJsonAsync($"/api/family-members/vanessa-brown/tasks/{created.Id}", new { done = true });
        Assert.Equal(HttpStatusCode.OK, toggleRes.StatusCode);
        var toggled = await toggleRes.Content.ReadFromJsonAsync<TaskItemDto>();
        Assert.NotNull(toggled);
        Assert.True(toggled.Done);

        // Wrong owner cannot toggle Vanessa's task
        var wrongOwner = await _client.PatchAsJsonAsync($"/api/family-members/olivia-brown/tasks/{created.Id}", new { done = false });
        Assert.Equal(HttpStatusCode.NotFound, wrongOwner.StatusCode);

        // Confirm persistence in snapshot
        var snap = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        var vanessa = snap!.FamilyMembers.Single(m => m.Id == "vanessa-brown");
        var persisted = vanessa.Tasks.Single(t => t.Id == created.Id);
        Assert.True(persisted.Done);
    }

    [Fact]
    public async Task Member_scoped_clara_prompt_creates_deterministic_simulated_reply()
    {
        var res = await _client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "clara",
            text = "Suggest 3 intimate Toronto dinner spots for our Jan 14 anniversary",
            lifeArea = "wife-and-kids",
        });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var conv = await res.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(conv);
        Assert.Equal("clara", conv.AgentId);
        Assert.Equal(2, conv.Messages.Count);
        Assert.Equal("user", conv.Messages[0].Sender);
        Assert.Equal("agent", conv.Messages[1].Sender);
        Assert.Equal("clara", conv.Messages[1].AgentId);
        Assert.False(string.IsNullOrWhiteSpace(conv.Messages[1].Text));
    }
}
