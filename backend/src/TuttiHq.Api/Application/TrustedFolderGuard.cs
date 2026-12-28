namespace TuttiHq.Api.Application;

public enum FolderDecisionKind
{
    Allowed,
    Invalid,
    Forbidden,
}

public sealed record FolderDecision(FolderDecisionKind Kind, string? CanonicalPath, string? Message)
{
    public static FolderDecision Allow(string path) => new(FolderDecisionKind.Allowed, path, null);

    public static FolderDecision Invalid(string message) => new(FolderDecisionKind.Invalid, null, message);

    public static FolderDecision Forbid(string message) => new(FolderDecisionKind.Forbidden, null, message);
}

/// <summary>
/// Enforces the Trusted filesystem folders allowlist: canonicalization, traversal, system directory, UNC and
/// symlink/junction escape checks (L2-024, L2-029, L2-033).
/// </summary>
public sealed class TrustedFolderGuard
{
    private const int MaxLinkHops = 40;

    /// <summary>Validates a working folder for an agent run against the current allowlist.</summary>
    public FolderDecision Validate(string? raw, IEnumerable<string> trustedFolders)
    {
        var parsed = PathNormalizer.Parse(raw);
        if (parsed.IsDevicePath)
        {
            return FolderDecision.Forbid("Device paths are never accessible to agents.");
        }

        if (parsed.Path is null)
        {
            return FolderDecision.Invalid(parsed.Error ?? "Folder path is invalid.");
        }

        if (parsed.IsTraversal)
        {
            return FolderDecision.Forbid("Path traversal ('..') is not allowed.");
        }

        var path = parsed.Path;
        if (PathNormalizer.IsSystemPath(path))
        {
            return FolderDecision.Forbid("System directories are never accessible to agents.");
        }

        var roots = trustedFolders
            .Select(PathNormalizer.Parse)
            .Where(r => r.Path is not null && !r.IsTraversal)
            .Select(r => r.Path!)
            .ToList();

        if (!roots.Any(path.IsWithin))
        {
            return FolderDecision.Forbid($"{path.Value} is outside the trusted filesystem folders.");
        }

        if (IsNative(path))
        {
            string fullPath;
            try
            {
                fullPath = Path.GetFullPath(path.Value);
            }
            catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException)
            {
                return FolderDecision.Invalid("Folder path is not a valid path.");
            }

            var realPath = ResolveRealPath(fullPath);
            if (realPath is null)
            {
                return FolderDecision.Forbid("Folder path contains a symbolic link loop.");
            }

            if (!string.Equals(realPath, fullPath, StringComparison.OrdinalIgnoreCase))
            {
                var real = PathNormalizer.Parse(realPath).Path;
                var realRoots = roots
                    .Where(IsNative)
                    .Select(r => ResolveRealPath(Path.GetFullPath(r.Value)))
                    .Where(r => r is not null)
                    .Select(r => PathNormalizer.Parse(r).Path)
                    .Where(r => r is not null)
                    .Select(r => r!)
                    .ToList();

                var contained = real is not null && (roots.Any(real.IsWithin) || realRoots.Any(real.IsWithin));
                if (!contained)
                {
                    return FolderDecision.Forbid("Folder resolves through a symbolic link to a location outside the trusted filesystem folders.");
                }
            }
        }

        return FolderDecision.Allow(path.Value);
    }

    /// <summary>Validates a folder the operator wants to add to the allowlist (L2-029): absolute, no '..', not a system dir, not a duplicate.</summary>
    public FolderDecision ValidateNewTrustedFolder(string? raw, IEnumerable<string> existing)
    {
        var parsed = PathNormalizer.Parse(raw);
        if (parsed.IsDevicePath)
        {
            return FolderDecision.Invalid("Device paths cannot be trusted.");
        }

        if (parsed.Path is null)
        {
            return FolderDecision.Invalid(parsed.Error ?? "Folder path is invalid.");
        }

        if (parsed.IsTraversal)
        {
            return FolderDecision.Invalid("Folder path must not contain '..' segments.");
        }

        if (PathNormalizer.IsSystemPath(parsed.Path))
        {
            return FolderDecision.Invalid("System directories cannot be trusted.");
        }

        foreach (var folder in existing)
        {
            var other = PathNormalizer.Parse(folder).Path;
            if (other is not null && other.IsSameAs(parsed.Path))
            {
                return FolderDecision.Invalid("That folder is already trusted.");
            }
        }

        return FolderDecision.Allow(parsed.Path.Value);
    }

    private static bool IsNative(NormalizedPath path) =>
        OperatingSystem.IsWindows() ? path.Style == PathStyle.Windows : path.Style == PathStyle.Posix;

    /// <summary>Walks the path from its root, following symlinks/junctions on any existing ancestor. Returns null on link loops.</summary>
    internal static string? ResolveRealPath(string fullPath)
    {
        var root = Path.GetPathRoot(fullPath);
        if (string.IsNullOrEmpty(root))
        {
            return fullPath;
        }

        var segments = fullPath[root.Length..].Split(
            [Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar], StringSplitOptions.RemoveEmptyEntries);
        var current = root;
        var hops = 0;
        var exists = true;

        foreach (var segment in segments)
        {
            current = Path.Combine(current, segment);
            if (!exists)
            {
                continue;
            }

            while (true)
            {
                FileSystemInfo info = new DirectoryInfo(current);
                if (!info.Exists)
                {
                    var file = new FileInfo(current);
                    if (!file.Exists)
                    {
                        exists = false;
                        break;
                    }

                    info = file;
                }

                string? target;
                try
                {
                    target = info.LinkTarget;
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
                {
                    target = null;
                }

                if (string.IsNullOrEmpty(target))
                {
                    break;
                }

                if (++hops > MaxLinkHops)
                {
                    return null;
                }

                if (target.StartsWith(@"\??\", StringComparison.Ordinal))
                {
                    target = target[4..];
                }

                var parent = Path.GetDirectoryName(current) ?? root;
                current = Path.GetFullPath(Path.IsPathRooted(target) ? target : Path.Combine(parent, target));
            }
        }

        return current;
    }
}
