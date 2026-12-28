// Traces to: L2-002, L2-029, L2-033, L2-034, L2-039
using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class WorkspaceSettingsTests
{
    [Fact]
    public async Task Add_trusted_folder_persists_canonical_path_audits_and_allows_validation()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        const string folder = @"C:\projects\client-app";
        var addRes = await client.PostAsJsonAsync("/api/settings/trusted-folders", new { path = folder });
        Assert.Equal(HttpStatusCode.Created, addRes.StatusCode);

        var added = await addRes.Content.ReadFromJsonAsync<TrustedFoldersResponse>();
        Assert.NotNull(added);
        Assert.Contains(folder, added.TrustedFolders);

        var snapshot = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snapshot);
        Assert.Contains(folder, snapshot.Settings.TrustedFolders);

        var validateRes = await client.PostAsJsonAsync("/api/folders/validate", new { path = folder });
        Assert.Equal(HttpStatusCode.OK, validateRes.StatusCode);

        await factory.WithDbAsync(async db =>
        {
            Assert.True(await db.AuditEvents.AnyAsync(e =>
                e.Operator == AuditLogService.OperatorName
                && e.ActionType == "trusted-folder.add"
                && e.TargetId == folder
                && e.Outcome == "success"));
        });
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(@"relative\folder")]
    [InlineData(@"C:\projects\tutti-hq\..\..\Windows")]
    [InlineData(@"C:\Windows")]
    [InlineData(@"/etc")]
    [InlineData(@"\\.\C:\")]
    [InlineData(@"c:\projects\tutti-hq")] // duplicate (case-insensitive)
    public async Task Add_trusted_folder_rejects_invalid_traversal_system_and_duplicate_paths(string invalidPath)
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var before = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(before);

        var res = await client.PostAsJsonAsync("/api/settings/trusted-folders", new { path = invalidPath });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal("application/problem+json", res.Content.Headers.ContentType?.MediaType);

        var after = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(after);
        Assert.Equal(before.Settings.TrustedFolders, after.Settings.TrustedFolders);

        await factory.WithDbAsync(async db =>
        {
            Assert.True(await db.AuditEvents.AnyAsync(e =>
                e.ActionType == "trusted-folder.add"
                && e.Outcome == "rejected"));
        });
    }

    [Fact]
    public async Task Remove_trusted_folder_persists_audits_and_blocks_subsequent_validation_and_chat_sends()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        const string folder = @"C:\consulting\northstar-api";
        var removeRes = await client.DeleteAsync($"/api/settings/trusted-folders?path={Uri.EscapeDataString(folder)}");
        Assert.Equal(HttpStatusCode.OK, removeRes.StatusCode);

        var removed = await removeRes.Content.ReadFromJsonAsync<TrustedFoldersResponse>();
        Assert.NotNull(removed);
        Assert.DoesNotContain(folder, removed.TrustedFolders);

        var validateRes = await client.PostAsJsonAsync("/api/folders/validate", new { path = folder });
        Assert.Equal(HttpStatusCode.Forbidden, validateRes.StatusCode);

        var chatRes = await client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "tutti-bot",
            text = "List files",
            folder,
        });
        Assert.Equal(HttpStatusCode.Forbidden, chatRes.StatusCode);

        await factory.WithDbAsync(async db =>
        {
            Assert.True(await db.AuditEvents.AnyAsync(e =>
                e.Operator == AuditLogService.OperatorName
                && e.ActionType == "trusted-folder.remove"
                && e.TargetId == folder
                && e.Outcome == "success"));
        });
    }

    [Fact]
    public async Task Set_theme_persists_light_and_dark_and_rejects_invalid_values()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var darkRes = await client.PutAsJsonAsync("/api/settings/theme", new { theme = "dark" });
        Assert.Equal(HttpStatusCode.OK, darkRes.StatusCode);

        var snapshot = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snapshot);
        Assert.Equal("dark", snapshot.Settings.Theme);

        var lightRes = await client.PutAsJsonAsync("/api/settings/theme", new { theme = "light" });
        Assert.Equal(HttpStatusCode.OK, lightRes.StatusCode);

        var badRes = await client.PutAsJsonAsync("/api/settings/theme", new { theme = "neon" });
        Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);
    }
}
