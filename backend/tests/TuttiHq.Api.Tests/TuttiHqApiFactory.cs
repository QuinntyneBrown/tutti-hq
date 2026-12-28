using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Tests;

/// <summary>Spins up TuttiHq.Api against a fresh isolated temp SQLite database and uploads folder.</summary>
public sealed class TuttiHqApiFactory : WebApplicationFactory<Program>
{
    private readonly string _tempRoot = Path.Combine(Path.GetTempPath(), "tutti-hq-tests", Guid.NewGuid().ToString("n"));
    private readonly string _environmentName;

    public TuttiHqApiFactory(string environmentName = "Development")
    {
        _environmentName = environmentName;
    }

    public string DatabasePath => Path.Combine(_tempRoot, "tutti-hq.db");
    public string UploadsPath => Path.Combine(_tempRoot, "uploads");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment(_environmentName);
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["TuttiHq:DatabasePath"] = DatabasePath,
                ["TuttiHq:UploadsPath"] = UploadsPath,
                ["TuttiHq:StaticRoot"] = string.Empty,
            });
        });
    }

    public T GetRequiredService<T>() where T : notnull
    {
        using var scope = Services.CreateScope();
        return scope.ServiceProvider.GetRequiredService<T>();
    }

    public async Task WithDbAsync(Func<TuttiHqDbContext, Task> action)
    {
        await using var scope = Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        await action(db);
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            try
            {
                if (Directory.Exists(_tempRoot))
                {
                    Directory.Delete(_tempRoot, recursive: true);
                }
            }
            catch
            {
                // Best-effort cleanup of SQLite temp directory on Windows.
            }
        }
    }
}
