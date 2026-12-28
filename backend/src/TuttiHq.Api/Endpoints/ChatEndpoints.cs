using System.Text;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

/// <summary>Chat conversations, uploads and working-folder validation (L2-022..L2-024, L2-033, L2-040).</summary>
public static class ChatEndpoints
{
    public static void MapChatEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/conversations", (CreateConversationRequest? body, ConversationService service, CancellationToken ct) =>
            service.CreateAsync(body, ct));
        app.MapPost("/api/conversations/{id}/messages", (string id, AppendMessageRequest? body, ConversationService service, CancellationToken ct) =>
            service.AppendAsync(id, body, ct));
        app.MapPost("/api/conversations/{id}/messages/{messageId}/retry", (string id, string messageId, ConversationService service, CancellationToken ct) =>
            service.RetryAsync(id, messageId, ct));
        app.MapPost("/api/uploads", (HttpRequest request, UploadService service, CancellationToken ct) =>
            service.UploadAsync(request, ct));
        app.MapPost("/api/folders/validate", ValidateFolder);
    }

    private static async Task<IResult> ValidateFolder(
        PathRequest? body, TuttiHqDbContext db, TrustedFolderGuard guard, AuditLogService audit, ILoggerFactory loggers, CancellationToken ct)
    {
        var trusted = await WorkspaceEndpoints.TrustedFolderPaths(db, ct);
        var decision = guard.Validate(body?.Path, trusted);
        switch (decision.Kind)
        {
            case FolderDecisionKind.Invalid:
                return ValidationErrors.Single("path", decision.Message ?? "Folder path is invalid.");
            case FolderDecisionKind.Forbidden:
                var raw = body?.Path?.Trim() ?? string.Empty;
                await audit.AppendAndSaveAsync("folder.rejected", raw, "denied", ct);
                loggers.CreateLogger("TuttiHq.Security").LogWarning("Rejected working folder {Folder}: {Reason}", raw, decision.Message);
                return Problems.UntrustedFolder(decision.Message ?? "Folder is not trusted.");
            default:
                return Results.Ok(new FolderPathResponse(decision.CanonicalPath!));
        }
    }
}

/// <summary>Specialist agent roster (L2-025, L2-026).</summary>
public static class AgentEndpoints
{
    private static readonly string[] TintPalette =
        ["#24344D", "#7A3E2D", "#3D5A6C", "#1E7A56", "#4B3E66", "#5A4336", "#255243", "#B84A39"];

    public static void MapAgentEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/agents", Create);
        app.MapDelete("/api/agents/{id}", Delete);
    }

    public static string DeriveInitials(string name)
    {
        var words = name.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        var initials = words.Length >= 2
            ? $"{words[0][0]}{words[1][0]}"
            : words[0].Length >= 2 ? words[0][..2] : words[0];
        return initials.ToUpperInvariant();
    }

    public static string DeriveTint(string name) =>
        TintPalette[SimulatedAgentEngine.StableHash(name.ToLowerInvariant()) % (uint)TintPalette.Length];

    private static async Task<IResult> Create(CreateAgentRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var name = errors.Text("name", body?.Name, 1, 40, "Agent name");
        var specialty = errors.Text("specialty", body?.Specialty, 1, 60, "Specialty");
        var domain = errors.Text("domain", body?.Domain, 1, 60, "Domain");
        if (errors.HasErrors || name is null || specialty is null || domain is null)
        {
            return errors.ToResult();
        }

        var id = await UniqueIdAsync(db, Slugify(name), ct);
        var position = await db.Agents.AnyAsync(ct) ? await db.Agents.MaxAsync(a => a.Position, ct) + 1 : 0;
        var agent = new Agent
        {
            Id = id,
            Name = name,
            Specialty = specialty,
            Domain = domain,
            Status = "ready",
            Bio = $"Custom specialist focused on {specialty} for {domain}.",
            Activity = "Ready for a first assignment.",
            Capabilities = [specialty],
            Initials = DeriveInitials(name),
            Tint = DeriveTint(name),
            Custom = true,
            Position = position,
        };
        db.Agents.Add(agent);
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/agents/{agent.Id}", agent.ToDto());
    }

    private static async Task<IResult> Delete(string id, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var agent = await db.Agents.SingleOrDefaultAsync(a => a.Id == id, ct);
        if (agent is null)
        {
            return Problems.NotFound("Agent");
        }

        if (!agent.Custom)
        {
            return Problems.Conflict("Seeded specialist agents cannot be deleted.");
        }

        db.Agents.Remove(agent);
        audit.Append("agent.delete", agent.Id, "success");
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static string Slugify(string name)
    {
        var builder = new StringBuilder();
        foreach (var c in name.ToLowerInvariant())
        {
            if (char.IsAsciiLetterOrDigit(c))
            {
                builder.Append(c);
            }
            else if (builder.Length > 0 && builder[^1] != '-')
            {
                builder.Append('-');
            }
        }

        var slug = builder.ToString().Trim('-');
        return slug.Length == 0 ? "agent" : slug;
    }

    private static async Task<string> UniqueIdAsync(TuttiHqDbContext db, string slug, CancellationToken ct)
    {
        var candidate = slug;
        for (var i = 2; await db.Agents.AnyAsync(a => a.Id == candidate, ct); i++)
        {
            candidate = $"{slug}-{i}";
        }

        return candidate;
    }
}

