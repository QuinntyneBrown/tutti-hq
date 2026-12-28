namespace TuttiHq.Api.Infrastructure;

/// <summary>Resolves storage locations from configuration (TuttiHq:DatabasePath, TuttiHq:UploadsPath, TuttiHq:StaticRoot).</summary>
public sealed class TuttiHqPaths
{
    public TuttiHqPaths(IConfiguration configuration, IHostEnvironment environment)
    {
        var contentRoot = environment.ContentRootPath;
        DatabasePath = Resolve(contentRoot, configuration["TuttiHq:DatabasePath"], "data/tutti-hq.db");
        UploadsPath = Resolve(contentRoot, configuration["TuttiHq:UploadsPath"], "data/uploads");
        var staticRoot = configuration["TuttiHq:StaticRoot"];
        StaticRoot = string.IsNullOrWhiteSpace(staticRoot) ? null : Path.GetFullPath(Path.Combine(contentRoot, staticRoot));
    }

    public string DatabasePath { get; }

    public string UploadsPath { get; }

    public string? StaticRoot { get; }

    private static string Resolve(string contentRoot, string? configured, string fallback)
    {
        var value = string.IsNullOrWhiteSpace(configured) ? fallback : configured;
        return Path.GetFullPath(Path.Combine(contentRoot, value));
    }
}
