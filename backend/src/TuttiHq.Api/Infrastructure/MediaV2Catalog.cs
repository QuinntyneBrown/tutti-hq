using System.Data;
using Microsoft.EntityFrameworkCore;

namespace TuttiHq.Api.Infrastructure;

/// <summary>
/// Idempotent SQLite column upgrades for Documents v2 (Summary, KeyFactsJson, FilePath, DeletedAtUtc)
/// and Videos v2 (ChaptersJson, LastChapterId) so existing databases upgrade cleanly on startup.
/// </summary>
public static class MediaV2Catalog
{
    public static async Task EnsureDocumentsSchemaAsync(TuttiHqDbContext db, CancellationToken ct = default)
    {
        var cols = await GetColumnsAsync(db, "Documents", ct);
        await EnsureColumnAsync(db, cols, "Documents", "Summary", "TEXT NOT NULL DEFAULT ''", ct);
        await EnsureColumnAsync(db, cols, "Documents", "KeyFactsJson", "TEXT NOT NULL DEFAULT '[]'", ct);
        await EnsureColumnAsync(db, cols, "Documents", "FilePath", "TEXT NOT NULL DEFAULT ''", ct);
        await EnsureColumnAsync(db, cols, "Documents", "DeletedAtUtc", "TEXT NULL", ct);
    }

    public static async Task EnsureVideosSchemaAsync(TuttiHqDbContext db, CancellationToken ct = default)
    {
        var cols = await GetColumnsAsync(db, "Videos", ct);
        await EnsureColumnAsync(db, cols, "Videos", "ChaptersJson", "TEXT NOT NULL DEFAULT '[]'", ct);
        await EnsureColumnAsync(db, cols, "Videos", "LastChapterId", "TEXT NULL", ct);
    }

    private static async Task<HashSet<string>> GetColumnsAsync(TuttiHqDbContext db, string table, CancellationToken ct)
    {
        var result = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var conn = db.Database.GetDbConnection();
        var shouldClose = conn.State != ConnectionState.Open;
        if (shouldClose)
        {
            await conn.OpenAsync(ct);
        }

        try
        {
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = $"PRAGMA table_info(\"{table}\");";
            await using var reader = await cmd.ExecuteReaderAsync(ct);
            while (await reader.ReadAsync(ct))
            {
                result.Add(reader.GetString(1));
            }
        }
        finally
        {
            if (shouldClose)
            {
                await conn.CloseAsync();
            }
        }

        return result;
    }

    private static async Task EnsureColumnAsync(
        TuttiHqDbContext db,
        HashSet<string> existing,
        string table,
        string column,
        string definition,
        CancellationToken ct)
    {
        if (existing.Contains(column))
        {
            return;
        }

        var sql = $"ALTER TABLE \"{table}\" ADD COLUMN \"{column}\" {definition};";
        await db.Database.ExecuteSqlRawAsync(sql, ct);
        existing.Add(column);
    }
}
