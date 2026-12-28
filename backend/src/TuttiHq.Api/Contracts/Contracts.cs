using System.Text.Json;
using TuttiHq.Api.Application;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Contracts;

// ---- Responses (camelCase via System.Text.Json web defaults) ----
public sealed record OperatorDto(string Name, string Initials);

public sealed record SettingsDto(string Theme, IReadOnlyList<string> TrustedFolders);

public sealed record CardDto(string Id, string Kind, string Title, int ColSpan, string? NoteBody);

public sealed record DashboardDto(string Id, string Name, IReadOnlyList<CardDto> Cards);

public sealed record MeetingDto(
    string Id, string Title, string Time, IReadOnlyList<string> Participants, string LeadAgentId, bool Live,
    string? JoinPrompt, string? BriefedAt);

public sealed record ApprovalDto(string Id, string AgentName, string Meta, string Title, string Detail);

public sealed record ScheduledJobDto(string Id, string Title, string AgentName, string Cadence, bool Paused, bool Running);

public sealed record TelemetryDto(string Label, string Value);

public sealed record TaskItemDto(string Id, string Text, bool Done, string? Due);

public sealed record LifeAreaDto(
    string Id, string Name, string Tagline, string Category, string AgentId, string HighlightLabel, string HighlightValue,
    string NextMilestone, IReadOnlyList<TaskItemDto> Tasks, IReadOnlyList<string> QuickPrompts,
    string HeadlineMetric = "", string HeadlineNote = "");

public sealed record LifeAreaEntryDto(
    string Id,
    string AreaId,
    string Category,
    string Title,
    string Subtitle,
    string PrimaryMetric,
    string SecondaryMetric,
    decimal NumericValue,
    decimal SecondaryNumericValue,
    string Status,
    bool Checked,
    string Detail,
    string DateLabel);

public sealed record SharedFamilyWeekEventDto(
    string Id,
    string TimeLabel,
    string Title,
    string Subtitle,
    string Category,
    string Detail);

public sealed record NutritionDailyStateDto(
    decimal WaterLiters,
    decimal WaterGoalLiters,
    int ProteinGoalGrams,
    int CalorieGoal);

public sealed record ProjectDto(
    string Id,
    string Name,
    string GitHubUrl,
    string LocalPath,
    string Category,
    string Description,
    int Position,
    bool HasViewer,
    int OpenCount,
    int InProgressCount,
    int CompletedCount,
    int TotalCount,
    double RemainingEffortDays);

public sealed record ProjectIssueDependencyDto(
    string Number,
    string Title,
    string Status,
    string? FileName,
    bool Resolved);

public sealed record ProjectIssueDto(
    string ProjectId,
    string ProjectName,
    string Number,
    string FileName,
    string Title,
    string Status,
    string StatusLabel,
    string Type,
    string Journey,
    double EffortDays,
    IReadOnlyList<string> DependsOn,
    IReadOnlyList<string> BlockedBy,
    IReadOnlyList<ProjectIssueDependencyDto> Dependencies,
    int CheckedCount,
    int TotalChecks,
    string Content);

public sealed record IssuesSummaryDto(
    int Total,
    int Open,
    int InProgress,
    int Completed,
    int Blocked,
    double RemainingEffortDays,
    int IndexedProjects,
    int ProjectsWithViewer);

public sealed record ProjectIssuesResponseDto(
    ProjectDto Project,
    bool HasViewer,
    string? OverviewMarkdown,
    IssuesSummaryDto Summary,
    IReadOnlyList<ProjectIssueDto> Issues);

public sealed record AggregateIssuesResponseDto(
    IssuesSummaryDto Summary,
    int TotalMatched,
    int Skip,
    int Take,
    IReadOnlyList<ProjectIssueDto> Issues);

public sealed record ProjectDocDto(
    string ProjectId,
    string Path,
    string Title,
    string Content);

public sealed record ClearBoughtResponse(string BatchId, IReadOnlyList<string> ClearedIds);

public sealed record FamilyMemberDto(
    string Id, string Name, string RoleLabel, string ShortMeta, int? Age, string Initials, string Tint, string AgentId,
    string HighlightLabel, string HighlightValue, string NextMilestone, IReadOnlyList<TaskItemDto> Tasks,
    IReadOnlyList<string> QuickPrompts);

public sealed record AgentDto(
    string Id, string Name, string Specialty, string Domain, string Status, string Bio, string Activity,
    IReadOnlyList<string> Capabilities, string Initials, string Tint, bool Custom);

public sealed record FileRefDto(string Id, string Name, long Size, string SizeLabel, string Kind);

