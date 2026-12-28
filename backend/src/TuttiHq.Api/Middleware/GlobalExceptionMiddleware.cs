using System.Text.Json;

namespace TuttiHq.Api.Middleware;

/// <summary>Converts unhandled exceptions into sanitized RFC 7807 ProblemDetails without stack traces or internal paths (L2-034).</summary>
public sealed class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex) when (!context.Response.HasStarted)
        {
            var correlationId = context.TraceIdentifier;
            logger.LogError(ex, "Unhandled exception for {Method} {Path} (correlationId: {CorrelationId})",
                context.Request.Method, context.Request.Path, correlationId);

            context.Response.Clear();
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            context.Response.ContentType = "application/problem+json";

            var problem = new Dictionary<string, object?>
            {
                ["type"] = "https://tools.ietf.org/html/rfc9110#section-15.6.1",
                ["title"] = "An unexpected error occurred.",
                ["status"] = StatusCodes.Status500InternalServerError,
                ["correlationId"] = correlationId
            };

            await context.Response.WriteAsync(JsonSerializer.Serialize(problem, JsonOptions));
        }
    }
}
