using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using TuttiHq.Api.Application;
using TuttiHq.Api.Endpoints;
using TuttiHq.Api.Infrastructure;
using TuttiHq.Api.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.ClearProviders();
builder.Logging.AddJsonConsole(options =>
{
    options.IncludeScopes = true;
    options.TimestampFormat = "yyyy-MM-ddTHH:mm:ss.fffZ";
    options.UseUtcTimestamp = true;
});

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    options.SerializerOptions.PropertyNameCaseInsensitive = true;
});

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton<TuttiHqPaths>();
builder.Services.AddDbContext<TuttiHqDbContext>((sp, options) =>
{
    var paths = sp.GetRequiredService<TuttiHqPaths>();
    options.UseSqlite($"Data Source={paths.DatabasePath}");
});
builder.Services.AddHostedService<WorkspaceBootstrapService>();

builder.Services.AddSingleton<TrustedFolderGuard>();
builder.Services.AddSingleton<SimulatedAgentEngine>();
builder.Services.AddSingleton<ProjectIssueReader>();
builder.Services.AddScoped<AuditLogService>();
builder.Services.AddScoped<ConversationService>();
builder.Services.AddScoped<UploadService>();

builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);
    options.IncludeSubDomains = true;
    options.ExcludedHosts.Clear();
});

if (builder.Environment.IsDevelopment())
{
    builder.Services.AddCors(options =>
    {
        options.AddDefaultPolicy(policy =>
            policy.WithOrigins("http://localhost:4200")
                .AllowAnyHeader()
                .AllowAnyMethod());
    });
}

var app = builder.Build();

app.UseMiddleware<CorrelationIdMiddleware>();
app.UseMiddleware<GlobalExceptionMiddleware>();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Content-Security-Policy"] =
        "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'";
    await next();
});

if (app.Environment.IsDevelopment())
{
    app.UseCors();
}

var tuttiPaths = app.Services.GetRequiredService<TuttiHqPaths>();
PhysicalFileProvider? staticProvider = null;
if (!string.IsNullOrEmpty(tuttiPaths.StaticRoot) && Directory.Exists(tuttiPaths.StaticRoot))
{
    staticProvider = new PhysicalFileProvider(tuttiPaths.StaticRoot);
    app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = staticProvider });
    app.UseStaticFiles(new StaticFileOptions { FileProvider = staticProvider });
}

app.MapWorkspaceEndpoints();
app.MapDashboardEndpoints();
app.MapOperationsEndpoints();
app.MapLifeStackEndpoints();
app.MapLifeStackV2Endpoints();
app.MapProjectsEndpoints();
app.MapVanessaEndpoints();
app.MapChatEndpoints();
app.MapAgentEndpoints();
app.MapSettingsEndpoints();

if (staticProvider is not null)
{
    app.MapFallback(async context =>
    {
        if (context.Request.Path.StartsWithSegments("/api") || context.Request.Path.StartsWithSegments("/healthz"))
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }

        var indexPath = Path.Combine(tuttiPaths.StaticRoot!, "index.html");
        if (!File.Exists(indexPath))
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }

        context.Response.Headers.CacheControl = "no-cache, no-store, must-revalidate";
        context.Response.ContentType = "text/html; charset=utf-8";
        await context.Response.SendFileAsync(indexPath);
    });
}

app.Run();

public partial class Program;
