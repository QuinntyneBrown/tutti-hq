using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

/// <summary>Bespoke Life Stack domain entries, Shared Family Week, Nutrition water, and Shopping bulk clear (L2-018, L2-019, L2-020, L2-021, L2-048, L2-049).</summary>
public static class LifeStackV2Endpoints
{
    public static void MapLifeStackV2Endpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/life-areas/{id}/entries", AddEntry);
        app.MapPatch("/api/life-areas/{id}/entries/{entryId}", UpdateEntry);
        app.MapDelete("/api/life-areas/{id}/entries/{entryId}", DeleteEntry);
        app.MapPost("/api/life-areas/{id}/entries/{entryId}/restore", RestoreEntry);
        app.MapPost("/api/life-areas/nutrition/water", AdjustWater);
        app.MapPost("/api/life-areas/shopping/clear-bought", ClearBought);
        app.MapPost("/api/life-areas/shopping/restore-bought", RestoreBought);
        app.MapPost("/api/family-members/shared-week", AddSharedWeekEvent);
        app.MapDelete("/api/family-members/shared-week/{eventId}", DeleteSharedWeekEvent);
    }

    private static async Task<IResult> AddEntry(
        string id,
        CreateLifeAreaEntryRequest? body,
        TuttiHqDbContext db,
        AuditLogService audit,
        CancellationToken ct)
    {
        if (!LifeStackV2Catalog.ValidEntryAreaIds.Contains(id))
        {
            return Problems.NotFound("Life Stack area");
        }

        var errors = new ValidationErrors();
        var title = errors.Text("title", body?.Title, 1, 160, "Title");
        var category = errors.Text("category", string.IsNullOrWhiteSpace(body?.Category) ? "general" : body!.Category, 1, 60, "Category");
        var subtitle = body?.Subtitle is null ? "" : errors.Text("subtitle", body.Subtitle, 0, 240, "Subtitle") ?? "";
        var primaryMetric = body?.PrimaryMetric is null ? "" : errors.Text("primaryMetric", body.PrimaryMetric, 0, 60, "Metric") ?? "";
        var secondaryMetric = body?.SecondaryMetric is null ? "" : errors.Text("secondaryMetric", body.SecondaryMetric, 0, 80, "Secondary metric") ?? "";
        var status = body?.Status is null ? "" : errors.Text("status", body.Status, 0, 40, "Status") ?? "";
        var detail = body?.Detail is null ? "" : errors.Text("detail", body.Detail, 0, 500, "Detail") ?? "";
        var dateLabel = body?.DateLabel is null ? "" : errors.Text("dateLabel", body.DateLabel, 0, 40, "Date") ?? "";

        if (errors.HasErrors || title is null || category is null)
        {
            return errors.ToResult();
        }

        var minPos = await db.LifeAreaEntries.Where(e => e.AreaId == id).AnyAsync(ct)
            ? await db.LifeAreaEntries.Where(e => e.AreaId == id).MinAsync(e => e.Position, ct)
            : 0;

        var entry = new LifeAreaEntry
        {
            Id = Ids.New("lse"),
            AreaId = id,
            Category = category,
            Title = title,
            Subtitle = subtitle,
            PrimaryMetric = primaryMetric,
            SecondaryMetric = secondaryMetric,
            NumericValue = body?.NumericValue ?? 0m,
            SecondaryNumericValue = body?.SecondaryNumericValue ?? 0m,
            Status = status,
            Checked = body?.Checked ?? false,
            Detail = detail,
            DateLabel = dateLabel,
            Position = minPos - 1,
        };

        db.LifeAreaEntries.Add(entry);
        audit.Append("life-stack.entry.add", entry.Id, $"area={id}");
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/life-areas/{id}/entries/{entry.Id}", entry.ToDto());
    }

    private static async Task<IResult> UpdateEntry(
        string id,
        string entryId,
        PatchLifeAreaEntryRequest? body,
        TuttiHqDbContext db,
        CancellationToken ct)
    {
        var entry = await db.LifeAreaEntries.SingleOrDefaultAsync(e => e.Id == entryId && e.AreaId == id && e.DeletedAtUtc == null, ct);
        if (entry is null)
        {
            return Problems.NotFound("Life Stack entry");
        }

        var errors = new ValidationErrors();
        if (body?.Title is not null)
        {
            var t = errors.Text("title", body.Title, 1, 160, "Title");
            if (t is not null) entry.Title = t;
        }
        if (body?.Category is not null)
        {
            var c = errors.Text("category", body.Category, 1, 60, "Category");
            if (c is not null) entry.Category = c;
        }
        if (body?.Subtitle is not null) entry.Subtitle = errors.Text("subtitle", body.Subtitle, 0, 240, "Subtitle") ?? entry.Subtitle;
        if (body?.PrimaryMetric is not null) entry.PrimaryMetric = errors.Text("primaryMetric", body.PrimaryMetric, 0, 60, "Metric") ?? entry.PrimaryMetric;
        if (body?.SecondaryMetric is not null) entry.SecondaryMetric = errors.Text("secondaryMetric", body.SecondaryMetric, 0, 80, "Secondary metric") ?? entry.SecondaryMetric;
        if (body?.Status is not null) entry.Status = errors.Text("status", body.Status, 0, 40, "Status") ?? entry.Status;
        if (body?.Detail is not null) entry.Detail = errors.Text("detail", body.Detail, 0, 500, "Detail") ?? entry.Detail;
        if (body?.Checked is { } chk) entry.Checked = chk;
        if (body?.NumericValue is { } num) entry.NumericValue = num;
        if (body?.SecondaryNumericValue is { } sec) entry.SecondaryNumericValue = sec;

        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        await db.SaveChangesAsync(ct);
        return Results.Ok(entry.ToDto());
    }

    private static async Task<IResult> DeleteEntry(
        string id,
        string entryId,
        TuttiHqDbContext db,
        AuditLogService audit,
        TimeProvider time,
        CancellationToken ct)
    {
        var entry = await db.LifeAreaEntries.SingleOrDefaultAsync(e => e.Id == entryId && e.AreaId == id && e.DeletedAtUtc == null, ct);
        if (entry is null)
        {
            return Problems.NotFound("Life Stack entry");
        }

        entry.DeletedAtUtc = time.GetUtcNow().UtcDateTime;
        audit.Append("life-stack.entry.delete", entry.Id, $"area={id}");
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> RestoreEntry(
        string id,
        string entryId,
        TuttiHqDbContext db,
        AuditLogService audit,
        CancellationToken ct)
    {
        var entry = await db.LifeAreaEntries.SingleOrDefaultAsync(e => e.Id == entryId && e.AreaId == id, ct);
        if (entry is null)
        {
            return Problems.NotFound("Life Stack entry");
        }

        entry.DeletedAtUtc = null;
        entry.ClearedBatchId = null;
        audit.Append("life-stack.entry.restore", entry.Id, $"area={id}");
        await db.SaveChangesAsync(ct);
        return Results.Ok(entry.ToDto());
    }

    private static async Task<IResult> AdjustWater(
        AdjustWaterRequest? body,
        TuttiHqDbContext db,
        CancellationToken ct)
    {
        if (body?.DeltaLiters is not { } delta || delta < -10m || delta > 10m)
        {
            return ValidationErrors.Single("deltaLiters", "Water adjustment must be between -10 and 10 liters.");
        }

        var state = await db.NutritionDailyStates.SingleOrDefaultAsync(s => s.Id == 1, ct);
        if (state is null)
        {
            state = new NutritionDailyState { Id = 1 };
            db.NutritionDailyStates.Add(state);
        }

        state.WaterLiters = Math.Max(0m, Math.Round(state.WaterLiters + delta, 1, MidpointRounding.AwayFromZero));
        await db.SaveChangesAsync(ct);
        return Results.Ok(state.ToDto());
    }

    private static async Task<IResult> ClearBought(
        TuttiHqDbContext db,
        AuditLogService audit,
        TimeProvider time,
        CancellationToken ct)
    {
        var bought = await db.LifeAreaEntries
            .Where(e => e.AreaId == "shopping" && e.Checked && e.DeletedAtUtc == null)
            .ToListAsync(ct);
        var batchId = Ids.New("batch");
        var now = time.GetUtcNow().UtcDateTime;
        foreach (var item in bought)
        {
            item.DeletedAtUtc = now;
            item.ClearedBatchId = batchId;
        }

        if (bought.Count > 0)
        {
            audit.Append("shopping.clear-bought", batchId, $"count={bought.Count}");
            await db.SaveChangesAsync(ct);
        }

        return Results.Ok(new ClearBoughtResponse(batchId, bought.Select(b => b.Id).ToList()));
    }

    private static async Task<IResult> RestoreBought(
        RestoreBoughtRequest? body,
        TuttiHqDbContext db,
        AuditLogService audit,
        CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(body?.BatchId))
        {
            return ValidationErrors.Single("batchId", "batchId is required.");
        }

        var items = await db.LifeAreaEntries
            .Where(e => e.AreaId == "shopping" && e.ClearedBatchId == body.BatchId)
            .ToListAsync(ct);
        foreach (var item in items)
        {
            item.DeletedAtUtc = null;
            item.ClearedBatchId = null;
        }

        if (items.Count > 0)
        {
            audit.Append("shopping.restore-bought", body.BatchId, $"count={items.Count}");
            await db.SaveChangesAsync(ct);
        }

        var all = await db.LifeAreaEntries.AsNoTracking()
            .Where(e => e.AreaId == "shopping" && e.DeletedAtUtc == null)
            .OrderBy(e => e.Position)
            .ToListAsync(ct);
        return Results.Ok(all.Select(e => e.ToDto()).ToList());
    }

    private static async Task<IResult> AddSharedWeekEvent(
        CreateSharedWeekEventRequest? body,
        TuttiHqDbContext db,
        CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var timeLabel = errors.Text("timeLabel", body?.TimeLabel, 1, 40, "Time");
        var title = errors.Text("title", body?.Title, 1, 160, "Title");
        var subtitle = body?.Subtitle is null ? "" : errors.Text("subtitle", body.Subtitle, 0, 240, "Subtitle") ?? "";
        var detail = body?.Detail is null ? "" : errors.Text("detail", body.Detail, 0, 500, "Detail") ?? "";
        var category = (body?.Category ?? "together").Trim().ToLowerInvariant();
        if (category is not ("lessons" or "together"))
        {
            errors.Add("category", "Category must be lessons or together.");
        }

        if (errors.HasErrors || timeLabel is null || title is null)
        {
            return errors.ToResult();
        }

        var minPos = await db.SharedFamilyWeekEvents.AnyAsync(ct)
            ? await db.SharedFamilyWeekEvents.MinAsync(e => e.Position, ct)
            : 0;
        var evt = new SharedFamilyWeekEvent
        {
            Id = Ids.New("sfw"),
            TimeLabel = timeLabel,
            Title = title,
            Subtitle = subtitle,
            Category = category,
            Detail = detail,
            Position = minPos - 1,
        };
        db.SharedFamilyWeekEvents.Add(evt);
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/family-members/shared-week/{evt.Id}", evt.ToDto());
    }

    private static async Task<IResult> DeleteSharedWeekEvent(
        string eventId,
        TuttiHqDbContext db,
        CancellationToken ct)
    {
        var evt = await db.SharedFamilyWeekEvents.FindAsync([eventId], ct);
        if (evt is null)
        {
            return Problems.NotFound("Shared family week event");
        }

        db.SharedFamilyWeekEvents.Remove(evt);
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }
}
