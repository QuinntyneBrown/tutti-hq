using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

/// <summary>Meetings, approvals and scheduled work widgets (L2-016, L2-017, L2-039).</summary>
public static class OperationsEndpoints
{
    public static void MapOperationsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/meetings/{id}/brief", BriefMeeting);
        app.MapPost("/api/approvals/{id}/decision", DecideApproval);
        app.MapPost("/api/scheduled-jobs/{id}/run", RunJob);
        app.MapPut("/api/scheduled-jobs/{id}/paused", SetPaused);
    }

    private static async Task<IResult> BriefMeeting(string id, TuttiHqDbContext db, AuditLogService audit, TimeProvider time, CancellationToken ct)
    {
        var meeting = await db.Meetings.FindAsync([id], ct);
        if (meeting is null)
        {
            return Problems.NotFound("Meeting");
        }

        meeting.BriefedAtUtc = time.GetUtcNow().UtcDateTime;
        audit.Append("meeting.brief", meeting.Id, "prepared");
        await db.SaveChangesAsync(ct);
        return Results.Ok(meeting.ToDto());
    }

    private static async Task<IResult> DecideApproval(string id, DecisionRequest? body, TuttiHqDbContext db, AuditLogService audit, TimeProvider time, CancellationToken ct)
    {
        var approval = await db.Approvals.FindAsync([id], ct);
        if (approval is null)
        {
            return Problems.NotFound("Approval");
        }

        var decision = body?.Decision?.Trim();
        if (decision is not ("approve" or "hold"))
        {
            return ValidationErrors.Single("decision", "Decision must be 'approve' or 'hold'.");
        }

        if (approval.Decision is not null)
        {
            return Problems.Conflict("This approval has already been decided.");
        }

        approval.Decision = decision;
        approval.DecidedAtUtc = time.GetUtcNow().UtcDateTime;
        audit.Append($"approval.{decision}", approval.Id, decision == "approve" ? "approved" : "held");
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> RunJob(string id, TuttiHqDbContext db, AuditLogService audit, TimeProvider time, CancellationToken ct)
    {
        var job = await db.ScheduledJobs.FindAsync([id], ct);
        if (job is null)
        {
            return Problems.NotFound("Scheduled job");
        }

        job.Running = true;
        job.LastRunAtUtc = time.GetUtcNow().UtcDateTime;
        audit.Append("scheduled-job.run", job.Id, "started");
        await db.SaveChangesAsync(ct);
        return Results.Ok(job.ToDto());
    }

    private static async Task<IResult> SetPaused(string id, PausedRequest? body, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var job = await db.ScheduledJobs.FindAsync([id], ct);
        if (job is null)
        {
            return Problems.NotFound("Scheduled job");
        }

        if (body?.Paused is not { } paused)
        {
            return ValidationErrors.Single("paused", "paused must be true or false.");
        }

        job.Paused = paused;
        if (paused)
        {
            job.Running = false;
        }

        audit.Append(paused ? "scheduled-job.pause" : "scheduled-job.resume", job.Id, paused ? "paused" : "resumed");
        await db.SaveChangesAsync(ct);
        return Results.Ok(job.ToDto());
    }
}

/// <summary>Life Stack domain and family member priorities (L2-019, L2-021, L2-037).</summary>
public static class LifeStackEndpoints
{
    public static void MapLifeStackEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/life-areas/{id}/tasks", (string id, TaskTextRequest? body, TuttiHqDbContext db, CancellationToken ct) =>
            AddTask(TaskOwnerKinds.LifeArea, id, body, db, ct));
        app.MapPatch("/api/life-areas/{id}/tasks/{taskId}", (string id, string taskId, TaskDoneRequest? body, TuttiHqDbContext db, CancellationToken ct) =>
            ToggleTask(TaskOwnerKinds.LifeArea, id, taskId, body, db, ct));
        app.MapPost("/api/family-members/{id}/tasks", (string id, TaskTextRequest? body, TuttiHqDbContext db, CancellationToken ct) =>
            AddTask(TaskOwnerKinds.FamilyMember, id, body, db, ct));
        app.MapPatch("/api/family-members/{id}/tasks/{taskId}", (string id, string taskId, TaskDoneRequest? body, TuttiHqDbContext db, CancellationToken ct) =>
            ToggleTask(TaskOwnerKinds.FamilyMember, id, taskId, body, db, ct));
    }

    private static async Task<bool> OwnerExists(string ownerKind, string id, TuttiHqDbContext db, CancellationToken ct) =>
        ownerKind == TaskOwnerKinds.LifeArea
            ? await db.LifeAreas.AnyAsync(a => a.Id == id, ct)
            : await db.FamilyMembers.AnyAsync(m => m.Id == id, ct);

    private static string OwnerLabel(string ownerKind) => ownerKind == TaskOwnerKinds.LifeArea ? "Life area" : "Family member";

    private static async Task<IResult> AddTask(string ownerKind, string id, TaskTextRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        if (!await OwnerExists(ownerKind, id, db, ct))
        {
            return Problems.NotFound(OwnerLabel(ownerKind));
        }

        var errors = new ValidationErrors();
        var text = errors.Text("text", body?.Text, 1, 500, "Task");
        if (errors.HasErrors || text is null)
        {
            return errors.ToResult();
        }

        var ownerTasks = db.Tasks.Where(t => t.OwnerKind == ownerKind && t.OwnerId == id);
        var minOrder = await ownerTasks.AnyAsync(ct) ? await ownerTasks.MinAsync(t => t.SortOrder, ct) : 0;
        var task = new WorkspaceTask
        {
            Id = Ids.New("task"),
            OwnerKind = ownerKind,
            OwnerId = id,
            Text = text,
            Done = false,
            Due = null,
            SortOrder = minOrder - 1,
        };
        db.Tasks.Add(task);
        await db.SaveChangesAsync(ct);
        var prefix = ownerKind == TaskOwnerKinds.LifeArea ? "life-areas" : "family-members";
        return Results.Created($"/api/{prefix}/{id}/tasks/{task.Id}", task.ToDto());
    }

    private static async Task<IResult> ToggleTask(string ownerKind, string id, string taskId, TaskDoneRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var task = await db.Tasks.SingleOrDefaultAsync(t => t.Id == taskId && t.OwnerKind == ownerKind && t.OwnerId == id, ct);
        if (task is null)
        {
            return Problems.NotFound("Task");
        }

        if (body?.Done is not { } done)
        {
            return ValidationErrors.Single("done", "done must be true or false.");
        }

        task.Done = done;
        await db.SaveChangesAsync(ct);
        return Results.Ok(task.ToDto());
    }
}
