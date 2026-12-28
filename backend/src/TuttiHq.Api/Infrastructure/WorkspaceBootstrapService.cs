using Microsoft.EntityFrameworkCore;

namespace TuttiHq.Api.Infrastructure;

/// <summary>Creates the SQLite store and seeds the canonical Magic Patterns dataset before the server accepts requests.</summary>
public sealed class WorkspaceBootstrapService(
    IServiceScopeFactory scopeFactory,
    TuttiHqPaths paths,
    TimeProvider timeProvider,
    ILogger<WorkspaceBootstrapService> logger) : IHostedLifecycleService
{
    public async Task StartingAsync(CancellationToken cancellationToken)
    {
        var dbDirectory = Path.GetDirectoryName(paths.DatabasePath);
        if (!string.IsNullOrEmpty(dbDirectory))
        {
            Directory.CreateDirectory(dbDirectory);
        }

        Directory.CreateDirectory(paths.UploadsPath);

        await using var scope = scopeFactory.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        await db.Database.EnsureCreatedAsync(cancellationToken);
        var seeded = await MagicPatternsDataSeeder.SeedAsync(db, timeProvider.GetUtcNow().UtcDateTime, cancellationToken);
        await VanessaCatalog.EnsureSchemaAndSeedAsync(db, cancellationToken);
        await LifeStackV2Catalog.EnsureSchemaAndSeedAsync(db, cancellationToken);
        await ProjectsCatalog.EnsureSchemaAndSeedAsync(db, cancellationToken);
        await MediaV2Catalog.EnsureDocumentsSchemaAsync(db, cancellationToken);
        await MediaV2Catalog.EnsureVideosSchemaAsync(db, cancellationToken);
        logger.LogInformation("Workspace store ready (seeded: {Seeded})", seeded);
    }

    public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StartedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppingAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppedAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
