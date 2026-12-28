using Microsoft.AspNetCore.Http.Features;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Application;

/// <summary>Chat attachment hardening: size limits, extension + MIME allowlist, executable rejection (L2-023, L2-032).</summary>
public sealed class UploadService(TuttiHqDbContext db, TuttiHqPaths paths, TimeProvider timeProvider, ILogger<UploadService> logger)
{
    public const long MaxFileBytes = 25L * 1024 * 1024;
    public const long MaxRequestFileBytes = 100L * 1024 * 1024;

    /// <summary>Hard transport limit (file payload + multipart overhead). Larger bodies are rejected with 400 before buffering.</summary>
    public const long MaxRequestBodyBytes = MaxRequestFileBytes + (2L * 1024 * 1024);

    public const int MaxFilesPerRequest = 20;

    public static readonly IReadOnlySet<string> ExecutableExtensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        ".exe", ".bat", ".cmd", ".ps1", ".sh", ".dll", ".msi", ".com", ".scr",
        ".vbs", ".js.exe", ".jar", ".app", ".bin", ".cpl", ".msp", ".psm1", ".wsf", ".hta", ".lnk", ".reg",
    };

    private static readonly IReadOnlyDictionary<string, string> KindByExtension = BuildKinds();

    private static readonly string[] AllowedMimePrefixes =
    [
        "image/", "text/", "application/json", "application/pdf", "application/octet-stream",
        "application/vnd.openxmlformats-officedocument.", "application/vnd.ms-excel", "application/vnd.ms-powerpoint",
        "application/msword", "application/rtf", "application/xml", "application/yaml", "application/x-yaml",
        "application/javascript", "application/x-javascript", "application/typescript", "application/x-typescript",
        "video/mp2t", "application/x-python", "application/x-python-code",
    ];

    private static readonly HashSet<string> ExecutableMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/x-msdownload", "application/x-msdos-program", "application/x-dosexec", "application/x-executable",
        "application/x-sh", "application/x-shellscript", "application/x-bat", "application/x-msi", "application/x-ms-installer",
        "application/vnd.microsoft.portable-executable", "application/x-mach-binary", "application/x-elf",
    };

    public static string? ClassifyExtension(string extension) =>
        KindByExtension.TryGetValue(extension, out var kind) ? kind : null;

    public static string FormatSize(long bytes)
    {
        var culture = System.Globalization.CultureInfo.InvariantCulture;
        if (bytes < 1024)
        {
            return $"{bytes} B";
        }

        if (bytes < 1024 * 1024)
        {
            return string.Format(culture, "{0:0.0} KB", bytes / 1024.0);
        }

        return string.Format(culture, "{0:0.0} MB", bytes / (1024.0 * 1024.0));
    }

    public async Task<IResult> UploadAsync(HttpRequest request, CancellationToken ct)
    {
        if (!request.HasFormContentType || request.ContentType?.StartsWith("multipart/form-data", StringComparison.OrdinalIgnoreCase) != true)
        {
            return ValidationErrors.Single("files", "Upload files as multipart/form-data using the 'files' field.");
        }

        if (request.ContentLength is > MaxRequestBodyBytes)
        {
            return TooLarge();
        }

        IFormCollection form;
        try
        {
            var sizeFeature = request.HttpContext.Features.Get<IHttpMaxRequestBodySizeFeature>();
            if (sizeFeature is { IsReadOnly: false })
            {
                sizeFeature.MaxRequestBodySize = MaxRequestBodyBytes;
            }

            form = await request.ReadFormAsync(new FormOptions { MultipartBodyLengthLimit = MaxRequestBodyBytes }, ct);
        }
        catch (BadHttpRequestException)
        {
            return TooLarge();
        }
        catch (InvalidDataException)
        {
            return TooLarge();
        }

        var files = form.Files.GetFiles("files");
        if (files.Count == 0)
        {
            files = form.Files;
        }

        var errors = new ValidationErrors();
        if (files.Count == 0)
        {
            errors.Add("files", "Attach at least one file.");
            return errors.ToResult();
        }

        if (files.Count > MaxFilesPerRequest)
        {
            errors.Add("files", $"Attach at most {MaxFilesPerRequest} files at a time.");
            return errors.ToResult();
        }

        var accepted = new List<(IFormFile File, string Name, string Kind)>();
        long total = 0;
        foreach (var file in files)
        {
            var name = SanitizeFileName(file.FileName);
            if (name.Length == 0)
            {
                errors.Add("files", "Each file needs a valid name.");
                continue;
            }

            var extension = Path.GetExtension(name).ToLowerInvariant();
            if (ExecutableExtensions.Contains(extension))
            {
                errors.Add("files", $"{name}: executable files are not allowed.");
                continue;
            }

            var kind = ClassifyExtension(extension);
            if (kind is null)
            {
                errors.Add("files", $"{name}: file type {(extension.Length == 0 ? "(none)" : extension)} is not supported.");
                continue;
            }

            if (file.Length > MaxFileBytes)
            {
                errors.Add("files", $"{name} exceeds the 25 MB per-file limit.");
                continue;
            }

            var contentType = (file.ContentType ?? string.Empty).Split(';')[0].Trim();
            if (ExecutableMimeTypes.Contains(contentType))
            {
                errors.Add("files", $"{name}: executable content is not allowed.");
                continue;
            }

            if (contentType.Length > 0 && !AllowedMimePrefixes.Any(p => contentType.StartsWith(p, StringComparison.OrdinalIgnoreCase)))
            {
                errors.Add("files", $"{name}: content type {contentType} is not allowed.");
                continue;
            }

            if (await LooksExecutableAsync(file, ct))
            {
                errors.Add("files", $"{name}: executable content is not allowed.");
                continue;
            }

            total += file.Length;
            accepted.Add((file, name, kind));
        }

        if (total > MaxRequestFileBytes)
        {
            errors.Add("files", "Attachments must total 100 MB or less per message.");
        }

        if (errors.HasErrors)
        {
            logger.LogWarning("Rejected upload of {Count} file(s)", files.Count);
            return errors.ToResult();
        }

        Directory.CreateDirectory(paths.UploadsPath);
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var stored = new List<UploadedFile>();
        foreach (var (file, name, kind) in accepted)
        {
            var id = Ids.New("file");
            var storedName = id + ".upload";
            var target = Path.Combine(paths.UploadsPath, storedName);
            await using (var output = new FileStream(target, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                await file.CopyToAsync(output, ct);
            }

            stored.Add(new UploadedFile
            {
                Id = id,
                Name = name,
                Size = file.Length,
                SizeLabel = FormatSize(file.Length),
                Kind = kind,
                ContentType = (file.ContentType ?? string.Empty).Split(';')[0].Trim(),
                StoredFileName = storedName,
                UploadedAtUtc = now,
            });
        }

        db.Uploads.AddRange(stored);
        await db.SaveChangesAsync(ct);
        return Results.Json(stored.Select(s => s.ToFileRef()).ToList(), statusCode: StatusCodes.Status201Created);
    }

    private static IResult TooLarge() =>
        ValidationErrors.Single("files", "Attachments must be 25 MB or less per file and 100 MB or less per message.");

    private static string SanitizeFileName(string? raw)
    {
        var value = raw ?? string.Empty;
        var lastSeparator = value.LastIndexOfAny(['/', '\\']);
        if (lastSeparator >= 0)
        {
            value = value[(lastSeparator + 1)..];
        }

        value = new string(value.Where(c => !char.IsControl(c)).ToArray()).Trim();
        return value.Length > 255 ? value[..255] : value;
    }

    private static async Task<bool> LooksExecutableAsync(IFormFile file, CancellationToken ct)
    {
        if (file.Length < 2)
        {
            return false;
        }

        var header = new byte[4];
        await using var stream = file.OpenReadStream();
        var read = await stream.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, ct);
        var isPe = read >= 2 && header[0] == (byte)'M' && header[1] == (byte)'Z';
        var isElf = read >= 4 && header[0] == 0x7F && header[1] == (byte)'E' && header[2] == (byte)'L' && header[3] == (byte)'F';
        return isPe || isElf;
    }

    private static Dictionary<string, string> BuildKinds()
    {
        var kinds = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var e in new[] { ".png", ".jpg", ".jpeg", ".webp", ".raw", ".cr3", ".arw" })
        {
            kinds[e] = "image";
        }

        foreach (var e in new[] { ".ts", ".tsx", ".js", ".py", ".cs", ".json", ".md" })
        {
            kinds[e] = "code";
        }

        foreach (var e in new[] { ".csv", ".xlsx", ".pdf" })
        {
            kinds[e] = "data";
        }

        foreach (var e in new[] { ".txt", ".doc", ".docx", ".rtf", ".pptx", ".log", ".xml", ".yaml", ".yml", ".html" })
        {
            kinds[e] = "doc";
        }

        return kinds;
    }
}
