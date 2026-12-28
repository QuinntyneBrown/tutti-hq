using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Application;

/// <summary>Writes append-only audit events (L2-039). Callers persist via SaveChangesAsync.</summary>
public sealed class AuditLogService(
    TuttiHqDbContext db,
    IHttpContextAccessor httpContextAccessor,
    TimeProvider timeProvider,
    ILogger<AuditLogService> logger)
{
    public const string OperatorName = "Quinntyne Brown";

    public AuditEvent Append(string actionType, string targetId, string outcome)
    {
        var correlationId = httpContextAccessor.HttpContext?.TraceIdentifier ?? string.Empty;
        var audit = new AuditEvent
        {
            TimestampUtc = Clock.Iso(timeProvider.GetUtcNow().UtcDateTime),
            Operator = OperatorName,
            ActionType = actionType,
            TargetId = targetId.Length > 300 ? targetId[..300] : targetId,
            Outcome = outcome,
            CorrelationId = correlationId,
        };
        db.AuditEvents.Add(audit);
        logger.LogInformation(
            "Audit {ActionType} on {TargetId}: {Outcome} by {Operator}",
            audit.ActionType, audit.TargetId, audit.Outcome, audit.Operator);
        return audit;
    }

    public async Task AppendAndSaveAsync(string actionType, string targetId, string outcome, CancellationToken cancellationToken)
    {
        Append(actionType, targetId, outcome);
        await db.SaveChangesAsync(cancellationToken);
    }
}
