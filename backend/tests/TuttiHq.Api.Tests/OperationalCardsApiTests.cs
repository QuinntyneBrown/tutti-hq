// Traces to: L2-015, L2-016, L2-039, L2-040
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Infrastructure;
using Xunit;

namespace TuttiHq.Api.Tests;

public sealed class OperationalCardsApiTests : IDisposable
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly string _tempDir;
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public OperationalCardsApiTests()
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

    // Traces to: L2-015, L2-040
    [Fact]
    public async Task AskTuttiBot_CustomPrompt_CreatesConversationWithDeterministicReplyAndPrependsToRecents()
    {
        const string prompt = "Review today's consulting milestones";

        var firstResponse = await _client.PostAsJsonAsync("/api/conversations", new CreateConversationRequest("tutti-bot", prompt, null, null, null));
        Assert.Equal(HttpStatusCode.Created, firstResponse.StatusCode);
        var conv = await firstResponse.Content.ReadFromJsonAsync<ConversationDto>(JsonOptions);
        Assert.NotNull(conv);
        Assert.Equal("tutti-bot", conv.AgentId);
        Assert.Equal(2, conv.Messages.Count);
        Assert.Equal("user", conv.Messages[0].Sender);
        Assert.Equal(prompt, conv.Messages[0].Text);
        Assert.Equal("agent", conv.Messages[1].Sender);
        Assert.Contains("Tutti Bot", conv.Messages[1].Text);
        Assert.Contains("Chief Coordinator", conv.Messages[1].Text);

        // Deterministic reply on identical input (L2-040 AC1)
        var secondResponse = await _client.PostAsJsonAsync("/api/conversations", new CreateConversationRequest("tutti-bot", prompt, null, null, null));
        Assert.Equal(HttpStatusCode.Created, secondResponse.StatusCode);
        var conv2 = await secondResponse.Content.ReadFromJsonAsync<ConversationDto>(JsonOptions);
        Assert.NotNull(conv2);
        Assert.Equal(conv.Messages[1].Text, conv2.Messages[1].Text);

        // Prepended to Recents
        var workspace = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(workspace);
        Assert.Equal(conv2.Id, workspace.Conversations[0].Id);
        Assert.Equal(conv.Id, workspace.Conversations[1].Id);
    }

    // Traces to: L2-015, L2-040
    [Fact]
    public async Task AskTuttiBot_DefaultMorningBriefing_ReturnsDeterministicTuttiBotReply()
    {
        const string briefing = "Give me my morning briefing across consulting and photography.";

        var response = await _client.PostAsJsonAsync("/api/conversations", new CreateConversationRequest("tutti-bot", briefing, null, null, null));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var conv = await response.Content.ReadFromJsonAsync<ConversationDto>(JsonOptions);
        Assert.NotNull(conv);
        Assert.Equal(briefing, conv.Messages[0].Text);
        Assert.StartsWith("Tutti Bot · Chief Coordinator:", conv.Messages[1].Text);
    }

    // Traces to: L2-016, L2-040
    [Fact]
    public async Task Meetings_JoinActiveMeeting_CreatesAtlasConversationWithDeterministicReply()
    {
        var workspace = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(workspace);
        var active = Assert.Single(workspace.Meetings, m => m.Id == "m1");
        Assert.True(active.Live);
        Assert.Equal("Morning architecture triage", active.Title);
        Assert.Equal("atlas", active.LeadAgentId);
        Assert.Equal("Joining Morning architecture triage — summarize the retry cap decision.", active.JoinPrompt);

        var response = await _client.PostAsJsonAsync(
            "/api/conversations",
            new CreateConversationRequest(active.LeadAgentId, active.JoinPrompt, null, null, null));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var conv = await response.Content.ReadFromJsonAsync<ConversationDto>(JsonOptions);
        Assert.NotNull(conv);
        Assert.Equal("atlas", conv.AgentId);
        Assert.StartsWith("Atlas · Principal Software Architect:", conv.Messages[1].Text);
    }

    // Traces to: L2-016, L2-039
    [Fact]
    public async Task Meetings_BriefUpcomingMeeting_PersistsBriefedAtAndWritesAuditEvent()
    {
        const string correlationId = "corr-brief-m2";
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/meetings/m2/brief");
        request.Headers.Add("X-Correlation-Id", correlationId);

        var response = await _client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var meeting = await response.Content.ReadFromJsonAsync<MeetingDto>(JsonOptions);
        Assert.NotNull(meeting);
        Assert.Equal("m2", meeting.Id);
        Assert.False(string.IsNullOrWhiteSpace(meeting.BriefedAt));

        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        var audit = await db.AuditEvents.SingleAsync(a => a.ActionType == "meeting.brief" && a.TargetId == "m2");
        Assert.Equal("Quinntyne Brown", audit.Operator);
        Assert.Equal("prepared", audit.Outcome);
        Assert.Equal(correlationId, audit.CorrelationId);
        Assert.True(DateTimeOffset.TryParse(audit.TimestampUtc, out _));
    }

    // Traces to: L2-016, L2-039
    [Fact]
    public async Task Approvals_ApproveAndHold_PersistRemoveFromPendingAndWriteAuditEvents()
    {
        using var approveReq = new HttpRequestMessage(HttpMethod.Post, "/api/approvals/ap-1/decision")
        {
            Content = JsonContent.Create(new DecisionRequest("approve")),
        };
        approveReq.Headers.Add("X-Correlation-Id", "corr-ap-1");
        var approveRes = await _client.SendAsync(approveReq);
        Assert.Equal(HttpStatusCode.NoContent, approveRes.StatusCode);

        using var holdReq = new HttpRequestMessage(HttpMethod.Post, "/api/approvals/ap-2/decision")
        {
            Content = JsonContent.Create(new DecisionRequest("hold")),
        };
        holdReq.Headers.Add("X-Correlation-Id", "corr-ap-2");
        var holdRes = await _client.SendAsync(holdReq);
        Assert.Equal(HttpStatusCode.NoContent, holdRes.StatusCode);

        // Second decision on same approval conflicts (409)
        var dupRes = await _client.PostAsJsonAsync("/api/approvals/ap-1/decision", new DecisionRequest("hold"));
        Assert.Equal(HttpStatusCode.Conflict, dupRes.StatusCode);

        // Zero pending approvals remain in workspace snapshot
        var workspace = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(workspace);
        Assert.Empty(workspace.Approvals);

        // Append-only audit events recorded with operator, UTC timestamp, outcome, and correlation ID
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        var events = await db.AuditEvents.Where(a => a.ActionType.StartsWith("approval.")).OrderBy(a => a.Id).ToListAsync();
        Assert.Equal(2, events.Count);

        Assert.Equal("approval.approve", events[0].ActionType);
        Assert.Equal("ap-1", events[0].TargetId);
        Assert.Equal("approved", events[0].Outcome);
        Assert.Equal("Quinntyne Brown", events[0].Operator);
        Assert.Equal("corr-ap-1", events[0].CorrelationId);

        Assert.Equal("approval.hold", events[1].ActionType);
        Assert.Equal("ap-2", events[1].TargetId);
        Assert.Equal("held", events[1].Outcome);
        Assert.Equal("Quinntyne Brown", events[1].Operator);
        Assert.Equal("corr-ap-2", events[1].CorrelationId);
    }

    // Traces to: L2-016
    [Fact]
    public async Task Approvals_InvalidDecision_ReturnsValidationProblem()
    {
        var response = await _client.PostAsJsonAsync("/api/approvals/ap-1/decision", new DecisionRequest("defer"));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
