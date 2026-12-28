namespace TuttiHq.Api.Application;

public enum PathStyle
{
    /// <summary>Drive-letter path such as <c>C:\projects\tutti-hq</c>.</summary>
    Windows,

    /// <summary>UNC network share such as <c>\\nas\photos</c>.</summary>
    Unc,

    /// <summary>POSIX absolute path such as <c>/home/quinn/projects</c>.</summary>
    Posix,
}

/// <summary>An absolute path normalized independently of the host OS.</summary>
public sealed record NormalizedPath(string Value, PathStyle Style, IReadOnlyList<string> Segments)
{
    private StringComparison Comparison => Style == PathStyle.Posix ? StringComparison.Ordinal : StringComparison.OrdinalIgnoreCase;

    /// <summary>True when this path equals <paramref name="root"/> or is nested beneath it.</summary>
    public bool IsWithin(NormalizedPath root)
    {
        if (Style != root.Style || root.Segments.Count > Segments.Count)
        {
            return false;
        }

        for (var i = 0; i < root.Segments.Count; i++)
        {
            if (!string.Equals(Segments[i], root.Segments[i], Comparison))
            {
                return false;
            }
        }

        return true;
    }

    public bool IsSameAs(NormalizedPath other) => IsWithin(other) && other.IsWithin(this);
}

public sealed record PathParseResult(NormalizedPath? Path, string? Error, bool IsTraversal, bool IsDevicePath)
{
    public static PathParseResult Fail(string error) => new(null, error, false, false);
}

/// <summary>
/// Deterministic, OS-independent normalizer: drive-letter paths with backslashes are treated as Windows paths even when the
/// server runs on Linux/macOS, so trusted-folder decisions are identical everywhere (L2-033).
/// </summary>
public static class PathNormalizer
{
    public const int MaxLength = 260;

    private static readonly char[] Separators = ['\\', '/'];
    private static readonly char[] InvalidWindowsSegmentChars = ['<', '>', '"', '|', '?', '*', ':'];

    private static readonly HashSet<string> WindowsSystemDirectories = new(StringComparer.OrdinalIgnoreCase)
    {
        "Windows", "Program Files", "Program Files (x86)", "ProgramData", "System Volume Information", "$Recycle.Bin",
        "Recovery", "Boot", "PerfLogs",
    };

    private static readonly HashSet<string> PosixSystemDirectories = new(StringComparer.OrdinalIgnoreCase)
    {
        "etc", "System", "bin", "sbin", "usr", "boot", "dev", "proc", "sys", "var", "lib", "lib32", "lib64", "root",
        "Library", "private", "run", "snap", "cores",
    };

    public static PathParseResult Parse(string? raw)
    {
        var input = raw?.Trim() ?? string.Empty;
        if (input.Length == 0)
        {
            return PathParseResult.Fail("Folder path is required.");
        }

        if (input.Length > MaxLength)
        {
            return PathParseResult.Fail($"Folder path must be {MaxLength} characters or fewer.");
        }

        if (TextRules.HasAnyControlCharacters(input))
        {
            return PathParseResult.Fail("Folder path contains unsupported control characters.");
        }

        PathStyle style;
        string rest;
        string? drive = null;
        if (input.Length >= 3 && char.IsAsciiLetter(input[0]) && input[1] == ':' && input[2] is '\\' or '/')
        {
            style = PathStyle.Windows;
            drive = $"{char.ToUpperInvariant(input[0])}:";
            rest = input[3..];
        }
        else if (input.StartsWith(@"\\", StringComparison.Ordinal) || input.StartsWith("//", StringComparison.Ordinal))
        {
            style = PathStyle.Unc;
            rest = input[2..];
        }
        else if (input[0] == '/')
        {
            style = PathStyle.Posix;
            rest = input[1..];
        }
        else
        {
            return PathParseResult.Fail(@"Folder path must be absolute (for example C:\projects\client-app).");
        }

        var segments = new List<string>();
        if (drive is not null)
        {
            segments.Add(drive);
        }

        var traversal = false;
        var rawSegments = rest.Split(Separators, StringSplitOptions.RemoveEmptyEntries);
        for (var i = 0; i < rawSegments.Length; i++)
        {
            var segment = rawSegments[i];
            if (style == PathStyle.Unc && i == 0 && segment is "?" or ".")
            {
                return new PathParseResult(null, "Device paths are not allowed.", false, true);
            }

            if (segment == ".")
            {
                continue;
            }

            var trimmed = segment.Trim();
            if (trimmed.Length >= 2 && trimmed.All(c => c == '.'))
            {
                traversal = true;
                segments.Add(trimmed);
                continue;
            }

            if (style != PathStyle.Posix)
            {
                if (segment.IndexOfAny(InvalidWindowsSegmentChars) >= 0)
                {
                    return PathParseResult.Fail("Folder path contains characters that are not allowed.");
                }

                // Windows ignores trailing dots and spaces ("C:\Windows. " == "C:\Windows").
                segment = segment.TrimEnd('.', ' ');
                if (segment.Length == 0)
                {
                    return PathParseResult.Fail("Folder path contains an empty segment.");
                }
            }

            segments.Add(segment);
        }

        if (style == PathStyle.Unc && segments.Count < 2)
        {
            return PathParseResult.Fail("Network paths must include a server and share name.");
        }

        var value = style switch
        {
            PathStyle.Windows => segments[0] + "\\" + string.Join('\\', segments.Skip(1)),
            PathStyle.Unc => @"\\" + string.Join('\\', segments),
            _ => "/" + string.Join('/', segments),
        };

        return new PathParseResult(new NormalizedPath(value, style, segments), null, traversal, false);
    }

    /// <summary>System directories (and whole drive/filesystem roots) are never trusted or agent-accessible.</summary>
    public static bool IsSystemPath(NormalizedPath path) => path.Style switch
    {
        PathStyle.Windows => path.Segments.Count == 1 || WindowsSystemDirectories.Contains(path.Segments[1]),
        PathStyle.Posix => path.Segments.Count == 0 || PosixSystemDirectories.Contains(path.Segments[0]),
        PathStyle.Unc => path.Segments[1].EndsWith('$'),
        _ => true,
    };
}
