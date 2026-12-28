using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

/// <summary>Named dashboards (L2-008..L2-010) and grid authoring (L2-012..L2-014).</summary>
public static class DashboardEndpoints
{
    public const int MinColSpan = 3;
    public const int MaxColSpan = 12;

    public static readonly IReadOnlyDictionary<string, (string Title, int ColSpan)> CardTemplates =
        new Dictionary<string, (string Title, int ColSpan)>(StringComparer.Ordinal)
        {
            ["quick-chat"] = ("Ask Tutti Bot", 12),
            ["meetings"] = ("Meetings", 6),
            ["approvals"] = ("Approvals", 6),
            ["scheduled"] = ("Scheduled work", 6),
            ["life-pulse"] = ("Life Stack", 6),
            ["agents"] = ("Agents", 6),
            ["metrics"] = ("Telemetry", 12),
            ["note"] = ("Note", 4),
        };

    public static void MapDashboardEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/dashboards");
        group.MapPost("", Create);
        group.MapPatch("/{id}", Rename);
        group.MapDelete("/{id}", Delete);
        group.MapPut("/{id}/default", SetDefault);
        group.MapPost("/{id}/cards", AddCard);
        group.MapPatch("/{id}/cards/{cardId}", PatchCard);
        group.MapDelete("/{id}/cards/{cardId}", DeleteCard);
        group.MapPut("/{id}/layout", SaveLayout);
    }

    public static int ClampColSpan(int value) => Math.Clamp(value, MinColSpan, MaxColSpan);

    private static async Task<IResult> Create(NameRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var name = errors.Text("name", body?.Name, 1, 60, "Dashboard name");
        if (errors.HasErrors || name is null)
        {
            return errors.ToResult();
        }

        var position = await db.Dashboards.AnyAsync(ct) ? await db.Dashboards.MaxAsync(d => d.Position, ct) + 1 : 0;
        var dashboard = new Dashboard
        {
            Id = Ids.New("dash"),
            Name = name,
            Position = position,
            Cards =
            [
                new DashboardCard { Id = Ids.New("card"), Kind = "quick-chat", Title = "Ask Tutti Bot", ColSpan = 12, Position = 0 },
                new DashboardCard { Id = Ids.New("card"), Kind = "note", Title = name, ColSpan = 6, NoteBody = string.Empty, Position = 1 },
                new DashboardCard { Id = Ids.New("card"), Kind = "agents", Title = "Agents", ColSpan = 6, Position = 2 },
            ],
        };
        db.Dashboards.Add(dashboard);
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/dashboards/{dashboard.Id}", dashboard.ToDto());
    }

    private static async Task<IResult> Rename(string id, NameRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var dashboard = await db.Dashboards.Include(d => d.Cards).SingleOrDefaultAsync(d => d.Id == id, ct);
        if (dashboard is null)
        {
            return Problems.NotFound("Dashboard");
        }

        var errors = new ValidationErrors();
        var name = errors.Text("name", body?.Name, 1, 60, "Dashboard name");
        if (errors.HasErrors || name is null)
        {
            return errors.ToResult();
        }

        dashboard.Name = name;
        await db.SaveChangesAsync(ct);
        return Results.Ok(dashboard.ToDto());
    }

    private static async Task<IResult> Delete(string id, TuttiHqDbContext db, CancellationToken ct)
    {
        var dashboard = await db.Dashboards.SingleOrDefaultAsync(d => d.Id == id, ct);
        if (dashboard is null)
        {
            return Problems.NotFound("Dashboard");
        }

        if (await db.Dashboards.CountAsync(ct) <= 1)
        {
            return Problems.Conflict("The workspace must keep at least one dashboard.");
        }

        var settings = await db.Settings.SingleAsync(ct);
        db.Dashboards.Remove(dashboard);
        await db.SaveChangesAsync(ct);

        var remaining = await db.Dashboards.Include(d => d.Cards).OrderBy(d => d.Position).ToListAsync(ct);
        if (settings.DefaultDashboardId == id || remaining.All(d => d.Id != settings.DefaultDashboardId))
        {
            settings.DefaultDashboardId = remaining[0].Id;
            await db.SaveChangesAsync(ct);
        }

        return Results.Ok(new DeleteDashboardResponse(settings.DefaultDashboardId, remaining.Select(d => d.ToDto()).ToList()));
    }

    private static async Task<IResult> SetDefault(string id, TuttiHqDbContext db, CancellationToken ct)
    {
        if (!await db.Dashboards.AnyAsync(d => d.Id == id, ct))
        {
            return Problems.NotFound("Dashboard");
        }

        var settings = await db.Settings.SingleAsync(ct);
        settings.DefaultDashboardId = id;
        await db.SaveChangesAsync(ct);
        return Results.Ok(new DefaultDashboardResponse(id));
    }

    private static async Task<IResult> AddCard(string id, AddCardRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var dashboard = await db.Dashboards.Include(d => d.Cards).SingleOrDefaultAsync(d => d.Id == id, ct);
        if (dashboard is null)
        {
            return Problems.NotFound("Dashboard");
        }

        var kind = body?.Kind?.Trim() ?? string.Empty;
        if (!CardTemplates.TryGetValue(kind, out var template))
        {
            return ValidationErrors.Single("kind", $"Card kind must be one of: {string.Join(", ", CardTemplates.Keys)}.");
        }

        var card = new DashboardCard
        {
            Id = Ids.New("card"),
            DashboardId = dashboard.Id,
            Kind = kind,
            Title = template.Title,
            ColSpan = template.ColSpan,
            NoteBody = kind == "note" ? string.Empty : null,
            Position = dashboard.Cards.Count == 0 ? 0 : dashboard.Cards.Max(c => c.Position) + 1,
        };
        dashboard.Cards.Add(card);
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/dashboards/{dashboard.Id}/cards/{card.Id}", card.ToDto());
    }

    private static async Task<IResult> PatchCard(string id, string cardId, PatchCardRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var card = await db.Cards.SingleOrDefaultAsync(c => c.Id == cardId && c.DashboardId == id, ct);
        if (card is null)
        {
            return Problems.NotFound("Card");
        }

        var errors = new ValidationErrors();
        string? title = null;
        string? noteBody = null;
        if (body?.Title is not null)
        {
            title = errors.Text("title", body.Title, 1, 80, "Card title");
        }

        if (body?.NoteBody is not null)
        {
            noteBody = errors.Text("noteBody", body.NoteBody, 0, 4000, "Note body");
        }

        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        if (title is not null)
        {
            card.Title = title;
        }

        if (noteBody is not null)
        {
            card.NoteBody = noteBody;
        }

        if (body?.ColSpan is { } colSpan)
        {
            card.ColSpan = ClampColSpan(colSpan);
        }

        await db.SaveChangesAsync(ct);
        return Results.Ok(card.ToDto());
    }

    private static async Task<IResult> DeleteCard(string id, string cardId, TuttiHqDbContext db, CancellationToken ct)
    {
        var card = await db.Cards.SingleOrDefaultAsync(c => c.Id == cardId && c.DashboardId == id, ct);
        if (card is null)
        {
            return Problems.NotFound("Card");
        }

        db.Cards.Remove(card);
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> SaveLayout(string id, LayoutRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var dashboard = await db.Dashboards.Include(d => d.Cards).SingleOrDefaultAsync(d => d.Id == id, ct);
        if (dashboard is null)
        {
            return Problems.NotFound("Dashboard");
        }

        if (body?.Cards is null)
        {
            return ValidationErrors.Single("cards", "cards is required.");
        }

        var requested = body.Cards.Select(c => c?.Id).ToList();
        var existing = dashboard.Cards.Select(c => c.Id).ToHashSet(StringComparer.Ordinal);
        var valid = requested.Count == existing.Count
            && requested.All(r => r is not null && existing.Contains(r))
            && requested.Distinct(StringComparer.Ordinal).Count() == requested.Count;
        if (!valid)
        {
            return ValidationErrors.Single("cards", "Layout must list each of the dashboard's cards exactly once.");
        }

        var byId = dashboard.Cards.ToDictionary(c => c.Id, StringComparer.Ordinal);
        for (var i = 0; i < body.Cards.Count; i++)
        {
            var item = body.Cards[i]!;
            var card = byId[item.Id!];
            card.Position = i;
            if (item.ColSpan is { } colSpan)
            {
                card.ColSpan = ClampColSpan(colSpan);
            }
        }

        await db.SaveChangesAsync(ct);
        return Results.Ok(dashboard.ToDto());
    }
}
