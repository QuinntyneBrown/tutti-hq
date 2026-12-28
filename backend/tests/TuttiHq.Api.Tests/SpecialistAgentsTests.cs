// Traces to: L2-025, L2-026, L2-032, L2-040
using System.Net;
using System.Net.Http.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class SpecialistAgentsTests
{
    [Fact]
    public async Task Seeded_agents_have_expected_roster_initials_and_capabilities()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var workspace = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(workspace);
        Assert.Equal(8, workspace.Agents.Count);
        Assert.Equal(
            ["TB", "AT", "LM", "CL", "NR", "PN", "VR", "ML"],
            workspace.Agents.Select(a => a.Initials).ToArray());
        Assert.All(workspace.Agents, a => Assert.Equal(4, a.Capabilities.Count));
    }

    [Fact]
    public async Task Custom_agent_creation_persists_derives_initials_and_replies_deterministically()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var create = await client.PostAsJsonAsync("/api/agents", new
        {
            name = "Theo",
            specialty = "Client Proposals",
            domain = "Software Consulting"
        });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var agent = await create.Content.ReadFromJsonAsync<AgentDto>();
        Assert.NotNull(agent);
        Assert.Equal("TH", agent.Initials);
        Assert.Equal("ready", agent.Status);

        var workspace = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.Contains(workspace!.Agents, a => a.Id == agent.Id && a.Name == "Theo" && a.Initials == "TH");

        var conv = await client.PostAsJsonAsync("/api/conversations", new { agentId = agent.Id, text = "Draft intro" });
        Assert.Equal(HttpStatusCode.Created, conv.StatusCode);
        var c = await conv.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.Contains("Theo", c!.Messages[1].Text);
        Assert.Contains("Client Proposals", c.Messages[1].Text);
    }

    [Theory]
    [InlineData("", "Client Proposals")]
    [InlineData("   ", "Client Proposals")]
    [InlineData("Theo", "")]
    [InlineData("Theo", "   ")]
    public async Task Blank_custom_agent_fields_return_400(string name, string specialty)
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var res = await client.PostAsJsonAsync("/api/agents", new
        {
            name,
            specialty,
            domain = "Software Consulting"
        });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Oversize_custom_agent_name_and_specialty_return_400()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var badName = await client.PostAsJsonAsync("/api/agents", new
        {
            name = new string('A', 41),
            specialty = "Client Proposals",
            domain = "Software Consulting"
        });
        Assert.Equal(HttpStatusCode.BadRequest, badName.StatusCode);

        var badSpec = await client.PostAsJsonAsync("/api/agents", new
        {
            name = "Theo",
            specialty = new string('B', 61),
            domain = "Software Consulting"
        });
        Assert.Equal(HttpStatusCode.BadRequest, badSpec.StatusCode);
    }

    [Fact]
    public async Task Delete_agent_allows_custom_only_and_guards_seeded_and_missing()
    {
        // Traces to: L2-025, L2-026
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var seededRes = await client.DeleteAsync("/api/agents/atlas");
        Assert.Equal(HttpStatusCode.Conflict, seededRes.StatusCode);

        var missingRes = await client.DeleteAsync("/api/agents/does-not-exist");
        Assert.Equal(HttpStatusCode.NotFound, missingRes.StatusCode);

        var create = await client.PostAsJsonAsync("/api/agents", new
        {
            name = "Theo",
            specialty = "Client Proposals",
            domain = "Software Consulting"
        });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var created = await create.Content.ReadFromJsonAsync<AgentDto>();

        var del = await client.DeleteAsync($"/api/agents/{created!.Id}");
        Assert.Equal(HttpStatusCode.NoContent, del.StatusCode);

        var workspace = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.DoesNotContain(workspace!.Agents, a => a.Id == created.Id);
    }
}
