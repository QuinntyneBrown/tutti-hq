// Traces to: L2-034, L2-039, L2-041
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Tests;

public sealed class TuttiHqFactory : WebApplicationFactory<Program>
{
    private readonly string _tempDir = Path.Combine(Path.GetTempPath(), "tutti-hq-tests-" + Guid.NewGuid().ToString("n"));

    public string DatabasePath => Path.Combine(_tempDir, "test.db");
    public string UploadsPath => Path.Combine(_tempDir, "uploads");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["TuttiHq:DatabasePath"] = DatabasePath,
                ["TuttiHq:UploadsPath"] = UploadsPath,
                ["TuttiHq:StaticRoot"] = ""
            });
        });
    }

    public async Task WithDbAsync(Func<TuttiHqDbContext, Task> action)
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TuttiHqDbContext>();
        await action(db);
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && Directory.Exists(_tempDir))
        {
            try
            {
                Directory.Delete(_tempDir, recursive: true);
            }
            catch
            {
                // Ignore temp cleanup contention on Windows SQLite handles.
            }
        }
    }
}