/// <summary>Appearance and Trusted filesystem folders (L2-002, L2-029, L2-039).</summary>
public static class SettingsEndpoints
{
    public static void MapSettingsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPut("/api/settings/theme", SetTheme);
        app.MapPost("/api/settings/trusted-folders", AddTrustedFolder);
        app.MapDelete("/api/settings/trusted-folders", RemoveTrustedFolder);
    }

    private static async Task<IResult> SetTheme(ThemeRequest? body, TuttiHqDbContext db, CancellationToken ct)
    {
        var theme = body?.Theme?.Trim();
        if (theme is not ("light" or "dark"))
        {
            return ValidationErrors.Single("theme", "Theme must be 'light' or 'dark'.");
        }

        var settings = await db.Settings.SingleAsync(ct);
        settings.Theme = theme;
        await db.SaveChangesAsync(ct);
        return Results.Ok(new ThemeResponse(theme));
    }

    private static async Task<IResult> AddTrustedFolder(PathRequest? body, TuttiHqDbContext db, TrustedFolderGuard guard, AuditLogService audit, CancellationToken ct)
    {
        var existing = await WorkspaceEndpoints.TrustedFolderPaths(db, ct);
        var decision = guard.ValidateNewTrustedFolder(body?.Path, existing);
        if (decision.Kind != FolderDecisionKind.Allowed)
        {
            await audit.AppendAndSaveAsync("trusted-folder.add", body?.Path?.Trim() ?? string.Empty, "rejected", ct);
            return ValidationErrors.Single("path", decision.Message ?? "Folder path is invalid.");
        }

        var position = await db.TrustedFolders.AnyAsync(ct) ? await db.TrustedFolders.MaxAsync(f => f.Position, ct) + 1 : 0;
        db.TrustedFolders.Add(new TrustedFolder { Path = decision.CanonicalPath!, Position = position });
        audit.Append("trusted-folder.add", decision.CanonicalPath!, "success");
        await db.SaveChangesAsync(ct);
        return Results.Json(new TrustedFoldersResponse(await WorkspaceEndpoints.TrustedFolderPaths(db, ct)), statusCode: StatusCodes.Status201Created);
    }

    private static async Task<IResult> RemoveTrustedFolder(string? path, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(path))
        {
            return ValidationErrors.Single("path", "Folder path is required.");
        }

        var requested = PathNormalizer.Parse(path).Path;
        var folders = await db.TrustedFolders.ToListAsync(ct);
        var match = folders.FirstOrDefault(f =>
            string.Equals(f.Path, path.Trim(), StringComparison.OrdinalIgnoreCase)
            || (requested is not null && PathNormalizer.Parse(f.Path).Path is { } p && p.IsSameAs(requested)));
        if (match is null)
        {
            return Problems.NotFound("Trusted folder");
        }

        db.TrustedFolders.Remove(match);
        audit.Append("trusted-folder.remove", match.Path, "success");
        await db.SaveChangesAsync(ct);
        return Results.Ok(new TrustedFoldersResponse(await WorkspaceEndpoints.TrustedFolderPaths(db, ct)));
    }
}
