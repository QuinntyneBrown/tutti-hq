namespace TuttiHq.Api.Domain;

public sealed class WorkspaceSettings
{
    public int Id { get; set; } = 1;
    public string Theme { get; set; } = "light";
    public string DefaultDashboardId { get; set; } = "";
}

public sealed class TrustedFolder
{
    public int Id { get; set; }
    public string Path { get; set; } = "";
    public int Position { get; set; }
}

public sealed class Dashboard
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public int Position { get; set; }
    public List<DashboardCard> Cards { get; set; } = [];
}

public sealed class DashboardCard
{
    public string Id { get; set; } = "";
    public string DashboardId { get; set; } = "";
    public string Kind { get; set; } = "";
    public string Title { get; set; } = "";
    public int ColSpan { get; set; }
    public string? NoteBody { get; set; }
    public int Position { get; set; }
}

public sealed class Meeting
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Time { get; set; } = "";
    public List<string> Participants { get; set; } = [];
    public string LeadAgentId { get; set; } = "";
    public bool Live { get; set; }
    public string? JoinPrompt { get; set; }
    public DateTime? BriefedAtUtc { get; set; }
    public int Position { get; set; }
}

public sealed class Approval
{
    public string Id { get; set; } = "";
    public string AgentName { get; set; } = "";
    public string Meta { get; set; } = "";
    public string Title { get; set; } = "";
    public string Detail { get; set; } = "";
    public int Position { get; set; }
    public string? Decision { get; set; }
    public DateTime? DecidedAtUtc { get; set; }
}

public sealed class ScheduledJob
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string AgentName { get; set; } = "";
    public string Cadence { get; set; } = "";
    public bool Paused { get; set; }
    public bool Running { get; set; }
    public DateTime? LastRunAtUtc { get; set; }
    public int Position { get; set; }
}

public sealed class TelemetryMetric
{
    public int Id { get; set; }
    public string Label { get; set; } = "";
    public string Value { get; set; } = "";
    public int Position { get; set; }
}

public sealed class LifeArea
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Tagline { get; set; } = "";
    public string Category { get; set; } = "";
    public string AgentId { get; set; } = "";
    public string HighlightLabel { get; set; } = "";
    public string HighlightValue { get; set; } = "";
    public string NextMilestone { get; set; } = "";
    public List<string> QuickPrompts { get; set; } = [];
    public int Position { get; set; }
}

public sealed class FamilyMember
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string RoleLabel { get; set; } = "";
    public string ShortMeta { get; set; } = "";
    public int? Age { get; set; }
    public string Initials { get; set; } = "";
    public string Tint { get; set; } = "";
    public string AgentId { get; set; } = "";
    public string HighlightLabel { get; set; } = "";
    public string HighlightValue { get; set; } = "";
    public string NextMilestone { get; set; } = "";
    public List<string> QuickPrompts { get; set; } = [];
    public int Position { get; set; }
}

public static class TaskOwnerKinds
{
    public const string LifeArea = "life-area";
    public const string FamilyMember = "family-member";
}

public sealed class WorkspaceTask
{
    public string Id { get; set; } = "";
    public string OwnerKind { get; set; } = "";
    public string OwnerId { get; set; } = "";
    public string Text { get; set; } = "";
    public bool Done { get; set; }
    public string? Due { get; set; }
    public int SortOrder { get; set; }
}

public sealed class Agent
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Specialty { get; set; } = "";
    public string Domain { get; set; } = "";
    public string Status { get; set; } = "ready";
    public string Bio { get; set; } = "";
    public string Activity { get; set; } = "";
    public List<string> Capabilities { get; set; } = [];
    public string Initials { get; set; } = "";
    public string Tint { get; set; } = "";
    public bool Custom { get; set; }
    public int Position { get; set; }
}

public sealed class Conversation
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string AgentId { get; set; } = "";
    public string Time { get; set; } = "";
    public string? Folder { get; set; }
    public string? LifeArea { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
    public List<ChatMessage> Messages { get; set; } = [];
}

public sealed class ChatMessage
{
    public string Id { get; set; } = "";
    public string ConversationId { get; set; } = "";
    public int Sequence { get; set; }
    public string Sender { get; set; } = "user";
    public string? AgentId { get; set; }
    public string Text { get; set; } = "";
    public string Time { get; set; } = "";
    public string? Folder { get; set; }

    /// <summary>JSON array of <see cref="StoredFileRef"/>.</summary>
    public string FilesJson { get; set; } = "[]";
}

public sealed record StoredFileRef(string Id, string Name, long Size, string SizeLabel, string Kind);

public sealed class UploadedFile
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public long Size { get; set; }
    public string SizeLabel { get; set; } = "";
    public string Kind { get; set; } = "doc";
    public string ContentType { get; set; } = "";
    public string StoredFileName { get; set; } = "";
    public DateTime UploadedAtUtc { get; set; }
}