public sealed record MessageDto(
    string Id, string Sender, string? AgentId, string Text, string Time, IReadOnlyList<FileRefDto> Files, string? Folder);

public sealed record ConversationDto(
    string Id, string Title, string AgentId, string Time, string? Folder, string? LifeArea, string UpdatedAt,
    IReadOnlyList<MessageDto> Messages);

public sealed record DocumentDto(
    string Id,
    string Title,
    string Domain,
    string Agent,
    string Updated,
    string Type,
    string Excerpt,
    string Summary = "",
    IReadOnlyList<string>? KeyFacts = null,
    string FilePath = "");

public sealed record VideoChapterDto(string Id, string Title, string TimeLabel, int Seconds);

public sealed record VideoDto(
    string Id,
    string Title,
    string Duration,
    string Domain,
    string Created,
    string Status,
    string Summary,
    IReadOnlyList<VideoChapterDto>? Chapters = null,
    string? LastChapterId = null);

public sealed record DueQLedgerEntryDto(
    string Id,
    string Kind,
    int Seq,
    string MonthGroup,
    string DateLabel,
    string Title,
    decimal? FullAmount,
    decimal? PartnerShare,
    decimal? Amount,
    string? Cycle,
    IReadOnlyList<string>? Kids,
    string? Method,
    string? PromoNote,
    bool? Settled,
    string? Note);

public sealed record DueQPromoDto(int PaidMonthsCompleted, bool NextIsFreeMonth, string Summary);

public sealed record DueQRecurringRuleDto(
    string Id,
    string Activity,
    string Provider,
    IReadOnlyList<string> Kids,
    string Cycle,
    decimal FullAmount,
    string NextDebitDate,
    DueQPromoDto? PromoThreePlusOne);

public sealed record OggioOutingDto(
    string Id,
    string Title,
    string Venue,
    string Area,
    string When,
    int DriveMinutes,
    string PriceLabel,
    bool IsFree,
    string Score,
    string Confidence,
    string WhyItFits,
    string AgesLabel,
    string ListingUrl);

public sealed record OggioForecastDayDto(
    string Id,
    string DateLabel,
    string LessonContext,
    OggioOutingDto? Outing,
    string? QuietNote);

public sealed record VanessaWorkspaceDto(
    decimal Balance,
    IReadOnlyList<DueQLedgerEntryDto> Entries,
    IReadOnlyList<DueQRecurringRuleDto> Rules,
    IReadOnlyList<OggioOutingDto> TodayOutings,
    IReadOnlyList<OggioForecastDayDto> WeekForecast,
    IReadOnlyList<OggioOutingDto> BrowseOutings,
    IReadOnlyList<string> SavedOutingIds);

public sealed record SavedOutingsResponse(IReadOnlyList<string> SavedOutingIds);

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int Total);

public sealed record WorkspaceSnapshotDto(
    OperatorDto Operator,
    SettingsDto Settings,
    string DefaultDashboardId,
    IReadOnlyList<DashboardDto> Dashboards,
    IReadOnlyList<MeetingDto> Meetings,
    IReadOnlyList<ApprovalDto> Approvals,
    IReadOnlyList<ScheduledJobDto> ScheduledJobs,
    IReadOnlyList<TelemetryDto> Telemetry,
    IReadOnlyList<LifeAreaDto> LifeAreas,
    IReadOnlyList<FamilyMemberDto> FamilyMembers,
    IReadOnlyList<AgentDto> Agents,
    IReadOnlyList<ConversationDto> Conversations,
    int ConversationTotal,
    IReadOnlyList<DocumentDto> Documents,
    IReadOnlyList<VideoDto> Videos,
    VanessaWorkspaceDto Vanessa,
    IReadOnlyList<LifeAreaEntryDto> LifeAreaEntries,
    IReadOnlyList<SharedFamilyWeekEventDto> SharedFamilyWeek,
    NutritionDailyStateDto NutritionState,
    IReadOnlyList<ProjectDto> Projects);

public sealed record DeleteDashboardResponse(string DefaultDashboardId, IReadOnlyList<DashboardDto> Dashboards);

public sealed record DefaultDashboardResponse(string DefaultDashboardId);

public sealed record FolderPathResponse(string Path);

public sealed record ThemeResponse(string Theme);

public sealed record TrustedFoldersResponse(IReadOnlyList<string> TrustedFolders);

public sealed record HealthResponse(string Status);

// ---- Requests (all members nullable so missing fields surface as field-level validation errors) ----
public sealed record NameRequest(string? Name);

public sealed record AddCardRequest(string? Kind);

public sealed record PatchCardRequest(string? Title, string? NoteBody, int? ColSpan);

