using System.Globalization;
using System.Text.RegularExpressions;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Application;

/// <summary>
/// Live filesystem reader for project Markdown issues under &lt;LocalPath&gt;/docs/issues/*.md
/// supporting both single-line `·` metadata headers and multi-line `**Key:** Value` headers (tutti-bot style),
/// plus strict path-contained linked documentation reads (L2-051).
/// </summary>
public sealed partial class ProjectIssueReader
{
    private static readonly HashSet<string> IgnoredFiles = new(StringComparer.OrdinalIgnoreCase)
    {
        "TEMPLATE.md",
        "README.md",
        "implementation-plan.md",
    };

    [GeneratedRegex(@"^(\d+).*\.md$", RegexOptions.IgnoreCase)]
    private static partial Regex NumberedIssueFileRegex();

    [GeneratedRegex(@"^#\s+(?:0*(\d+)\s*(?:[—–:.-]\s*|\s+))?(.+)$")]
    private static partial Regex TitleHeadingRegex();

    [GeneratedRegex(@"\*\*(Status|Type|Journey|Effort|Depends\s*on|Epic):\*\*\s*([^·\n\r]+)", RegexOptions.IgnoreCase)]
    private static partial Regex MetaFieldRegex();

    [GeneratedRegex(@"#0*(\d+)")]
    private static partial Regex IssueRefRegex();

    [GeneratedRegex(@"([0-9]+(?:\.[0-9]+)?)")]
    private static partial Regex NumberValueRegex();

    [GeneratedRegex(@"^\s*[-*]\s+\[([ xX])\]\s+")]
    private static partial Regex CheckboxRegex();

    [GeneratedRegex(@"^\s*(```|~~~)")]
    private static partial Regex FenceRegex();

    public async Task<ProjectIssuesResponseDto> ReadProjectIssuesAsync(Project project, CancellationToken ct = default)
    {
        var localPath = project.LocalPath?.Trim() ?? string.Empty;
        var viewerDir = string.IsNullOrEmpty(localPath) ? string.Empty : Path.Combine(localPath, "tools", "issues-viewer");
        var issuesDir = string.IsNullOrEmpty(localPath) ? string.Empty : Path.Combine(localPath, "docs", "issues");

        var hasViewerDir = !string.IsNullOrEmpty(viewerDir) && Directory.Exists(viewerDir);
        string? overviewMarkdown = null;
        var rawIssues = new List<ParsedIssue>();

        if (!string.IsNullOrEmpty(issuesDir) && Directory.Exists(issuesDir))
        {
            var readmePath = Path.Combine(issuesDir, "README.md");
            if (File.Exists(readmePath))
            {
                overviewMarkdown = await File.ReadAllTextAsync(readmePath, ct);
            }

            var files = Directory.EnumerateFiles(issuesDir, "*.md", SearchOption.TopDirectoryOnly)
                .OrderBy(Path.GetFileName, StringComparer.OrdinalIgnoreCase)
                .ToList();

            foreach (var file in files)
            {
                var fileName = Path.GetFileName(file);
                if (IgnoredFiles.Contains(fileName))
                {
                    continue;
                }

                var match = NumberedIssueFileRegex().Match(fileName);
                if (!match.Success)
                {
                    continue;
                }

                var fileNumber = NormalizeNumber(match.Groups[1].Value);
                var content = await File.ReadAllTextAsync(file, ct);
                rawIssues.Add(ParseIssue(project, fileName, fileNumber, content));
            }
        }

        var hasViewer = hasViewerDir || rawIssues.Count > 0;
        var resolved = ResolveDependencies(rawIssues);
        var summary = ComputeSummary(resolved, hasViewer);
        var projectDto = ToProjectDto(project, hasViewer, summary);

        var ordered = resolved
            .OrderByDescending(i => ParseNumberNumeric(i.Number))
            .ThenBy(i => i.FileName, StringComparer.OrdinalIgnoreCase)
            .ToList();

        return new ProjectIssuesResponseDto(projectDto, hasViewer, overviewMarkdown, summary, ordered);
    }