public sealed class Document
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Domain { get; set; } = "";
    public string Agent { get; set; } = "";
    public string Updated { get; set; } = "";
    public string Type { get; set; } = "";
    public string Excerpt { get; set; } = "";
    public string Summary { get; set; } = "";
    public string KeyFactsJson { get; set; } = "[]";
    public string FilePath { get; set; } = "";
    public int Position { get; set; }
    public DateTime? LastOpenedAtUtc { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
}

public sealed class Video
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Duration { get; set; } = "";
    public string Domain { get; set; } = "";
    public string Created { get; set; } = "";
    public string Status { get; set; } = "";
    public string Summary { get; set; } = "";
    public string ChaptersJson { get; set; } = "[]";
    public string? LastChapterId { get; set; }
    public int Position { get; set; }
    public DateTime? LastPlayedAtUtc { get; set; }
}

/// <summary>Append-only audit trail record (L2-039).</summary>
public sealed class AuditEvent
{
    public long Id { get; set; }
    public string TimestampUtc { get; set; } = "";
    public string Operator { get; set; } = "";
    public string ActionType { get; set; } = "";
    public string TargetId { get; set; } = "";
    public string Outcome { get; set; } = "";
    public string CorrelationId { get; set; } = "";
}

/// <summary>Vanessa Brown DueQ ledger entry: bill (50/50), loan (100%), or payment (L2-044).</summary>
public sealed class DueQLedgerEntry
{
    public string Id { get; set; } = "";
    public string Kind { get; set; } = "bill"; // bill | loan | payment
    public int Seq { get; set; }
    public string MonthGroup { get; set; } = "December 2026";
    public string DateLabel { get; set; } = "";
    public string Title { get; set; } = "";
    public decimal? FullAmount { get; set; }
    public decimal? PartnerShare { get; set; }
    public decimal? Amount { get; set; }
    public string? Cycle { get; set; } // one-time | bi-weekly | monthly | quarterly
    public List<string> Kids { get; set; } = [];
    public string? Method { get; set; } // e-Transfer | Cash | Other
    public string? PromoNote { get; set; }
    public bool? Settled { get; set; }
    public string? Note { get; set; }
}

/// <summary>Recurring lesson auto-debit rule with optional 3+1 free month promo (L2-044).</summary>
public sealed class DueQRecurringRule
{
    public string Id { get; set; } = "";
    public string Activity { get; set; } = "";
    public string Provider { get; set; } = "";
    public List<string> Kids { get; set; } = [];
    public string Cycle { get; set; } = "monthly"; // bi-weekly | monthly | quarterly
    public decimal FullAmount { get; set; }
    public string NextDebitDate { get; set; } = "";
    public int? PromoPaidMonthsCompleted { get; set; }
    public bool? PromoNextIsFreeMonth { get; set; }
    public string? PromoSummary { get; set; }
    public int Position { get; set; }
}

/// <summary>Saved Oggio family outing bookmark for Vanessa Brown workspace (L2-045).</summary>
public sealed class SavedOuting
{
    public string OutingId { get; set; } = "";
    public DateTime SavedAtUtc { get; set; }
}

/// <summary>Bespoke Life Stack domain or family-member tracker record (L2-018, L2-019, L2-021, L2-048).</summary>
public sealed class LifeAreaEntry
{
    public string Id { get; set; } = "";
    public string AreaId { get; set; } = "";
    public string Category { get; set; } = "general";
    public string Title { get; set; } = "";
    public string Subtitle { get; set; } = "";
    public string PrimaryMetric { get; set; } = "";
    public string SecondaryMetric { get; set; } = "";
    public decimal NumericValue { get; set; }
    public decimal SecondaryNumericValue { get; set; }
    public string Status { get; set; } = "";
    public bool Checked { get; set; }
    public string Detail { get; set; } = "";
    public string DateLabel { get; set; } = "";
    public int Position { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
    public string? ClearedBatchId { get; set; }
}

/// <summary>Shared Family Week event under Wife and Kids (L2-020).</summary>
public sealed class SharedFamilyWeekEvent
{
    public string Id { get; set; } = "";
    public string TimeLabel { get; set; } = "";
    public string Title { get; set; } = "";
    public string Subtitle { get; set; } = "";
    public string Category { get; set; } = "together"; // lessons | together
    public string Detail { get; set; } = "";
    public int Position { get; set; }
}

/// <summary>Daily nutrition hydration & macro goal state (L2-048).</summary>
public sealed class NutritionDailyState
{
    public int Id { get; set; } = 1;
    public decimal WaterLiters { get; set; } = 2.5m;
    public decimal WaterGoalLiters { get; set; } = 3.0m;
    public int ProteinGoalGrams { get; set; } = 185;
    public int CalorieGoal { get; set; } = 2450;
}

/// <summary>First-class open-source GitHub project tracked under Life Stack (L2-050).</summary>
public sealed class Project
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string GitHubUrl { get; set; } = "";
    public string LocalPath { get; set; } = "";
    public string Category { get; set; } = "Open Source";
    public string Description { get; set; } = "";
    public int Position { get; set; }
}