public sealed record LayoutItemRequest(string? Id, int? ColSpan);

public sealed record LayoutRequest(List<LayoutItemRequest?>? Cards);

public sealed record DecisionRequest(string? Decision);

public sealed record PausedRequest(bool? Paused);

public sealed record TaskTextRequest(string? Text);

public sealed record TaskDoneRequest(bool? Done);

public sealed record PathRequest(string? Path);

public sealed record CreateConversationRequest(string? AgentId, string? Text, string? Folder, List<string?>? FileIds, string? LifeArea);

public sealed record AppendMessageRequest(string? AgentId, string? Text, string? Folder, List<string?>? FileIds);

public sealed record CreateAgentRequest(string? Name, string? Specialty, string? Domain);

public sealed record ThemeRequest(string? Theme);

public sealed record CreateBillRequest(
    string? Title,
    decimal? FullAmount,
    string? DateLabel,
    string? Cycle,
    List<string?>? Kids,
    string? PromoNote,
    string? Note);

public sealed record CreateLoanRequest(
    string? Title,
    decimal? Amount,
    string? DateLabel,
    string? Method,
    string? Note);

public sealed record CreatePaymentRequest(
    decimal? Amount,
    string? DateLabel,
    string? Method,
    string? Note);

public sealed record SetSettledRequest(bool? Settled);

public sealed record SetSavedOutingRequest(bool? Saved);

public sealed record CreateLifeAreaEntryRequest(
    string? Category,
    string? Title,
    string? Subtitle,
    string? PrimaryMetric,
    string? SecondaryMetric,
    decimal? NumericValue,
    decimal? SecondaryNumericValue,
    string? Status,
    bool? Checked,
    string? Detail,
    string? DateLabel);

public sealed record PatchLifeAreaEntryRequest(
    string? Category,
    string? Title,
    string? Subtitle,
    string? PrimaryMetric,
    string? SecondaryMetric,
    decimal? NumericValue,
    decimal? SecondaryNumericValue,
    string? Status,
    bool? Checked,
    string? Detail);

public sealed record AdjustWaterRequest(decimal? DeltaLiters);

public sealed record RestoreBoughtRequest(string? BatchId);

public sealed record CreateSharedWeekEventRequest(
    string? TimeLabel,
    string? Title,
    string? Subtitle,
    string? Category,
    string? Detail);

public sealed record CreateProjectRequest(
    string? Id,
    string? Name,
    string? GitHubUrl,
    string? LocalPath,
    string? Category,
    string? Description);

public sealed record UpdateProjectRequest(
    string? Name,
    string? GitHubUrl,
    string? LocalPath,
    string? Category,
    string? Description);

public static class Map
{
    public static readonly OperatorDto Operator = new(AuditLogService.OperatorName, "QB");

    public static CardDto ToDto(this DashboardCard c) => new(c.Id, c.Kind, c.Title, c.ColSpan, c.NoteBody);

    public static DashboardDto ToDto(this Dashboard d) =>
        new(d.Id, d.Name, d.Cards.OrderBy(c => c.Position).Select(ToDto).ToList());

    public static MeetingDto ToDto(this Meeting m) =>
        new(m.Id, m.Title, m.Time, m.Participants, m.LeadAgentId, m.Live, m.JoinPrompt,
            m.BriefedAtUtc is { } at ? Clock.Iso(at) : null);

    public static ApprovalDto ToDto(this Approval a) => new(a.Id, a.AgentName, a.Meta, a.Title, a.Detail);

    public static ScheduledJobDto ToDto(this ScheduledJob j) => new(j.Id, j.Title, j.AgentName, j.Cadence, j.Paused, j.Running);

    public static TaskItemDto ToDto(this WorkspaceTask t) => new(t.Id, t.Text, t.Done, t.Due);

    public static LifeAreaDto ToDto(this LifeArea a, IEnumerable<WorkspaceTask> tasks, string headlineMetric = "", string headlineNote = "") =>
        new(a.Id, a.Name, a.Tagline, a.Category, a.AgentId, a.HighlightLabel, a.HighlightValue, a.NextMilestone,
            OrderTasks(tasks), a.QuickPrompts, headlineMetric, headlineNote);

    public static LifeAreaEntryDto ToDto(this LifeAreaEntry e) =>
        new(e.Id, e.AreaId, e.Category, e.Title, e.Subtitle, e.PrimaryMetric, e.SecondaryMetric,
            e.NumericValue, e.SecondaryNumericValue, e.Status, e.Checked, e.Detail, e.DateLabel);

    public static SharedFamilyWeekEventDto ToDto(this SharedFamilyWeekEvent e) =>
        new(e.Id, e.TimeLabel, e.Title, e.Subtitle, e.Category, e.Detail);

