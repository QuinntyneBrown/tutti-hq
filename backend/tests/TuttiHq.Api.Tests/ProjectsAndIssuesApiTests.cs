// Traces to: L2-050, L2-051
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class ProjectsAndIssuesApiTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    [Fact]
    public async Task Projects_endpoint_seeds_eight_canonical_repos_and_adds_projects_life_area()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(snap);
        Assert.Equal(8, snap.LifeAreas.Count);
        Assert.Contains(snap.LifeAreas, a => a.Id == "projects" && a.Name == "Projects");
        Assert.Equal(8, snap.Projects.Count);

        var projects = await client.GetFromJsonAsync<List<ProjectDto>>("/api/projects", JsonOptions);
        Assert.NotNull(projects);
        Assert.Equal(8, projects.Count);
        var ids = projects.Select(p => p.Id).ToHashSet(StringComparer.Ordinal);
        foreach (var expected in new[]
        {
            "tutti",
            "tutti-bot",
            "tutti-hq",
            "tutti-mail",
            "tutti-mission-control",
            "tutti-protocol",
            "christian-fitness",
            "quinntyne-brown-studio",
        })
        {
            Assert.Contains(expected, ids);
        }
    }

    [Fact]
    public async Task Projects_crud_validates_github_url_persists_and_audits()
    {
        using var factory = new TuttiHqFactory();
        using var client = factory.CreateClient();

        var badName = await client.PostAsJsonAsync("/api/projects", new { name = "  ", gitHubUrl = "https://github.com/QuinntyneBrown/demo" });
        Assert.Equal(HttpStatusCode.BadRequest, badName.StatusCode);

        var badUrl = await client.PostAsJsonAsync("/api/projects", new { name = "Demo", gitHubUrl = "http://not-https.example.com/demo" });
        Assert.Equal(HttpStatusCode.BadRequest, badUrl.StatusCode);

        var create = await client.PostAsJsonAsync("/api/projects", new
        {
            name = "Sample OSS",
            gitHubUrl = "https://github.com/QuinntyneBrown/sample-oss",
            localPath = "",
            category = "Experiments",
            description = "Test project",
        });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var created = await create.Content.ReadFromJsonAsync<ProjectDto>(JsonOptions);
        Assert.NotNull(created);
        Assert.Equal("sample-oss", created.Id);
        Assert.False(created.HasViewer);

        var patch = await client.PatchAsJsonAsync($"/api/projects/{created.Id}", new
        {
            name = "Sample OSS Renamed",
            category = "Tools",
        });
        Assert.Equal(HttpStatusCode.OK, patch.StatusCode);
        var updated = await patch.Content.ReadFromJsonAsync<ProjectDto>(JsonOptions);
        Assert.Equal("Sample OSS Renamed", updated?.Name);
        Assert.Equal("Tools", updated?.Category);

        var delete = await client.DeleteAsync($"/api/projects/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        var after = await client.GetFromJsonAsync<List<ProjectDto>>("/api/projects", JsonOptions);
        Assert.DoesNotContain(after!, p => p.Id == created.Id);

        await factory.WithDbAsync(async db =>
        {
            var actions = await db.AuditEvents.Select(e => e.ActionType).ToListAsync();
            Assert.Contains("project.create", actions);
            Assert.Contains("project.update", actions);
            Assert.Contains("project.delete", actions);
        });
    }

    [Fact]
    public async Task Issue_reader_parses_inline_and_multiline_headers_dependencies_aggregate_and_doc_containment()
    {
        var tempRoot = Path.Combine(Path.GetTempPath(), "tutti-hq-proj-reader-" + Guid.NewGuid().ToString("n"));
        Directory.CreateDirectory(tempRoot);
        try
        {
            // Repo 1: single-line `·`-separated format + linked docs + secret file outside docs/
            var repoInline = Path.Combine(tempRoot, "repo-inline");
            Directory.CreateDirectory(Path.Combine(repoInline, "docs", "issues"));
            Directory.CreateDirectory(Path.Combine(repoInline, "docs", "specs"));
            await File.WriteAllTextAsync(Path.Combine(repoInline, "SECRET.md"), "top secret");
            await File.WriteAllTextAsync(Path.Combine(repoInline, "docs", "specs", "L2.md"), "# L2 Spec\n\nDetails here.\n");
            await File.WriteAllTextAsync(Path.Combine(repoInline, "docs", "issues", "README.md"), "# Repo Inline Issues\n");
            await File.WriteAllTextAsync(Path.Combine(repoInline, "docs", "issues", "TEMPLATE.md"), "# NNN — Template\n");
            await File.WriteAllTextAsync(
                Path.Combine(repoInline, "docs", "issues", "001-foundation.md"),
                "# 001 — Foundation\n\n**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 1.5 days · **Depends on:** None\n\n- [x] Done step\n- [x] Verified\n");
            await File.WriteAllTextAsync(
                Path.Combine(repoInline, "docs", "issues", "002-feature.md"),
                "# 002 — Feature Alpha\n\n**Status:** In progress · **Type:** Slice · **Journey:** J02 · **Effort:** 2 days · **Depends on:** #001\n\nSee [L2](../specs/L2.md).\n\n- [x] Started\n- [ ] Finish\n```md\n- [x] ignored inside code fence\n```\n");

            // Repo 2: multi-line tutti-bot format with unresolved dependency
            var repoMulti = Path.Combine(tempRoot, "repo-multi");
            Directory.CreateDirectory(Path.Combine(repoMulti, "docs", "issues"));
            await File.WriteAllTextAsync(
                Path.Combine(repoMulti, "docs", "issues", "190-base.md"),
                "# 190 Base Engine\n\n**Status:** Open\n**Type:** Slice\n**Journey:** J09\n**Effort:** 0.5\n\n- [ ] Wire base\n");
            await File.WriteAllTextAsync(
                Path.Combine(repoMulti, "docs", "issues", "191-followup.md"),
                "# 191 Followup Task\n\n**Status:** Open\n**Type:** Slice\n**Journey:** J09\n**Effort:** 0.25\n**Depends on:** #190\n\n- [ ] Wait on #190\n");

            // Repo 3: no docs/issues and no tools/issues-viewer
            var repoEmpty = Path.Combine(tempRoot, "repo-empty");
            Directory.CreateDirectory(repoEmpty);

            using var factory = new TuttiHqFactory();
            using var client = factory.CreateClient();

            // Replace seeded projects with our 3 isolated temp fixtures.
            await factory.WithDbAsync(async db =>
            {
                db.Projects.RemoveRange(await db.Projects.ToListAsync());
                db.Projects.AddRange(
                    new Domain.Project { Id = "repo-inline", Name = "Repo Inline", GitHubUrl = "https://github.com/QuinntyneBrown/repo-inline", LocalPath = repoInline, Category = "Tutti", Position = 0 },
                    new Domain.Project { Id = "repo-multi", Name = "Repo Multi", GitHubUrl = "https://github.com/QuinntyneBrown/repo-multi", LocalPath = repoMulti, Category = "Tutti", Position = 1 },
                    new Domain.Project { Id = "repo-empty", Name = "Repo Empty", GitHubUrl = "https://github.com/QuinntyneBrown/repo-empty", LocalPath = repoEmpty, Category = "Community", Position = 2 });
                await db.SaveChangesAsync();
            });

            // Per-project inline repo
            var inlineResp = await client.GetFromJsonAsync<ProjectIssuesResponseDto>("/api/projects/repo-inline/issues", JsonOptions);
            Assert.NotNull(inlineResp);
            Assert.True(inlineResp.HasViewer);
            Assert.Equal("# Repo Inline Issues", inlineResp.OverviewMarkdown?.Trim());
            Assert.Equal(2, inlineResp.Issues.Count);
            var issue002 = inlineResp.Issues.Single(i => i.Number == "002");
            Assert.Equal("Feature Alpha", issue002.Title);
            Assert.Equal("in-progress", issue002.Status);
            Assert.Equal(2, issue002.EffortDays);
            Assert.Equal(["001"], issue002.DependsOn);
            Assert.Empty(issue002.BlockedBy); // #001 is completed
            Assert.Equal(1, issue002.CheckedCount);
            Assert.Equal(2, issue002.TotalChecks);

            // Per-project multi-line tutti-bot repo
            var multiResp = await client.GetFromJsonAsync<ProjectIssuesResponseDto>("/api/projects/repo-multi/issues", JsonOptions);
            Assert.NotNull(multiResp);
            Assert.True(multiResp.HasViewer);
            var issue191 = multiResp.Issues.Single(i => i.Number == "191");
            Assert.Equal("Followup Task", issue191.Title);
            Assert.Equal("open", issue191.Status);
            Assert.Equal(0.25, issue191.EffortDays);
            Assert.Equal(["190"], issue191.DependsOn);
            Assert.Equal(["190"], issue191.BlockedBy); // #190 is still open

            // Empty repo hasViewer == false
            var emptyResp = await client.GetFromJsonAsync<ProjectIssuesResponseDto>("/api/projects/repo-empty/issues", JsonOptions);
            Assert.NotNull(emptyResp);
            Assert.False(emptyResp.HasViewer);
            Assert.Empty(emptyResp.Issues);

            // Aggregate endpoint: totals + filtering + pagination
            var aggAll = await client.GetFromJsonAsync<AggregateIssuesResponseDto>("/api/projects/issues?skip=0&take=2", JsonOptions);
            Assert.NotNull(aggAll);
            Assert.Equal(4, aggAll.Summary.Total);
            Assert.Equal(2, aggAll.Summary.Open);
            Assert.Equal(1, aggAll.Summary.InProgress);
            Assert.Equal(1, aggAll.Summary.Completed);
            Assert.Equal(1, aggAll.Summary.Blocked);
            Assert.Equal(3, aggAll.Summary.IndexedProjects);
            Assert.Equal(2, aggAll.Summary.ProjectsWithViewer);
            Assert.Equal(4, aggAll.TotalMatched);
            Assert.Equal(2, aggAll.Issues.Count);
            Assert.Equal("in-progress", aggAll.Issues[0].Status); // in-progress sorted first

            var aggFiltered = await client.GetFromJsonAsync<AggregateIssuesResponseDto>("/api/projects/issues?project=repo-multi&q=Followup", JsonOptions);
            Assert.NotNull(aggFiltered);
            Assert.Equal(1, aggFiltered.TotalMatched);
            Assert.Equal("191", aggFiltered.Issues[0].Number);

            // Safe linked doc read + traversal rejection
            var docOk = await client.GetFromJsonAsync<ProjectDocDto>("/api/projects/repo-inline/doc?path=" + Uri.EscapeDataString("../specs/L2.md"), JsonOptions);
            Assert.NotNull(docOk);
            Assert.Equal("docs/specs/L2.md", docOk.Path);
            Assert.Equal("L2 Spec", docOk.Title);
            Assert.Contains("Details here.", docOk.Content);

            var traversal = await client.GetAsync("/api/projects/repo-inline/doc?path=" + Uri.EscapeDataString("../../SECRET.md"));
            Assert.Equal(HttpStatusCode.BadRequest, traversal.StatusCode);

            var nonMd = await client.GetAsync("/api/projects/repo-inline/doc?path=" + Uri.EscapeDataString("../specs/file.txt"));
            Assert.Equal(HttpStatusCode.BadRequest, nonMd.StatusCode);
        }
        finally
        {
            if (Directory.Exists(tempRoot))
            {
                Directory.Delete(tempRoot, recursive: true);
            }
        }
    }
}
