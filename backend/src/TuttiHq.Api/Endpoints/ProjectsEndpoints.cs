using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

public static partial class ProjectsEndpoints
{
    public const int DefaultPageSize = 50;
    public const int MaxPageSize = 200;

    [GeneratedRegex(@"[^a-z0-9]+")]
    private static partial Regex NonSlugRegex();

    public static void MapProjectsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/projects", ListProjects);
        app.MapPost("/api/projects", CreateProject);
        app.MapGet("/api/projects/issues", GetAggregateIssues);
        app.MapGet("/api/projects/{id}/issues", GetProjectIssues);
        app.MapGet("/api/projects/{id}/doc", GetProjectDoc);
        app.MapPatch("/api/projects/{id}", UpdateProject);
        app.MapDelete("/api/projects/{id}", DeleteProject);
    }

    private static async Task<IResult> ListProjects(
        TuttiHqDbContext db,
        ProjectIssueReader reader,
        CancellationToken ct)
    {
        var projects = await db.Projects.AsNoTracking()
            .OrderBy(p => p.Position)
            .ThenBy(p => p.Name)
            .ToListAsync(ct);

        var dtos = new List<ProjectDto>(projects.Count);
        foreach (var project in projects)
        {
            dtos.Add(await reader.SummarizeProjectAsync(project, ct));
        }

        return Results.Ok(dtos);
    }

    private static async Task<IResult> CreateProject(
        CreateProjectRequest req,
        TuttiHqDbContext db,
        ProjectIssueReader reader,
        AuditLogService audit,
        CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var name = errors.Text("name", req.Name, 1, 120, "Name");
        var gitHubUrl = ValidateGitHubUrl(errors, req.GitHubUrl);
        var localPath = errors.Text("localPath", req.LocalPath ?? string.Empty, 0, 500, "Local path") ?? string.Empty;
        var category = errors.Text("category", string.IsNullOrWhiteSpace(req.Category) ? "Open Source" : req.Category, 1, 60, "Category") ?? "Open Source";
        var description = errors.Text("description", req.Description ?? string.Empty, 0, 400, "Description") ?? string.Empty;

        var id = string.IsNullOrWhiteSpace(req.Id)
            ? Slugify(name ?? string.Empty)
            : Slugify(req.Id);
        if (string.IsNullOrWhiteSpace(id))
        {
            errors.Add("id", "Project id could not be derived.");
        }

        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        if (await db.Projects.AnyAsync(p => p.Id == id, ct))
        {
            return Problems.Conflict($"A project with id '{id}' already exists.");
        }

        var nextPos = (await db.Projects.MaxAsync(p => (int?)p.Position, ct) ?? -1) + 1;
        var project = new Project
        {
            Id = id,
            Name = name!,
            GitHubUrl = gitHubUrl!,
            LocalPath = localPath,
            Category = category,
            Description = description,
            Position = nextPos,
        };

        db.Projects.Add(project);
        audit.Append("project.create", project.Id, "success");
        await db.SaveChangesAsync(ct);

        var dto = await reader.SummarizeProjectAsync(project, ct);
        return Results.Created($"/api/projects/{project.Id}", dto);
    }

    private static async Task<IResult> UpdateProject(
        string id,
        UpdateProjectRequest req,
        TuttiHqDbContext db,
        ProjectIssueReader reader,
        AuditLogService audit,
        CancellationToken ct)
    {
        var project = await db.Projects.FindAsync([id], ct);
        if (project is null)
        {
            return Problems.NotFound("Project");
        }

        var errors = new ValidationErrors();
        if (req.Name is not null)
        {
            var name = errors.Text("name", req.Name, 1, 120, "Name");
            if (name is not null)
            {
                project.Name = name;
            }
        }

        if (req.GitHubUrl is not null)
        {
            var url = ValidateGitHubUrl(errors, req.GitHubUrl);
            if (url is not null)
            {
                project.GitHubUrl = url;
            }
        }

        if (req.LocalPath is not null)
        {
            var localPath = errors.Text("localPath", req.LocalPath, 0, 500, "Local path");
            if (localPath is not null)
            {
                project.LocalPath = localPath;
            }
        }

        if (req.Category is not null)
        {
            var category = errors.Text("category", req.Category, 1, 60, "Category");
            if (category is not null)
            {
                project.Category = category;
            }
        }

        if (req.Description is not null)
        {
            var description = errors.Text("description", req.Description, 0, 400, "Description");
            if (description is not null)
            {
                project.Description = description;
            }
        }

        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        audit.Append("project.update", project.Id, "success");
        await db.SaveChangesAsync(ct);

        var dto = await reader.SummarizeProjectAsync(project, ct);
        return Results.Ok(dto);
    }

    private static async Task<IResult> DeleteProject(
        string id,
        TuttiHqDbContext db,
        AuditLogService audit,
        CancellationToken ct)
    {
        var project = await db.Projects.FindAsync([id], ct);
        if (project is null)
        {
            return Problems.NotFound("Project");
        }

        db.Projects.Remove(project);
        audit.Append("project.delete", project.Id, "success");
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> GetAggregateIssues(
        string? project,
        string? status,
        string? type,
        string? q,
        int? skip,
        int? take,
        TuttiHqDbContext db,
        ProjectIssueReader reader,
        CancellationToken ct)
    {
        var errors = new ValidationErrors();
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

        var query = errors.Text("q", q, 0, 200, "Search query");
        if (errors.HasErrors)
        {
            return errors.ToResult();
        }

        var projects = await db.Projects.AsNoTracking()
            .OrderBy(p => p.Position)
            .ThenBy(p => p.Name)
            .ToListAsync(ct);

        var result = await reader.ReadAggregateIssuesAsync(projects, project, status, type, query, s, t, ct);
        return Results.Ok(result);
    }

    private static async Task<IResult> GetProjectIssues(
        string id,
        TuttiHqDbContext db,
        ProjectIssueReader reader,
        CancellationToken ct)
    {
        var project = await db.Projects.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
        if (project is null)
        {
            return Problems.NotFound("Project");
        }

        var result = await reader.ReadProjectIssuesAsync(project, ct);
        return Results.Ok(result);
    }

    private static async Task<IResult> GetProjectDoc(
        string id,
        string? path,
        TuttiHqDbContext db,
        ProjectIssueReader reader,
        CancellationToken ct)
    {
        var project = await db.Projects.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
        if (project is null)
        {
            return Problems.NotFound("Project");
        }

        try
        {
            var doc = await reader.ReadDocAsync(project, path, ct);
            return doc is null ? Problems.NotFound("Document") : Results.Ok(doc);
        }
        catch (ArgumentException ex)
        {
            return ValidationErrors.Single("path", ex.Message);
        }
    }

    private static string? ValidateGitHubUrl(ValidationErrors errors, string? raw)
    {
        var value = errors.Text("gitHubUrl", raw, 1, 300, "GitHub URL");
        if (value is null)
        {
            return null;
        }

        if (!Uri.TryCreate(value, UriKind.Absolute, out var uri)
            || !string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase)
            || string.IsNullOrWhiteSpace(uri.Host))
        {
            errors.Add("gitHubUrl", "GitHub URL must be a valid https:// URL.");
            return null;
        }

        return value;
    }

    private static string Slugify(string value)
    {
        var slug = NonSlugRegex().Replace(value.Trim().ToLowerInvariant(), "-").Trim('-');
        return slug.Length > 64 ? slug[..64].Trim('-') : slug;
    }
}