    public static NutritionDailyStateDto ToDto(this NutritionDailyState s) =>
        new(s.WaterLiters, s.WaterGoalLiters, s.ProteinGoalGrams, s.CalorieGoal);

    public static FamilyMemberDto ToDto(this FamilyMember m, IEnumerable<WorkspaceTask> tasks) =>
        new(m.Id, m.Name, m.RoleLabel, m.ShortMeta, m.Age, m.Initials, m.Tint, m.AgentId, m.HighlightLabel,
            m.HighlightValue, m.NextMilestone, OrderTasks(tasks), m.QuickPrompts);

    public static AgentDto ToDto(this Agent a) =>
        new(a.Id, a.Name, a.Specialty, a.Domain, a.Status, a.Bio, a.Activity, a.Capabilities, a.Initials, a.Tint, a.Custom);

    public static FileRefDto ToDto(this StoredFileRef f) => new(f.Id, f.Name, f.Size, f.SizeLabel, f.Kind);

    public static FileRefDto ToFileRef(this UploadedFile f) => new(f.Id, f.Name, f.Size, f.SizeLabel, f.Kind);

    public static MessageDto ToDto(this ChatMessage m) =>
        new(m.Id, m.Sender, m.AgentId, m.Text, m.Time, ReadFiles(m.FilesJson).Select(ToDto).ToList(), m.Folder);

    public static ConversationDto ToDto(this Conversation c) =>
        new(c.Id, c.Title, c.AgentId, c.Time, c.Folder, c.LifeArea, Clock.Iso(c.UpdatedAtUtc),
            c.Messages.OrderBy(m => m.Sequence).Select(ToDto).ToList());

    public static DocumentDto ToDto(this Document d) =>
        new(d.Id, d.Title, d.Domain, d.Agent, d.Updated, d.Type, d.Excerpt, d.Summary, ReadStrings(d.KeyFactsJson), d.FilePath);

    public static VideoDto ToDto(this Video v) =>
        new(v.Id, v.Title, v.Duration, v.Domain, v.Created, v.Status, v.Summary, ReadChapters(v.ChaptersJson), v.LastChapterId);

    public static DueQLedgerEntryDto ToDto(this DueQLedgerEntry e) =>
        new(e.Id, e.Kind, e.Seq, e.MonthGroup, e.DateLabel, e.Title, e.FullAmount, e.PartnerShare, e.Amount,
            e.Cycle, e.Kind == "bill" ? e.Kids : null, e.Method, e.PromoNote, e.Settled, e.Note);

    public static DueQRecurringRuleDto ToDto(this DueQRecurringRule r) =>
        new(r.Id, r.Activity, r.Provider, r.Kids, r.Cycle, r.FullAmount, r.NextDebitDate,
            r.PromoPaidMonthsCompleted is { } paid && r.PromoNextIsFreeMonth is { } nextFree && r.PromoSummary is { } summary
                ? new DueQPromoDto(paid, nextFree, summary)
                : null);

    public static decimal ComputeDueQBalance(IEnumerable<DueQLedgerEntry> entries)
    {
        decimal balance = 0m;
        foreach (var e in entries.OrderBy(x => x.Seq))
        {
            var delta = e.Kind switch
            {
                "bill" => e.PartnerShare ?? 0m,
                "loan" => e.Amount ?? 0m,
                _ => -Math.Abs(e.Amount ?? 0m),
            };
            balance = Math.Round(balance + delta, 2, MidpointRounding.AwayFromZero);
        }

        return balance;
    }

    public static string WriteFiles(IEnumerable<StoredFileRef> files) => JsonSerializer.Serialize(files);

    public static IReadOnlyList<StoredFileRef> ReadFiles(string json) =>
        string.IsNullOrWhiteSpace(json) ? [] : JsonSerializer.Deserialize<List<StoredFileRef>>(json) ?? [];

    public static IReadOnlyList<string> ReadStrings(string json) =>
        string.IsNullOrWhiteSpace(json) ? [] : JsonSerializer.Deserialize<List<string>>(json) ?? [];

    public static IReadOnlyList<VideoChapterDto> ReadChapters(string json) =>
        string.IsNullOrWhiteSpace(json) ? [] : JsonSerializer.Deserialize<List<VideoChapterDto>>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web)) ?? [];

    private static List<TaskItemDto> OrderTasks(IEnumerable<WorkspaceTask> tasks) =>
        tasks.OrderBy(t => t.SortOrder).ThenBy(t => t.Id, StringComparer.Ordinal).Select(ToDto).ToList();
}
