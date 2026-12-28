// Traces to: L2-027, L2-032, L2-036, L2-049
using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Tests;

public sealed class DocumentsApiTests
{
    [Fact]
    public async Task Seeded_seven_documents_filter_case_insensitively_by_title_and_domain()
    {
        // Traces to: L2-027
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var all = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?skip=0&take=50");
        Assert.NotNull(all);
        Assert.Equal(7, all.Total);
        Assert.Equal(7, all.Items.Count);
        Assert.All(all.Items, d => Assert.False(string.IsNullOrWhiteSpace(d.Summary)));
        Assert.All(all.Items, d => Assert.False(string.IsNullOrWhiteSpace(d.FilePath)));

        var titleMatch = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=CABIN&skip=0&take=50");
        Assert.NotNull(titleMatch);
        Assert.Equal(1, titleMatch.Total);
        var doc = titleMatch.Items[0];
        Assert.Equal("March Break Muskoka Cabin Shortlist", doc.Title);
        Assert.Equal("Family", doc.Domain);
        Assert.Equal("Clara", doc.Agent);

        var domainMatch = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=photography&skip=0&take=50");
        Assert.NotNull(domainMatch);
        Assert.True(domainMatch.Total >= 2);
        Assert.All(domainMatch.Items, d =>
            Assert.True(
                d.Title.Contains("photography", StringComparison.OrdinalIgnoreCase)
                || d.Domain.Contains("photography", StringComparison.OrdinalIgnoreCase)));
    }

    [Fact]
    public async Task Soft_delete_and_restore_document_works_and_audits()
    {
        // Traces to: L2-027, L2-049
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var del = await client.DeleteAsync("/api/documents/doc-1");
        Assert.Equal(HttpStatusCode.NoContent, del.StatusCode);

        var afterDelete = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?skip=0&take=50");
        Assert.Equal(6, afterDelete!.Total);
        Assert.DoesNotContain(afterDelete.Items, d => d.Id == "doc-1");

        var missingDel = await client.DeleteAsync("/api/documents/doc-1");
        Assert.Equal(HttpStatusCode.NotFound, missingDel.StatusCode);

        var restore = await client.PostAsync("/api/documents/doc-1/restore", null);
        Assert.Equal(HttpStatusCode.OK, restore.StatusCode);
        var restored = await restore.Content.ReadFromJsonAsync<DocumentDto>();
        Assert.Equal("doc-1", restored!.Id);

        var afterRestore = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?skip=0&take=50");
        Assert.Equal(7, afterRestore!.Total);

        await factory.WithDbAsync(async db =>
        {
            var actions = await db.AuditEvents.Select(e => e.ActionType).ToListAsync();
            Assert.Contains("document.delete", actions);
            Assert.Contains("document.restore", actions);
        });
    }

    [Fact]
    public async Task Zero_match_query_returns_empty_paged_result()
    {
        // Traces to: L2-027
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var res = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=zzzz-no-such-document&skip=0&take=50");
        Assert.NotNull(res);
        Assert.Equal(0, res.Total);
        Assert.Empty(res.Items);
    }

    [Fact]
    public async Task Open_document_records_last_opened_timestamp_and_returns_404_when_missing()
    {
        // Traces to: L2-027
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var list = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=cabin&skip=0&take=50");
        var id = list!.Items[0].Id;

        var ok = await client.PostAsync($"/api/documents/{id}/open", null);
        Assert.Equal(HttpStatusCode.NoContent, ok.StatusCode);

        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
            var saved = await db.Documents.AsNoTracking().SingleAsync(d => d.Id == id);
            Assert.NotNull(saved.LastOpenedAtUtc);
        }

        var missing = await client.PostAsync("/api/documents/does-not-exist/open", null);
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    [Fact]
    public async Task Invalid_paging_and_over_limit_query_return_400_problem_details()
    {
        // Traces to: L2-032
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var tooLong = new string('a', 201);
        var resLong = await client.GetAsync($"/api/documents?q={tooLong}&skip=0&take=50");
        Assert.Equal(HttpStatusCode.BadRequest, resLong.StatusCode);
        var longBody = await resLong.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(longBody.GetProperty("errors").TryGetProperty("q", out _));

        var resTake = await client.GetAsync("/api/documents?skip=0&take=201");
        Assert.Equal(HttpStatusCode.BadRequest, resTake.StatusCode);
    }

    [Fact]
    public async Task Thousand_seeded_documents_filter_within_150ms_p95_and_paginate()
    {
        // Traces to: L2-036
        using var factory = new TuttiHqFactory();
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
            var extras = Enumerable.Range(1, 993).Select(i => new Document
            {
                Id = $"bulk-doc-{i}",
                Title = i % 25 == 0 ? $"Cabin Retreat Note {i}" : $"Workspace Draft {i}",
                Type = "Report",
                Excerpt = $"Summary excerpt for document {i}.",
                Domain = i % 2 == 0 ? "Consulting" : "Family",
                Agent = "Vera",
                Updated = "Dec 20",
                Position = 10 + i,
            });
            db.Documents.AddRange(extras);
            await db.SaveChangesAsync();
        }

        var client = factory.CreateClient();
        var page1 = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?skip=0&take=50");
        Assert.NotNull(page1);
        Assert.Equal(1000, page1.Total);
        Assert.Equal(50, page1.Items.Count);

        var page2 = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?skip=50&take=50");
        Assert.NotNull(page2);
        Assert.Equal(1000, page2.Total);
        Assert.Equal(50, page2.Items.Count);
        Assert.NotEqual(page1.Items[0].Id, page2.Items[0].Id);

        // Warm-up call
        _ = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=cabin&skip=0&take=50");

        var timings = new List<double>();
        for (var i = 0; i < 10; i++)
        {
            var sw = Stopwatch.StartNew();
            var filtered = await client.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=cabin&skip=0&take=50");
            sw.Stop();
            Assert.NotNull(filtered);
            Assert.Equal(40, filtered.Total); // 1 seeded + 39 bulk (25, 50, ..., 975)
            Assert.Equal(40, filtered.Items.Count);
            timings.Add(sw.Elapsed.TotalMilliseconds);
        }

        timings.Sort();
        var p95 = timings[(int)Math.Ceiling(timings.Count * 0.95) - 1];
        Assert.True(p95 <= 150, $"Expected p95 <= 150ms for 1,000 documents filter, got {p95:F1}ms");
    }
}