    public async Task<ProjectDto> SummarizeProjectAsync(Project project, CancellationToken ct = default)
    {
        var resp = await ReadProjectIssuesAsync(project, ct);
        return resp.Project;
    }

    public async Task<AggregateIssuesResponseDto> ReadAggregateIssuesAsync(
        IReadOnlyList<Project> projects,
        string? projectFilter,
        string? statusFilter,
        string? typeFilter,
        string? query,
        int skip,
        int take,
        CancellationToken ct = default)
    {
        var allIssues = new List<ProjectIssueDto>();
        var indexedProjects = 0;
        var projectsWithViewer = 0;

        foreach (var project in projects.OrderBy(p => p.Position).ThenBy(p => p.Name, StringComparer.OrdinalIgnoreCase))
        {
            indexedProjects++;
            var resp = await ReadProjectIssuesAsync(project, ct);
            if (resp.HasViewer)
            {
                projectsWithViewer++;
            }

            allIssues.AddRange(resp.Issues);
        }

        // Summary reflects the full indexed cross-project corpus.
        var total = allIssues.Count;
        var open = allIssues.Count(i => i.Status == "open");
        var inProgress = allIssues.Count(i => i.Status == "in-progress");
        var completed = allIssues.Count(i => i.Status == "completed");
        var blocked = allIssues.Count(i => i.Status != "completed" && i.BlockedBy.Count > 0);
        var remainingEffort = Math.Round(
            allIssues.Where(i => i.Status != "completed" && !string.Equals(i.Type, "Epic", StringComparison.OrdinalIgnoreCase))
                .Sum(i => i.EffortDays),
            2);
        var summary = new IssuesSummaryDto(total, open, inProgress, completed, blocked, remainingEffort, indexedProjects, projectsWithViewer);

        IEnumerable<ProjectIssueDto> filtered = allIssues;

        if (!string.IsNullOrWhiteSpace(projectFilter) && !string.Equals(projectFilter, "all", StringComparison.OrdinalIgnoreCase))
        {
            var pf = projectFilter.Trim();
            filtered = filtered.Where(i => string.Equals(i.ProjectId, pf, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(statusFilter) && !string.Equals(statusFilter, "all", StringComparison.OrdinalIgnoreCase))
        {
            var sf = NormalizeStatusFilter(statusFilter);
            filtered = filtered.Where(i => string.Equals(i.Status, sf, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(typeFilter) && !string.Equals(typeFilter, "all", StringComparison.OrdinalIgnoreCase))
        {
            var tf = typeFilter.Trim();
            filtered = filtered.Where(i => string.Equals(i.Type, tf, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(query))
        {
            var needle = query.Trim();
            filtered = filtered.Where(i =>
                i.Title.Contains(needle, StringComparison.OrdinalIgnoreCase)
                || i.Number.Contains(needle, StringComparison.OrdinalIgnoreCase)
                || $"#{i.Number}".Contains(needle, StringComparison.OrdinalIgnoreCase)
                || i.ProjectName.Contains(needle, StringComparison.OrdinalIgnoreCase)
                || i.Journey.Contains(needle, StringComparison.OrdinalIgnoreCase)
                || i.FileName.Contains(needle, StringComparison.OrdinalIgnoreCase));
        }

        var ordered = filtered
            .OrderBy(i => StatusRank(i.Status))
            .ThenBy(i => i.ProjectName, StringComparer.OrdinalIgnoreCase)
            .ThenByDescending(i => ParseNumberNumeric(i.Number))
            .ToList();

        var totalMatched = ordered.Count;
        var page = ordered.Skip(skip).Take(take).ToList();

        return new AggregateIssuesResponseDto(summary, totalMatched, skip, take, page);
    }

    /// <summary>
    /// Reads a linked Markdown file strictly contained within &lt;LocalPath&gt;/docs/.
    /// Throws ArgumentException (mapped to HTTP 400) on traversal, absolute paths, symlink escape, or non-.md files.
    /// Returns null when the file does not exist (mapped to HTTP 404).
    /// </summary>
    public async Task<ProjectDocDto?> ReadDocAsync(Project project, string? relativePath, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(relativePath))
        {
            throw new ArgumentException("Document path is required.");
        }

        var raw = relativePath.Trim().Replace('\\', '/');
        if (raw.Contains('\0') || raw.StartsWith('/') || Path.IsPathRooted(raw))
        {
            throw new ArgumentException("Absolute or rooted document paths are not allowed.");
        }

        if (raw.Contains("://", StringComparison.Ordinal))
        {
            throw new ArgumentException("External URLs are not allowed.");
        }

        if (string.IsNullOrWhiteSpace(project.LocalPath))
        {
            return null;
        }

        var localRoot = Path.GetFullPath(project.LocalPath);
        var docsRoot = Path.GetFullPath(Path.Combine(localRoot, "docs"));

        // Strip optional query/hash fragments before resolving.
        var hashIdx = raw.IndexOf('#');
        if (hashIdx >= 0)
        {
            raw = raw[..hashIdx];
        }

        var queryIdx = raw.IndexOf('?');
        if (queryIdx >= 0)
        {
            raw = raw[..queryIdx];
        }

        if (!raw.EndsWith(".md", StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException("Only Markdown (.md) documentation files may be opened.");
        }

        // Reject explicit traversal past docs/ directly, and allow either docs/... or paths relative to docs/issues/.
        var baseDir = raw.StartsWith("docs/", StringComparison.OrdinalIgnoreCase)
            ? localRoot
            : Path.Combine(docsRoot, "issues");

        var candidate = Path.GetFullPath(Path.Combine(baseDir, raw));

        if (!IsWithinDirectory(candidate, docsRoot))
        {
            throw new ArgumentException("Document path must remain inside project docs/ directory.");
        }

        if (!Directory.Exists(docsRoot))
        {
            return null;
        }

        if (!File.Exists(candidate))
        {
            return null;
        }

        // Resolve canonical symlink targets for both docs root and target file to block symlink escapes.
        var realDocsRoot = ResolveFinalPath(docsRoot);
        var realCandidate = ResolveFinalPath(candidate);
        if (!IsWithinDirectory(realCandidate, realDocsRoot))
        {
            throw new ArgumentException("Document path resolves outside project docs/ directory.");
        }

        var content = await File.ReadAllTextAsync(realCandidate, ct);
        var normalizedRel = Path.GetRelativePath(localRoot, candidate).Replace('\\', '/');
        var title = ExtractFirstHeading(content) ?? Path.GetFileName(candidate);

        return new ProjectDocDto(project.Id, normalizedRel, title, content);
    }

    private static ParsedIssue ParseIssue(Project project, string fileName, string fileNumber, string content)
    {
        var lines = content.Replace("\r\n", "\n").Replace('\r', '\n').Split('\n');
        var title = fileName;
        var titleLineIdx = -1;

        for (var i = 0; i < lines.Length; i++)
        {
            var line = lines[i].Trim();
            if (!line.StartsWith("# ", StringComparison.Ordinal))
            {
                continue;
            }

            titleLineIdx = i;
            var headingMatch = TitleHeadingRegex().Match(line);
            title = headingMatch.Success ? headingMatch.Groups[2].Value.Trim() : line[2..].Trim();
            break;
        }

        // Collect metadata fields across the entire header region before the first `## ` heading.
        // Supports both single-line `·`-separated format and multi-line `tutti-bot` format.
        string? rawStatus = null;
        string? rawType = null;
        string? rawJourney = null;
        string? rawEffort = null;
        string? rawDependsOn = null;
        string? rawEpic = null;

        var scanStart = titleLineIdx >= 0 ? titleLineIdx + 1 : 0;
        for (var i = scanStart; i < lines.Length; i++)
        {
            var line = lines[i].Trim();
            if (line.StartsWith("## ", StringComparison.Ordinal))
            {
                break;
            }

            foreach (Match m in MetaFieldRegex().Matches(line))
            {
                var key = m.Groups[1].Value.ToLowerInvariant().Replace(" ", "");
                var val = m.Groups[2].Value.Trim();
                switch (key)
                {
                    case "status" when rawStatus is null:
                        rawStatus = val;
                        break;
                    case "type" when rawType is null:
                        rawType = val;
                        break;
                    case "journey" when rawJourney is null:
                        rawJourney = val;
                        break;
                    case "effort" when rawEffort is null:
                        rawEffort = val;
                        break;
                    case "dependson" when rawDependsOn is null:
                        rawDependsOn = val;
                        break;
                    case "epic" when rawEpic is null:
                        rawEpic = val;
                        break;
                }
            }
        }

        var (status, statusLabel) = NormalizeStatus(rawStatus);
        var type = NormalizeType(rawType, title, fileName);
        var effortDays = ParseEffort(rawEffort);
        var dependsOn = ParseDependencies(rawDependsOn, lines);
        var (checkedCount, totalChecks) = CountCheckboxes(lines);

        return new ParsedIssue(
            ProjectId: project.Id,
            ProjectName: project.Name,
            Number: fileNumber,
            NumberNumeric: ParseNumberNumeric(fileNumber),
            FileName: fileName,
            Title: title,
            Status: status,
            StatusLabel: statusLabel,
            Type: type,
            Journey: CleanJourney(rawJourney),
            EffortDays: effortDays,
            DependsOn: dependsOn,
            Epic: rawEpic,
            CheckedCount: checkedCount,
            TotalChecks: totalChecks,
            Content: content);
    }

    private static List<ProjectIssueDto> ResolveDependencies(List<ParsedIssue> issues)
    {
        var byNumber = new Dictionary<string, ParsedIssue>(StringComparer.Ordinal);
        foreach (var issue in issues)
        {
            byNumber.TryAdd(issue.Number, issue);
        }

        var results = new List<ProjectIssueDto>(issues.Count);
        foreach (var issue in issues)
        {
            var depDtos = new List<ProjectIssueDependencyDto>();
            var blockedBy = new List<string>();

            foreach (var depNum in issue.DependsOn)
            {
                if (byNumber.TryGetValue(depNum, out var target))
                {
                    depDtos.Add(new ProjectIssueDependencyDto(
                        Number: depNum,
                        Title: target.Title,
                        Status: target.Status,
                        FileName: target.FileName,
                        Resolved: true));

                    if (target.Status != "completed")
                    {
                        blockedBy.Add(depNum);
                    }
                }
                else
                {
                    depDtos.Add(new ProjectIssueDependencyDto(
                        Number: depNum,
                        Title: $"Issue #{depNum}",
                        Status: "missing",
                        FileName: null,
                        Resolved: false));

                    blockedBy.Add(depNum);
                }
            }

            results.Add(new ProjectIssueDto(
                ProjectId: issue.ProjectId,
                ProjectName: issue.ProjectName,
                Number: issue.Number,
                FileName: issue.FileName,
                Title: issue.Title,
                Status: issue.Status,
                StatusLabel: issue.StatusLabel,
                Type: issue.Type,
                Journey: issue.Journey,
                EffortDays: issue.EffortDays,
                DependsOn: issue.DependsOn,
                BlockedBy: blockedBy,
                Dependencies: depDtos,
                CheckedCount: issue.CheckedCount,
                TotalChecks: issue.TotalChecks,
                Content: issue.Content));
        }

        return results;
    }

    private static IssuesSummaryDto ComputeSummary(IReadOnlyList<ProjectIssueDto> issues, bool hasViewer)
    {
        var total = issues.Count;
        var open = issues.Count(i => i.Status == "open");
        var inProgress = issues.Count(i => i.Status == "in-progress");
        var completed = issues.Count(i => i.Status == "completed");
        var blocked = issues.Count(i => i.Status != "completed" && i.BlockedBy.Count > 0);
        var remainingEffort = Math.Round(
            issues.Where(i => i.Status != "completed" && !string.Equals(i.Type, "Epic", StringComparison.OrdinalIgnoreCase))
                .Sum(i => i.EffortDays),
            2);
        return new IssuesSummaryDto(total, open, inProgress, completed, blocked, remainingEffort, 1, hasViewer ? 1 : 0);
    }

    private static ProjectDto ToProjectDto(Project project, bool hasViewer, IssuesSummaryDto summary) =>
        new(
            Id: project.Id,
            Name: project.Name,
            GitHubUrl: project.GitHubUrl,
            LocalPath: project.LocalPath,
            Category: project.Category,
            Description: project.Description,
            Position: project.Position,
            HasViewer: hasViewer,
            OpenCount: summary.Open,
            InProgressCount: summary.InProgress,
            CompletedCount: summary.Completed,
            TotalCount: summary.Total,
            RemainingEffortDays: summary.RemainingEffortDays);

    private static (string Status, string Label) NormalizeStatus(string? raw)
    {
        var cleaned = (raw ?? string.Empty).Trim().ToLowerInvariant();
        if (cleaned.Contains("complete") || cleaned == "done" || cleaned == "closed" || cleaned.StartsWith("done ", StringComparison.Ordinal))
        {
            return ("completed", "Completed");
        }

        if (cleaned.Contains("progress") || cleaned == "active" || cleaned == "doing")
        {
            return ("in-progress", "In progress");
        }

        return ("open", "Open");
    }

    private static string NormalizeStatusFilter(string raw) => raw.Trim().ToLowerInvariant() switch
    {
        "done" or "closed" or "completed" => "completed",
        "in progress" or "in-progress" or "inprogress" or "active" => "in-progress",
        _ => "open",
    };

    private static string NormalizeType(string? rawType, string title, string fileName)
    {
        var cleaned = (rawType ?? string.Empty).Trim().ToLowerInvariant();
        if (cleaned.Contains("epic"))
        {
            return "Epic";
        }

        if (cleaned.Contains("bug"))
        {
            return "Bug";
        }

        if (cleaned.Contains("task"))
        {
            return "Task";
        }

        if (cleaned.Contains("slice"))
        {
            return "Slice";
        }

        if (fileName.Contains("-epic-", StringComparison.OrdinalIgnoreCase)
            || title.StartsWith("Epic", StringComparison.OrdinalIgnoreCase))
        {
            return "Epic";
        }

        return "Slice";
    }

    private static string CleanJourney(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return string.Empty;
        }

        var trimmed = raw.Trim();
        return string.Equals(trimmed, "n/a", StringComparison.OrdinalIgnoreCase) ? string.Empty : trimmed;
    }

    private static double ParseEffort(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return 0;
        }

        var match = NumberValueRegex().Match(raw);
        if (!match.Success)
        {
            return 0;
        }

        return double.TryParse(match.Groups[1].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var val)
            ? val
            : 0;
    }

    private static List<string> ParseDependencies(string? rawDependsOn, string[] lines)
    {
        var seen = new HashSet<string>(StringComparer.Ordinal);
        var list = new List<string>();

        void AddRefs(string? source)
        {
            if (string.IsNullOrWhiteSpace(source))
            {
                return;
            }

            if (string.Equals(source.Trim(), "none", StringComparison.OrdinalIgnoreCase))
            {
                return;
            }

            foreach (Match m in IssueRefRegex().Matches(source))
            {
                var num = NormalizeNumber(m.Groups[1].Value);
                if (seen.Add(num))
                {
                    list.Add(num);
                }
            }
        }

        AddRefs(rawDependsOn);

        // Also scan a `## Dependencies` section if present.
        var inDeps = false;
        foreach (var rawLine in lines)
        {
            var line = rawLine.Trim();
            if (line.StartsWith("## ", StringComparison.Ordinal))
            {
                inDeps = line.Equals("## Dependencies", StringComparison.OrdinalIgnoreCase);
                continue;
            }

            if (!inDeps)
            {
                continue;
            }

            if (line.StartsWith("- ", StringComparison.Ordinal) || line.StartsWith("* ", StringComparison.Ordinal))
            {
                AddRefs(line);
                // Also match markdown links like [002 — Title](002-foo.md)
                var linkMatch = Regex.Match(line, @"\(\s*0*(\d+)-[^)]+\.md\s*\)");
                if (linkMatch.Success)
                {
                    var num = NormalizeNumber(linkMatch.Groups[1].Value);
                    if (seen.Add(num))
                    {
                        list.Add(num);
                    }
                }
            }
        }

        return list;
    }

    private static (int Checked, int Total) CountCheckboxes(string[] lines)
    {
        var inFence = false;
        var checkedCount = 0;
        var total = 0;

        foreach (var line in lines)
        {
            if (FenceRegex().IsMatch(line))
            {
                inFence = !inFence;
                continue;
            }

            if (inFence)
            {
                continue;
            }

            var match = CheckboxRegex().Match(line);
            if (!match.Success)
            {
                continue;
            }

            total++;
            if (match.Groups[1].Value.Equals("x", StringComparison.OrdinalIgnoreCase))
            {
                checkedCount++;
            }
        }

        return (checkedCount, total);
    }

    private static string? ExtractFirstHeading(string content)
    {
        foreach (var raw in content.Split('\n'))
        {
            var line = raw.Trim();
            if (line.StartsWith("# ", StringComparison.Ordinal))
            {
                return line[2..].Trim();
            }
        }

        return null;
    }

    private static string NormalizeNumber(string raw)
    {
        if (int.TryParse(raw, NumberStyles.Integer, CultureInfo.InvariantCulture, out var parsed))
        {
            return parsed.ToString("D3", CultureInfo.InvariantCulture);
        }

        return raw.PadLeft(3, '0');
    }

    private static int ParseNumberNumeric(string num) =>
        int.TryParse(num, NumberStyles.Integer, CultureInfo.InvariantCulture, out var val) ? val : 0;

    private static int StatusRank(string status) => status switch
    {
        "in-progress" => 0,
        "open" => 1,
        _ => 2,
    };

    private static bool IsWithinDirectory(string candidatePath, string rootDir)
    {
        var normalizedRoot = Path.TrimEndingDirectorySeparator(Path.GetFullPath(rootDir));
        var normalizedCandidate = Path.GetFullPath(candidatePath);
        return string.Equals(normalizedCandidate, normalizedRoot, StringComparison.Ordinal)
            || normalizedCandidate.StartsWith(normalizedRoot + Path.DirectorySeparatorChar, StringComparison.Ordinal);
    }

    private static string ResolveFinalPath(string path)
    {
        try
        {
            if (Directory.Exists(path))
            {
                var info = Directory.ResolveLinkTarget(path, returnFinalTarget: true);
                return info is not null ? Path.GetFullPath(info.FullName) : Path.GetFullPath(path);
            }

            if (File.Exists(path))
            {
                var info = File.ResolveLinkTarget(path, returnFinalTarget: true);
                return info is not null ? Path.GetFullPath(info.FullName) : Path.GetFullPath(path);
            }
        }
        catch
        {
            // Fall back to canonical GetFullPath below.
        }

        return Path.GetFullPath(path);
    }

    private sealed record ParsedIssue(
        string ProjectId,
        string ProjectName,
        string Number,
        int NumberNumeric,
        string FileName,
        string Title,
        string Status,
        string StatusLabel,
        string Type,
        string Journey,
        double EffortDays,
        List<string> DependsOn,
        string? Epic,
        int CheckedCount,
        int TotalChecks,
        string Content);
}
