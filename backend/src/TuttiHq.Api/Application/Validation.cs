namespace TuttiHq.Api.Application;

/// <summary>Collects field-level validation errors and converts them into RFC 7807 ValidationProblemDetails (L2-032).</summary>
public sealed class ValidationErrors
{
    private readonly Dictionary<string, List<string>> _errors = new(StringComparer.Ordinal);

    public bool HasErrors => _errors.Count > 0;

    public void Add(string field, string message)
    {
        if (!_errors.TryGetValue(field, out var list))
        {
            list = [];
            _errors[field] = list;
        }

        list.Add(message);
    }

    /// <summary>Trims and validates a text input. Returns the normalized value, or null when invalid.</summary>
    public string? Text(string field, string? raw, int min, int max, string label)
    {
        var value = (raw ?? string.Empty).Trim();
        if (TextRules.HasForbiddenControlCharacters(value))
        {
            Add(field, $"{label} contains unsupported control characters.");
            return null;
        }

        if (value.Length < min)
        {
            Add(field, min <= 1 ? $"{label} is required." : $"{label} must be at least {min} characters.");
            return null;
        }

        if (value.Length > max)
        {
            Add(field, $"{label} must be {max} characters or fewer.");
            return null;
        }

        return value;
    }

    public IDictionary<string, string[]> ToDictionary() =>
        _errors.ToDictionary(kv => kv.Key, kv => kv.Value.ToArray(), StringComparer.Ordinal);

    public IResult ToResult() =>
        Results.ValidationProblem(ToDictionary(), title: "One or more validation errors occurred.");

    public static IResult Single(string field, string message)
    {
        var errors = new ValidationErrors();
        errors.Add(field, message);
        return errors.ToResult();
    }
}

public static class TextRules
{
    /// <summary>Control characters other than \n, \r and \t are rejected.</summary>
    public static bool HasForbiddenControlCharacters(string value)
    {
        foreach (var c in value)
        {
            if (char.IsControl(c) && c is not ('\n' or '\r' or '\t'))
            {
                return true;
            }
        }

        return false;
    }

    public static bool HasAnyControlCharacters(string value) => value.Any(char.IsControl);
}

public static class Ids
{
    public static string New(string prefix) => $"{prefix}-{Guid.NewGuid():N}"[..(prefix.Length + 13)];
}

public static class Problems
{
    public const string UntrustedFolderType = "https://tutti-hq/problems/untrusted-folder";

    public static IResult NotFound(string what) =>
        Results.Problem(statusCode: StatusCodes.Status404NotFound, title: $"{what} not found.");

    public static IResult Conflict(string detail) =>
        Results.Problem(statusCode: StatusCodes.Status409Conflict, title: "The request conflicts with the current workspace state.", detail: detail);

    public static IResult UntrustedFolder(string detail) =>
        Results.Problem(statusCode: StatusCodes.Status403Forbidden, title: "Folder is not trusted.", detail: detail, type: UntrustedFolderType);
}

public static class Clock
{
    public static string Iso(DateTime utc) =>
        DateTime.SpecifyKind(utc, DateTimeKind.Utc).ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", System.Globalization.CultureInfo.InvariantCulture);
}
