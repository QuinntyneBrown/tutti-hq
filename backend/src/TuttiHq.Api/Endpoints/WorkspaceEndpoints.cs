using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

public static class WorkspaceEndpoints
{
    public const int DefaultPageSize = 50;
    public const int MaxPageSize = 200;

    public static void MapWorkspaceEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/healthz", Health);
        app.MapGet("/api/workspace", GetSnapshot);
        app.MapGet("/api/conversations", ListConversations);
        app.MapGet("/api/documents", ListDocuments);
        app.MapPost("/api/documents/{id}/open", OpenDocument);
        app.MapDelete("/api/documents/{id}", DeleteDocument);
        app.MapPost("/api/documents/{id}/restore", RestoreDocument);
        app.MapPost("/api/videos/{id}/play", PlayVideo);
        app.MapPost("/api/videos/{id}/chapters/{chapterId}/seek", SeekVideoChapter);
    }

    private static async Task<IResult> Health(TuttiHqDbContext db, CancellationToken ct) =>
        await db.Database.CanConnectAsync(ct)
            ? Results.Ok(new HealthResponse("Healthy"))
            : Results.Json(new HealthResponse("Unhealthy"), statusCode: StatusCodes.Status503ServiceUnavailable);

    private static async Task<IResult> GetSnapshot(TuttiHqDbContext db, ProjectIssueReader issueReader, CancellationToken ct)
    {
        var settings = await db.Settings.AsNoTracking().SingleAsync(ct);
        var trusted = await TrustedFolderPaths(db, ct);
        var dashboards = await db.Dashboards.AsNoTracking().Include(d => d.Cards).OrderBy(d => d.Position).ToListAsync(ct);
        var meetings = await db.Meetings.AsNoTracking().OrderBy(m => m.Position).ToListAsync(ct);
        var approvals = await db.Approvals.AsNoTracking().Where(a => a.Decision == null).OrderBy(a => a.Position).ToListAsync(ct);
        var jobs = await db.ScheduledJobs.AsNoTracking().OrderBy(j => j.Position).ToListAsync(ct);
        var telemetry = await db.Telemetry.AsNoTracking().OrderBy(t => t.Position).ToListAsync(ct);
        var areas = await db.LifeAreas.AsNoTracking().OrderBy(a => a.Position).ToListAsync(ct);
        var members = await db.FamilyMembers.AsNoTracking().OrderBy(m => m.Position).ToListAsync(ct);
        var tasks = await db.Tasks.AsNoTracking().ToListAsync(ct);
        var agents = await db.Agents.AsNoTracking().OrderBy(a => a.Position).ToListAsync(ct);
        var conversationTotal = await db.Conversations.CountAsync(ct);
        var conversations = await RecentConversations(db, 0, DefaultPageSize, ct);
        var documents = await db.Documents.AsNoTracking().Where(d => d.DeletedAtUtc == null).OrderBy(d => d.Position).ToListAsync(ct);
        var videos = await db.Videos.AsNoTracking().OrderBy(v => v.Position).ToListAsync(ct);
        var vanessa = await VanessaEndpoints.BuildWorkspaceAsync(db, ct);
        var entries = await db.LifeAreaEntries.AsNoTracking().Where(e => e.DeletedAtUtc == null).OrderBy(e => e.Position).ToListAsync(ct);
        var sharedWeek = await db.SharedFamilyWeekEvents.AsNoTracking().OrderBy(e => e.Position).ToListAsync(ct);
        var nutrition = await db.NutritionDailyStates.AsNoTracking().SingleOrDefaultAsync(s => s.Id == 1, ct)
            ?? new NutritionDailyState { Id = 1 };
        var projects = await db.Projects.AsNoTracking().OrderBy(p => p.Position).ThenBy(p => p.Name).ToListAsync(ct);
        var projectDtos = new List<ProjectDto>(projects.Count);
        foreach (var project in projects)
        {
            projectDtos.Add(await issueReader.SummarizeProjectAsync(project, ct));
        }

        var tasksByOwner = tasks.ToLookup(t => (t.OwnerKind, t.OwnerId));

        return Results.Ok(new WorkspaceSnapshotDto(
            Map.Operator,
            new SettingsDto(settings.Theme, trusted),
            settings.DefaultDashboardId,
            dashboards.Select(d => d.ToDto()).ToList(),
            meetings.Select(m => m.ToDto()).ToList(),
            approvals.Select(a => a.ToDto()).ToList(),
            jobs.Select(j => j.ToDto()).ToList(),
            telemetry.Select(t => new TelemetryDto(t.Label, t.Value)).ToList(),
            areas.Select(a =>
            {
                var (metric, note) = LifeStackV2Catalog.ComputeHeadline(a.Id, entries, vanessa.Balance, nutrition, projectDtos);
                return a.ToDto(tasksByOwner[(TaskOwnerKinds.LifeArea, a.Id)], metric, note);
            }).ToList(),
            members.Select(m => m.ToDto(tasksByOwner[(TaskOwnerKinds.FamilyMember, m.Id)])).ToList(),
            agents.Select(a => a.ToDto()).ToList(),
            conversations,
            conversationTotal,
            documents.Select(d => d.ToDto()).ToList(),
            videos.Select(v => v.ToDto()).ToList(),
            vanessa,
            entries.Select(e => e.ToDto()).ToList(),
            sharedWeek.Select(e => e.ToDto()).ToList(),
            nutrition.ToDto(),
            projectDtos));
    }

    private static async Task<IResult> ListConversations(int? skip, int? take, TuttiHqDbContext db, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var (s, t) = Paging(errors, skip, take);
        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        var total = await db.Conversations.CountAsync(ct);
        var items = await RecentConversations(db, s, t, ct);
        return Results.Ok(new PagedResult<ConversationDto>(items, total));
    }

    private static async Task<IResult> ListDocuments(string? q, int? skip, int? take, TuttiHqDbContext db, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var (s, t) = Paging(errors, skip, take);
        var query = errors.Text("q", q, 0, 200, "Search query");
        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        IQueryable<Document> documents = db.Documents.AsNoTracking().Where(d => d.DeletedAtUtc == null);
        if (!string.IsNullOrEmpty(query))
        {
            var needle = query.ToLowerInvariant();
            documents = documents.Where(d => d.Title.ToLower().Contains(needle) || d.Domain.ToLower().Contains(needle));
        }

        var total = await documents.CountAsync(ct);
        var items = await documents.OrderBy(d => d.Position).ThenBy(d => d.Id).Skip(s).Take(t).ToListAsync(ct);
        return Results.Ok(new PagedResult<DocumentDto>(items.Select(d => d.ToDto()).ToList(), total));
    }

    private static async Task<IResult> OpenDocument(string id, TuttiHqDbContext db, TimeProvider time, CancellationToken ct)
    {
        var document = await db.Documents.FindAsync([id], ct);
        if (document is null || document.DeletedAtUtc is not null)
        {
            return Problems.NotFound("Document");
        }

        document.LastOpenedAtUtc = time.GetUtcNow().UtcDateTime;
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> DeleteDocument(string id, TuttiHqDbContext db, TimeProvider time, AuditLogService audit, CancellationToken ct)
    {
        var document = await db.Documents.FindAsync([id], ct);
        if (document is null || document.DeletedAtUtc is not null)
        {
            return Problems.NotFound("Document");
        }

        document.DeletedAtUtc = time.GetUtcNow().UtcDateTime;
        audit.Append("document.delete", document.Id, "success");
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> RestoreDocument(string id, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var document = await db.Documents.FindAsync([id], ct);
        if (document is null)
        {
            return Problems.NotFound("Document");
        }

        document.DeletedAtUtc = null;
        audit.Append("document.restore", document.Id, "success");
        await db.SaveChangesAsync(ct);
        return Results.Ok(document.ToDto());
    }

    private static async Task<IResult> PlayVideo(string id, TuttiHqDbContext db, TimeProvider time, CancellationToken ct)
    {
        var video = await db.Videos.FindAsync([id], ct);
        if (video is null)
        {
            return Problems.NotFound("Video");
        }

        video.LastPlayedAtUtc = time.GetUtcNow().UtcDateTime;
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> SeekVideoChapter(
        string id,
        string chapterId,
        TuttiHqDbContext db,
        TimeProvider time,
        AuditLogService audit,
        CancellationToken ct)
    {
        var video = await db.Videos.FindAsync([id], ct);
        if (video is null)
        {
            return Problems.NotFound("Video");
        }

        var chapters = Map.ReadChapters(video.ChaptersJson);
        if (chapters.All(c => !string.Equals(c.Id, chapterId, StringComparison.Ordinal)))
        {
            return Problems.NotFound("Chapter");
        }

        video.LastChapterId = chapterId;
        video.LastPlayedAtUtc = time.GetUtcNow().UtcDateTime;
        audit.Append("video.seek", $"{video.Id}:{chapterId}", "success");
        await db.SaveChangesAsync(ct);
        return Results.Ok(video.ToDto());
    }

    internal static async Task<List<string>> TrustedFolderPaths(TuttiHqDbContext db, CancellationToken ct) =>
        await db.TrustedFolders.AsNoTracking().OrderBy(f => f.Position).ThenBy(f => f.Id).Select(f => f.Path).ToListAsync(ct);

    private static async Task<List<ConversationDto>> RecentConversations(TuttiHqDbContext db, int skip, int take, CancellationToken ct)
    {
        var page = await db.Conversations.AsNoTracking()
            .OrderByDescending(c => c.UpdatedAtUtc).ThenBy(c => c.Id)
            .Skip(skip).Take(take)
            .Include(c => c.Messages)
            .AsSplitQuery()
            .ToListAsync(ct);
        return page.Select(c => c.ToDto()).ToList();
    }

    private static (int Skip, int Take) Paging(ValidationErrors errors, int? skip, int? take)
    {
        var s = skip ?? 0;
        var t = take ?? DefaultPageSize;
        if (s < 0)
        {
            errors.Add("skip", "skip must be zero or greater.");
        }

        if (t is < 1 or > MaxPageSize)
        {
            errors.Add("take", $"take must be between 1 and {MaxPageSize}.");
        }

        return (s, t);
    }
}
