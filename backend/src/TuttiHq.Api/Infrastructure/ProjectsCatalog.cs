using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Infrastructure;

/// <summary>
/// Idempotent schema creation and canonical 8-project seed for open-source GitHub projects
/// tracked under Life Stack (L2-050). Safe to run against pre-existing live SQLite databases.
/// </summary>
public static class ProjectsCatalog
{
    public const string DefaultProjectsRoot = "/Users/quinntynebrown/projects";

    public static string ResolveProjectsRoot()
    {
        var envRoot = Environment.GetEnvironmentVariable("TUTTI_PROJECTS_ROOT");
        return string.IsNullOrWhiteSpace(envRoot) ? DefaultProjectsRoot : envRoot.Trim();
    }

    public static IReadOnlyList<Project> InitialProjects(string? projectsRoot = null)
    {
        var root = string.IsNullOrWhiteSpace(projectsRoot) ? ResolveProjectsRoot() : projectsRoot.Trim();
        return
        [
            new Project
            {
                Id = "tutti",
                Name = "Tutti",
                GitHubUrl = "https://github.com/QuinntyneBrown/tutti",
                LocalPath = Path.Combine(root, "tutti"),
                Category = "Tutti",
                Description = "Core Tutti platform repository and workspace specifications.",
                Position = 0,
            },
            new Project
            {
                Id = "tutti-bot",
                Name = "Tutti Bot",
                GitHubUrl = "https://github.com/QuinntyneBrown/tutti-bot",
                LocalPath = Path.Combine(root, "tutti-bot"),
                Category = "Tutti",
                Description = "Autonomous coordinator and multi-agent bot services.",
                Position = 1,
            },
            new Project
            {
                Id = "tutti-hq",
                Name = "Tutti HQ",
                GitHubUrl = "https://github.com/QuinntyneBrown/tutti-hq",
                LocalPath = Path.Combine(root, "tutti-hq"),
                Category = "Tutti",
                Description = "Personal Life Stack workspace, dashboards, and local operator console.",
                Position = 2,
            },
            new Project
            {
                Id = "tutti-mail",
                Name = "Tutti Mail",
                GitHubUrl = "https://github.com/QuinntyneBrown/tutti-mail",
                LocalPath = Path.Combine(root, "tutti-mail"),
                Category = "Tutti",
                Description = "Local-first email triage and messaging companion for Tutti.",
                Position = 3,
            },
            new Project
            {
                Id = "tutti-mission-control",
                Name = "Tutti Mission Control",
                GitHubUrl = "https://github.com/QuinntyneBrown/tutti-mission-control",
                LocalPath = Path.Combine(root, "tutti-mission-control"),
                Category = "Tutti",
                Description = "Operational command center and telemetry views for Tutti.",
                Position = 4,
            },
            new Project
            {
                Id = "tutti-protocol",
                Name = "Tutti Protocol",
                GitHubUrl = "https://github.com/QuinntyneBrown/tutti-protocol",
                LocalPath = Path.Combine(root, "tutti-protocol"),
                Category = "Tutti",
                Description = "Shared protocol contracts and agent interoperability definitions.",
                Position = 5,
            },
            new Project
            {
                Id = "christian-fitness",
                Name = "Christian Fitness",
                GitHubUrl = "https://github.com/QuinntyneBrown/christian-fitness",
                LocalPath = Path.Combine(root, "christian-fitness"),
                Category = "Community",
                Description = "Faith-centered fitness community application and training resources.",
                Position = 6,
            },
            new Project
            {
                Id = "quinntyne-brown-studio",
                Name = "Quinntyne Brown Studio",
                GitHubUrl = "https://github.com/QuinntyneBrown/quinntyne-brown-studio",
                LocalPath = Path.Combine(root, "quinntyne-brown-studio"),
                Category = "Studio",
                Description = "Photography portfolio, studio bookings, and creative showcase.",
                Position = 7,
            },
        ];
    }

    public static async Task EnsureSchemaAndSeedAsync(TuttiHqDbContext db, CancellationToken ct = default)
    {
        await db.Database.ExecuteSqlRawAsync("""
            CREATE TABLE IF NOT EXISTS "Projects" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_Projects" PRIMARY KEY,
                "Name" TEXT NOT NULL,
                "GitHubUrl" TEXT NOT NULL,
                "LocalPath" TEXT NOT NULL,
                "Category" TEXT NOT NULL,
                "Description" TEXT NOT NULL,
                "Position" INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_Projects_Position" ON "Projects" ("Position");
            """, ct);

        var changed = false;

        if (!await db.LifeAreas.AnyAsync(a => a.Id == "projects", ct))
        {
            var existing = await db.LifeAreas.OrderBy(a => a.Position).ToListAsync(ct);
            // Insert right after wife-and-kids (position 1) and keep positions contiguous.
            var insertPos = 1;
            foreach (var area in existing.Where(a => a.Position >= insertPos))
            {
                area.Position += 1;
            }

            db.LifeAreas.Add(new LifeArea
            {
                Id = "projects",
                Name = "Projects",
                Tagline = "Open-source GitHub repositories & issues",
                Category = "Open Source",
                AgentId = "atlas",
                HighlightLabel = "Active repositories",
                HighlightValue = "8 projects",
                NextMilestone = "Browse aggregate & per-project issues",
                QuickPrompts =
                [
                    "Summarize open slices across the Tutti repositories",
                    "Highlight blocked issues waiting on earlier dependencies",
                ],
                Position = insertPos,
            });
            changed = true;
        }

        if (!await db.Projects.AnyAsync(ct))
        {
            db.Projects.AddRange(InitialProjects());
            changed = true;
        }

        if (changed)
        {
            await db.SaveChangesAsync(ct);
        }
    }
}
