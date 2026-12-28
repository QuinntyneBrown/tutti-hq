// Traces to: L2-028, L2-037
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

public sealed class VideosGalleryApiTests : IDisposable
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly string _tempDir;
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public VideosGalleryApiTests()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), $"tutti-hq-videos-tests-{Guid.NewGuid():N}");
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

    // Traces to: L2-028
    [Fact]
    public async Task Workspace_ReturnsFourCanonicalV2VideosWithChapters()
    {
        var snapshot = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(snapshot);
        Assert.Equal(4, snapshot.Videos.Count);

        var first = snapshot.Videos[0];
        Assert.Equal("vid-1", first.Id);
        Assert.Equal("Dead-Letter Queue Cutover Walkthrough", first.Title);
        Assert.Equal("04:18", first.Duration);
        Assert.Equal("Consulting", first.Domain);
        Assert.Equal("Today 08:05", first.Created);
        Assert.Equal("1080p · Captioned", first.Status);
        Assert.Equal(3, first.Chapters!.Count);

        Assert.Equal(["1080p · Captioned", "4K · Graded", "Clip", "Narrated deck"],
            snapshot.Videos.Select(v => v.Status).ToArray());
        Assert.Equal(["04:18", "01:12", "02:44", "03:05"],
            snapshot.Videos.Select(v => v.Duration).ToArray());
        Assert.Equal(["Consulting", "Photography", "Consulting", "Briefings"],
            snapshot.Videos.Select(v => v.Domain).ToArray());
    }

    // Traces to: L2-028, L2-037
    [Fact]
    public async Task PlayAndSeekVideo_PersistTimestampsAndChapterId()
    {
        var before = DateTime.UtcNow.AddSeconds(-1);
        var response = await _client.PostAsync("/api/videos/vid-1/play", content: null);
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        var seek = await _client.PostAsync("/api/videos/vid-1/chapters/ch-2/seek", content: null);
        Assert.Equal(HttpStatusCode.OK, seek.StatusCode);
        var updated = await seek.Content.ReadFromJsonAsync<VideoDto>(JsonOptions);
        Assert.Equal("ch-2", updated!.LastChapterId);

        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        var video = await db.Videos.AsNoTracking().SingleAsync(v => v.Id == "vid-1");
        Assert.NotNull(video.LastPlayedAtUtc);
        Assert.True(video.LastPlayedAtUtc >= before);
        Assert.Equal("ch-2", video.LastChapterId);

        var badChapter = await _client.PostAsync("/api/videos/vid-1/chapters/missing/seek", content: null);
        Assert.Equal(HttpStatusCode.NotFound, badChapter.StatusCode);
    }

    // Traces to: L2-037
    [Fact]
    public async Task PlayVideo_UnknownId_ReturnsNotFoundProblem()
    {
        var response = await _client.PostAsync("/api/videos/does-not-exist/play", content: null);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // Traces to: L2-028, L2-037
    [Fact]
    public async Task Workspace_WhenZeroVideosExist_ReturnsEmptyVideosList()
    {
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
            db.Videos.RemoveRange(db.Videos);
            await db.SaveChangesAsync();
        }

        var snapshot = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace", JsonOptions);
        Assert.NotNull(snapshot);
        Assert.Empty(snapshot.Videos);
    }
}
