// Traces to: L2-006, L2-022, L2-032, L2-036, L2-040
using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Tests;

public sealed class SimulatedChatAndRecentsTests
{
    [Theory]
    [InlineData("tutti-bot", "Tutti Bot", "coordinating this across HQ")]
    [InlineData("atlas", "Atlas", "architecture and code review")]
    [InlineData("luma", "Luma", "photography production")]
    [InlineData("clara", "Clara", "family and household plan")]
    [InlineData("nora", "Nora", "training and meal plan")]
    [InlineData("penn", "Penn", "cashflow, tax reserves")]
    [InlineData("vera", "Vera", "research brief")]
    [InlineData("milo", "Milo", "ops and automation")]
    public async Task All_eight_seeded_specialists_return_deterministic_replies_and_persist_multi_turn(
        string agentId, string expectedName, string personaCue)
    {
        // Traces to: L2-040, L2-022
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var first = await client.PostAsJsonAsync("/api/conversations", new { agentId, text = "Check current priorities." });
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        var created = await first.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(created);
        Assert.Equal(2, created.Messages.Count);
        Assert.Equal("Just now", created.Time);
        Assert.Contains(expectedName, created.Messages[1].Text);
        Assert.Contains(personaCue, created.Messages[1].Text);

        var second = await client.PostAsJsonAsync($"/api/conversations/{created.Id}/messages", new
        {
            agentId,
            text = "Check current priorities.",
        });
        Assert.Equal(HttpStatusCode.OK, second.StatusCode);
        var appended = await second.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(appended);
        Assert.Equal(4, appended.Messages.Count);
        Assert.Equal(created.Messages[1].Text, appended.Messages[3].Text);
        Assert.Equal("Just now", appended.Time);
    }

    [Fact]
    public async Task Empty_and_over_limit_messages_return_400_with_field_errors()
    {
        // Traces to: L2-022, L2-032
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var empty = await client.PostAsJsonAsync("/api/conversations", new { agentId = "tutti-bot", text = "   " });
        Assert.Equal(HttpStatusCode.BadRequest, empty.StatusCode);
        var emptyBody = await empty.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(emptyBody.GetProperty("errors").TryGetProperty("text", out _));

        var overLimit = await client.PostAsJsonAsync("/api/conversations", new { agentId = "tutti-bot", text = new string('x', 32001) });
        Assert.Equal(HttpStatusCode.BadRequest, overLimit.StatusCode);
        var overBody = await overLimit.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(overBody.GetProperty("errors").TryGetProperty("text", out _));
    }

    [Fact]
    public async Task Html_payload_is_persisted_as_plain_text_and_recents_prepends_on_reply()
    {
        // Traces to: L2-006, L2-032
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        const string xss = "<script>alert(1)</script>";
        var first = await client.PostAsJsonAsync("/api/conversations", new { agentId = "atlas", text = xss });
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        var convA = await first.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.Equal(xss, convA!.Messages[0].Text);

        var second = await client.PostAsJsonAsync("/api/conversations", new { agentId = "luma", text = "Prep gallery" });
        Assert.Equal(HttpStatusCode.Created, second.StatusCode);
        var convB = await second.Content.ReadFromJsonAsync<ConversationDto>();

        var before = await client.GetFromJsonAsync<PagedResult<ConversationDto>>("/api/conversations?skip=0&take=5");
        Assert.Equal(convB!.Id, before!.Items[0].Id);

        var bump = await client.PostAsJsonAsync($"/api/conversations/{convA.Id}/messages", new { agentId = "atlas", text = "Follow up" });
        Assert.Equal(HttpStatusCode.OK, bump.StatusCode);

        var after = await client.GetFromJsonAsync<PagedResult<ConversationDto>>("/api/conversations?skip=0&take=5");
        Assert.Equal(convA.Id, after!.Items[0].Id);
        Assert.Equal("Just now", after.Items[0].Time);
    }

    [Fact]
    public async Task Five_hundred_conversations_paginate_fast_within_150ms()
    {
        // Traces to: L2-036
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        await factory.WithDbAsync(async db =>
        {
            var baseUtc = DateTime.UtcNow.AddDays(-2);
            var existingCount = db.Conversations.Count();
            var toAdd = Math.Max(0, 500 - existingCount);
            for (var i = 0; i < toAdd; i++)
            {
                db.Conversations.Add(new Conversation
                {
                    Id = $"perf-conv-{i:D4}",
                    Title = $"Conversation {i}",
                    AgentId = "tutti-bot",
                    Time = "Yesterday",
                    UpdatedAtUtc = baseUtc.AddMinutes(i),
                    Messages =
                    [
                        new ChatMessage
                        {
                            Id = $"perf-msg-{i:D4}-0",
                            ConversationId = $"perf-conv-{i:D4}",
                            Sequence = 0,
                            Sender = "user",
                            Text = $"Prompt {i}",
                            Time = "Yesterday",
                        },
                    ],
                });
            }

            await db.SaveChangesAsync();
        });

        // Warm up once, then measure paged query
        _ = await client.GetFromJsonAsync<PagedResult<ConversationDto>>("/api/conversations?skip=0&take=50");
        var sw = Stopwatch.StartNew();
        var page = await client.GetFromJsonAsync<PagedResult<ConversationDto>>("/api/conversations?skip=0&take=50");
        sw.Stop();

        Assert.NotNull(page);
        Assert.Equal(50, page.Items.Count);
        Assert.True(page.Total >= 500);
        Assert.True(sw.ElapsedMilliseconds <= 150, $"Expected <= 150ms, actual {sw.ElapsedMilliseconds}ms");
    }

    [Fact]
    public async Task Retry_regenerates_agent_reply_deterministically_and_returns_404_for_missing_message()
    {
        // Traces to: L2-022, L2-040
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var create = await client.PostAsJsonAsync("/api/conversations", new { agentId = "atlas", text = "Summarize PR #418 diff" });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var conv = await create.Content.ReadFromJsonAsync<ConversationDto>();
        var agentMsg = conv!.Messages[1];

        var retry = await client.PostAsync($"/api/conversations/{conv.Id}/messages/{agentMsg.Id}/retry", null);
        Assert.Equal(HttpStatusCode.OK, retry.StatusCode);
        var updated = await retry.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.Equal(agentMsg.Text, updated!.Messages[1].Text);
        Assert.Equal("Just now", updated.Messages[1].Time);

        var missing = await client.PostAsync($"/api/conversations/{conv.Id}/messages/no-such-msg/retry", null);
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }
}
