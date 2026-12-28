// Traces to: L2-022, L2-023, L2-024, L2-026, L2-029, L2-032, L2-033, L2-040
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class ChatSecurityAndAgentsTests
{
    [Theory]
    [InlineData("tutti-bot", "Tutti Bot")]
    [InlineData("atlas", "Atlas")]
    [InlineData("luma", "Luma")]
    [InlineData("clara", "Clara")]
    [InlineData("nora", "Nora")]
    [InlineData("penn", "Penn")]
    [InlineData("vera", "Vera")]
    [InlineData("milo", "Milo")]
    public async Task Simulated_engine_responds_deterministically_for_all_eight_agents(string agentId, string expectedName)
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var res = await client.PostAsJsonAsync("/api/conversations", new { agentId, text = "Give me a quick status check." });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var conv = await res.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(conv);
        Assert.Equal(2, conv.Messages.Count);
        Assert.Contains(expectedName, conv.Messages[1].Text);
    }

    [Fact]
    public async Task Oversize_chat_message_returns_400()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();
        var res = await client.PostAsJsonAsync("/api/conversations", new { agentId = "tutti-bot", text = new string('a', 32001) });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Upload_classifies_files_and_rejects_executables()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        using var good = new MultipartFormDataContent();
        var md = new ByteArrayContent("# Notes"u8.ToArray());
        md.Headers.ContentType = new MediaTypeHeaderValue("text/markdown");
        good.Add(md, "files", "architecture-notes.md");

        var img = new ByteArrayContent([1, 2, 3, 4]);
        img.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
        good.Add(img, "files", "studio-select.jpg");

        var uploadRes = await client.PostAsync("/api/uploads", good);
        Assert.Equal(HttpStatusCode.Created, uploadRes.StatusCode);
        var files = await uploadRes.Content.ReadFromJsonAsync<List<FileRefDto>>();
        Assert.NotNull(files);
        Assert.Equal("code", files.Single(f => f.Name == "architecture-notes.md").Kind);
        Assert.Equal("image", files.Single(f => f.Name == "studio-select.jpg").Kind);

        // Acknowledge files + folder in simulated reply
        var convRes = await client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "atlas",
            text = "Check these",
            folder = @"C:\projects\tutti-hq",
            fileIds = files.Select(f => f.Id).ToArray()
        });
        Assert.Equal(HttpStatusCode.Created, convRes.StatusCode);
        var conv = await convRes.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.Contains(@"C:\projects\tutti-hq", conv!.Messages[1].Text);
        Assert.Contains("architecture-notes.md", conv.Messages[1].Text);

        // Executable rejected -> 400
        using var bad = new MultipartFormDataContent();
        bad.Add(new ByteArrayContent([1, 2]), "files", "malware.exe");
        var badRes = await client.PostAsync("/api/uploads", bad);
        Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);
    }

    // Traces to: L2-032
    [Theory]
    [InlineData("payload.exe")]
    [InlineData("script.bat")]
    [InlineData("run.ps1")]
    [InlineData("cmd.cmd")]
    [InlineData("install.sh")]
    [InlineData("lib.dll")]
    public async Task Upload_rejects_all_blocked_executable_extensions_with_400(string filename)
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        using var form = new MultipartFormDataContent();
        form.Add(new ByteArrayContent([1, 2, 3, 4]), "files", filename);
        var res = await client.PostAsync("/api/uploads", form);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    // Traces to: L2-032
    [Fact]
    public async Task Upload_rejects_single_file_over_25mb_with_400()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        using var form = new MultipartFormDataContent();
        var content = new ByteArrayContent(new byte[(25 * 1024 * 1024) + 1]);
        content.Headers.ContentType = new MediaTypeHeaderValue("text/plain");
        form.Add(content, "files", "huge-notes.txt");

        var res = await client.PostAsync("/api/uploads", form);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    // Traces to: L2-032
    [Fact]
    public async Task Upload_rejects_combined_message_over_100mb_with_400()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        using var form = new MultipartFormDataContent();
        for (var i = 0; i < 5; i++)
        {
            var chunk = new ByteArrayContent(new byte[21 * 1024 * 1024]);
            chunk.Headers.ContentType = new MediaTypeHeaderValue("text/plain");
            form.Add(chunk, "files", $"part-{i}.txt");
        }

        var res = await client.PostAsync("/api/uploads", form);
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    // Traces to: L2-040
    [Fact]
    public async Task Atlas_reply_acknowledges_file_count_and_names_for_retry_ts_and_trace_json_and_persists_messages()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        using var form = new MultipartFormDataContent();
        var ts = new ByteArrayContent("export const retry = () => true;"u8.ToArray());
        ts.Headers.ContentType = new MediaTypeHeaderValue("text/plain");
        form.Add(ts, "files", "retry.ts");

        var json = new ByteArrayContent("{\"ok\":true}"u8.ToArray());
        json.Headers.ContentType = new MediaTypeHeaderValue("application/json");
        form.Add(json, "files", "trace.json");

        var uploadRes = await client.PostAsync("/api/uploads", form);
        Assert.Equal(HttpStatusCode.Created, uploadRes.StatusCode);
        var files = await uploadRes.Content.ReadFromJsonAsync<List<FileRefDto>>();
        Assert.NotNull(files);
        Assert.Equal(2, files.Count);
        Assert.All(files, f => Assert.Equal("code", f.Kind));

        var convRes = await client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "atlas",
            text = "",
            fileIds = files.Select(f => f.Id).ToArray()
        });
        Assert.Equal(HttpStatusCode.Created, convRes.StatusCode);
        var conv = await convRes.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.NotNull(conv);
        Assert.Equal(2, conv.Messages.Count);
        Assert.Contains("2 attached file(s)", conv.Messages[1].Text);
        Assert.Contains("retry.ts", conv.Messages[1].Text);
        Assert.Contains("trace.json", conv.Messages[1].Text);

        await factory.WithDbAsync(async db =>
        {
            var persisted = await db.Conversations.Include(c => c.Messages).SingleOrDefaultAsync(c => c.Id == conv.Id);
            Assert.NotNull(persisted);
            Assert.Equal(2, persisted!.Messages.Count);
        });
    }

    [Fact]
    public async Task Folder_traversal_is_forbidden_and_audited_and_removed_folder_blocks_send()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var traversal = await client.PostAsJsonAsync("/api/folders/validate", new { path = @"C:\projects\tutti-hq\..\..\Windows\System32" });
        Assert.Equal(HttpStatusCode.Forbidden, traversal.StatusCode);

        await factory.WithDbAsync(async db =>
        {
            Assert.True(await db.AuditEvents.AnyAsync(e => e.ActionType == "folder.rejected"));
        });

        var addFolder = await client.PostAsJsonAsync("/api/settings/trusted-folders", new { path = @"C:\projects\client-app" });
        Assert.Equal(HttpStatusCode.Created, addFolder.StatusCode);

        var ok = await client.PostAsJsonAsync("/api/folders/validate", new { path = @"C:\projects\client-app" });
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);

        var rem = await client.DeleteAsync($"/api/settings/trusted-folders?path={Uri.EscapeDataString(@"C:\projects\client-app")}");
        Assert.Equal(HttpStatusCode.OK, rem.StatusCode);

        var blockedSend = await client.PostAsJsonAsync("/api/conversations", new
        {
            agentId = "atlas",
            text = "Still there?",
            folder = @"C:\projects\client-app"
        });
        Assert.Equal(HttpStatusCode.Forbidden, blockedSend.StatusCode);
    }

    [Fact]
    public async Task Custom_agent_creation_derives_initials_and_responds_with_specialty()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var create = await client.PostAsJsonAsync("/api/agents", new
        {
            name = "Theo",
            specialty = "Client Proposals",
            domain = "Software Consulting"
        });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var agent = await create.Content.ReadFromJsonAsync<AgentDto>();
        Assert.Equal("TH", agent?.Initials);
        Assert.Equal("ready", agent?.Status);

        var conv = await client.PostAsJsonAsync("/api/conversations", new { agentId = agent!.Id, text = "Draft intro" });
        Assert.Equal(HttpStatusCode.Created, conv.StatusCode);
        var c = await conv.Content.ReadFromJsonAsync<ConversationDto>();
        Assert.Contains("Theo", c!.Messages[1].Text);
        Assert.Contains("Client Proposals", c.Messages[1].Text);
    }
}
