using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Endpoints;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Application;

/// <summary>Conversation lifecycle with deterministic simulated replies (L2-022, L2-024, L2-033, L2-039, L2-040).</summary>
public sealed class ConversationService(
    TuttiHqDbContext db,
    SimulatedAgentEngine engine,
    TrustedFolderGuard guard,
    AuditLogService audit,
    TimeProvider timeProvider,
    ILogger<ConversationService> logger)
{
    public const int MaxMessageLength = 32000;
    public const int MaxFilesPerMessage = 20;
    public const int TitleLength = 44;
    public const string JustNow = "Just now";

    private sealed record Turn(Agent Agent, string Text, IReadOnlyList<UploadedFile> Files, string? Folder);

    public async Task<IResult> CreateAsync(CreateConversationRequest? body, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        string? lifeArea = null;
        if (!string.IsNullOrWhiteSpace(body?.LifeArea))
        {
            lifeArea = body.LifeArea.Trim();
            if (!await db.LifeAreas.AnyAsync(a => a.Id == lifeArea, ct))
            {
                errors.Add("lifeArea", "Unknown Life Stack area.");
            }
        }

        var (error, turn) = await PrepareTurnAsync(errors, body?.AgentId, fallbackAgentId: null, body?.Text, body?.Folder, body?.FileIds, ct);
        if (error is not null || turn is null)
        {
            return error!;
        }

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var title = turn.Text.Length > 0
            ? Truncate(turn.Text.ReplaceLineEndings(" "), TitleLength)
            : Truncate(turn.Files[0].Name, TitleLength);
        var conversation = new Conversation
        {
            Id = Ids.New("conv"),
            Title = title,
            AgentId = turn.Agent.Id,
            Time = JustNow,
            Folder = turn.Folder,
            LifeArea = lifeArea,
            UpdatedAtUtc = now,
        };
        AppendTurn(conversation, turn, startSequence: 0);
        db.Conversations.Add(conversation);
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/conversations/{conversation.Id}", conversation.ToDto());
    }

    public async Task<IResult> AppendAsync(string id, AppendMessageRequest? body, CancellationToken ct)
    {
        var conversation = await db.Conversations.Include(c => c.Messages).SingleOrDefaultAsync(c => c.Id == id, ct);
        if (conversation is null)
        {
            return Problems.NotFound("Conversation");
        }

        var (error, turn) = await PrepareTurnAsync(new ValidationErrors(), body?.AgentId, conversation.AgentId, body?.Text, body?.Folder, body?.FileIds, ct);
        if (error is not null || turn is null)
        {
            return error!;
        }

        var nextSequence = conversation.Messages.Count == 0 ? 0 : conversation.Messages.Max(m => m.Sequence) + 1;
        conversation.AgentId = turn.Agent.Id;
        conversation.Time = JustNow;
        conversation.UpdatedAtUtc = timeProvider.GetUtcNow().UtcDateTime;
        if (turn.Folder is not null)
        {
            conversation.Folder = turn.Folder;
        }

        AppendTurn(conversation, turn, nextSequence);
        await db.SaveChangesAsync(ct);
        return Results.Ok(conversation.ToDto());
    }

    public async Task<IResult> RetryAsync(string conversationId, string messageId, CancellationToken ct)
    {
        var conversation = await db.Conversations.Include(c => c.Messages).SingleOrDefaultAsync(c => c.Id == conversationId, ct);
        if (conversation is null)
        {
            return Problems.NotFound("Conversation");
        }

        var ordered = conversation.Messages.OrderBy(m => m.Sequence).ToList();
        var targetIndex = ordered.FindIndex(m => m.Id == messageId);
        if (targetIndex < 0)
        {
            return Problems.NotFound("Message");
        }

        var target = ordered[targetIndex];
        if (!string.Equals(target.Sender, "agent", StringComparison.Ordinal))
        {
            return ValidationErrors.Single("messageId", "Only specialist replies can be retried.");
        }

        var agentId = target.AgentId ?? conversation.AgentId;
        var agent = await db.Agents.AsNoTracking().SingleOrDefaultAsync(a => a.Id == agentId, ct);
        if (agent is null)
        {
            return Problems.NotFound("Agent");
        }

        var priorUser = ordered.Take(targetIndex).LastOrDefault(m => string.Equals(m.Sender, "user", StringComparison.Ordinal));
        var promptText = priorUser?.Text ?? conversation.Title;
        var folder = priorUser?.Folder ?? conversation.Folder;
        var fileNames = priorUser is null ? [] : Map.ReadFiles(priorUser.FilesJson).Select(f => f.Name).ToList();
        var persona = new AgentPersonaInput(agent.Id, agent.Name, agent.Specialty, agent.Domain, agent.Custom);

        target.Text = engine.Reply(persona, promptText, fileNames, folder);
        target.Time = JustNow;
        conversation.Time = JustNow;
        conversation.UpdatedAtUtc = timeProvider.GetUtcNow().UtcDateTime;

        await db.SaveChangesAsync(ct);
        return Results.Ok(conversation.ToDto());
    }

    private async Task<(IResult? Error, Turn? Turn)> PrepareTurnAsync(
        ValidationErrors errors,
        string? agentIdRaw,
        string? fallbackAgentId,
        string? textRaw,
        string? folderRaw,
        List<string?>? fileIdsRaw,
        CancellationToken ct)
    {
        Agent? agent = null;
        var agentId = string.IsNullOrWhiteSpace(agentIdRaw) ? fallbackAgentId : agentIdRaw.Trim();
        if (string.IsNullOrEmpty(agentId))
        {
            errors.Add("agentId", "Choose an agent.");
        }
        else
        {
            agent = await db.Agents.AsNoTracking().SingleOrDefaultAsync(a => a.Id == agentId, ct);
            if (agent is null)
            {
                errors.Add("agentId", "Unknown agent.");
            }
        }

        var text = errors.Text("text", textRaw, 0, MaxMessageLength, "Message");

        var files = new List<UploadedFile>();
        var fileIds = (fileIdsRaw ?? []).Select(f => f?.Trim() ?? string.Empty).ToList();
        if (fileIds.Count > MaxFilesPerMessage)
        {
            errors.Add("fileIds", $"Attach at most {MaxFilesPerMessage} files per message.");
        }
        else if (fileIds.Count > 0)
        {
            var distinct = fileIds.Distinct(StringComparer.Ordinal).ToList();
            var found = await db.Uploads.AsNoTracking().Where(u => distinct.Contains(u.Id)).ToListAsync(ct);
            var missing = distinct.Where(d => found.All(f => f.Id != d)).ToList();
            if (missing.Count > 0)
            {
                errors.Add("fileIds", "One or more attached files were not found. Upload them again.");
            }
            else
            {
                files = distinct.Select(d => found.Single(f => f.Id == d)).ToList();
            }
        }

        if (text is not null && text.Length == 0 && fileIds.Count == 0)
        {
            errors.Add("text", "Message must include text or at least one attached file.");
        }

        string? folder = null;
        if (!errors.HasErrors && !string.IsNullOrWhiteSpace(folderRaw))
        {
            var trusted = await WorkspaceEndpoints.TrustedFolderPaths(db, ct);
            var decision = guard.Validate(folderRaw, trusted);
            switch (decision.Kind)
            {
                case FolderDecisionKind.Invalid:
                    errors.Add("folder", decision.Message ?? "Folder path is invalid.");
                    break;
                case FolderDecisionKind.Forbidden:
                    await audit.AppendAndSaveAsync("folder.rejected", folderRaw.Trim(), "denied", ct);
                    logger.LogWarning("Rejected agent folder binding {Folder}: {Reason}", folderRaw.Trim(), decision.Message);
                    return (Problems.UntrustedFolder(decision.Message ?? "Folder is not trusted."), null);
                default:
                    folder = decision.CanonicalPath;
                    break;
            }
        }

        if (errors.HasErrors || agent is null || text is null)
        {
            return (errors.ToResult(), null);
        }

        return (null, new Turn(agent, text, files, folder));
    }

    private void AppendTurn(Conversation conversation, Turn turn, int startSequence)
    {
        var fileRefs = turn.Files.Select(f => new StoredFileRef(f.Id, f.Name, f.Size, f.SizeLabel, f.Kind)).ToList();
        conversation.Messages.Add(new ChatMessage
        {
            Id = Ids.New("msg"),
            ConversationId = conversation.Id,
            Sequence = startSequence,
            Sender = "user",
            Text = turn.Text,
            Time = JustNow,
            Folder = turn.Folder,
            FilesJson = Map.WriteFiles(fileRefs),
        });

        var persona = new AgentPersonaInput(turn.Agent.Id, turn.Agent.Name, turn.Agent.Specialty, turn.Agent.Domain, turn.Agent.Custom);
        var stopwatch = Stopwatch.StartNew();
        if (turn.Folder is not null)
        {
            logger.LogInformation("Simulated agent run started {AgentId} in {Folder}", turn.Agent.Id, turn.Folder);
        }

        var reply = engine.Reply(persona, turn.Text, turn.Files.Select(f => f.Name).ToList(), turn.Folder);
        stopwatch.Stop();

        conversation.Messages.Add(new ChatMessage
        {
            Id = Ids.New("msg"),
            ConversationId = conversation.Id,
            Sequence = startSequence + 1,
            Sender = "agent",
            AgentId = turn.Agent.Id,
            Text = reply,
            Time = JustNow,
            FilesJson = "[]",
        });

        if (turn.Folder is not null)
        {
            logger.LogInformation(
                "Simulated agent run finished {AgentId} in {Folder} after {DurationMs} ms with {Outcome}",
                turn.Agent.Id, turn.Folder, stopwatch.Elapsed.TotalMilliseconds, "success");
            audit.Append("agent.run", turn.Agent.Id, "success");
        }
    }

    private static string Truncate(string value, int max) => value.Length <= max ? value : value[..max].TrimEnd();
}
