// Traces to: L2-017, L2-039, L2-040
using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class ScheduledWorkApiTests
{
    [Fact]
    public async Task Seeded_scheduled_jobs_match_expected_titles_agents_and_cadences()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var snap = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snap);
        Assert.Collection(
            snap.ScheduledJobs,
            j =>
            {
                Assert.Equal("j1", j.Id);
                Assert.Equal("Morning standup brief", j.Title);
                Assert.Equal("Tutti Bot", j.AgentName);
                Assert.Equal("Weekdays 08:30", j.Cadence);
                Assert.False(j.Paused);
                Assert.False(j.Running);
            },
            j =>
            {
                Assert.Equal("j2", j.Id);
                Assert.Equal("Dependency & security audit", j.Title);
                Assert.Equal("Atlas", j.AgentName);
                Assert.Equal("Every 6h", j.Cadence);
                Assert.False(j.Paused);
                Assert.False(j.Running);
            },
            j =>
            {
                Assert.Equal("j3", j.Id);
                Assert.Equal("NAS photo backup verify", j.Title);
                Assert.Equal("Milo", j.AgentName);
                Assert.Equal("Daily 22:00", j.Cadence);
                Assert.False(j.Paused);
                Assert.False(j.Running);
            });
    }

    [Fact]
    public async Task Run_pause_and_resume_persist_state_and_write_structured_audit_records()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        // Run j1 -> Running = true
        var run = await client.PostAsync("/api/scheduled-jobs/j1/run", null);
        Assert.Equal(HttpStatusCode.OK, run.StatusCode);
        var runningJob = await run.Content.ReadFromJsonAsync<ScheduledJobDto>();
        Assert.NotNull(runningJob);
        Assert.True(runningJob.Running);
        Assert.False(runningJob.Paused);

        var afterRun = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.True(afterRun!.ScheduledJobs.Single(j => j.Id == "j1").Running);

        // Pause j1 -> Paused = true, Running = false
        var pause = await client.PutAsJsonAsync("/api/scheduled-jobs/j1/paused", new { paused = true });
        Assert.Equal(HttpStatusCode.OK, pause.StatusCode);
        var pausedJob = await pause.Content.ReadFromJsonAsync<ScheduledJobDto>();
        Assert.NotNull(pausedJob);
        Assert.True(pausedJob.Paused);
        Assert.False(pausedJob.Running);

        var afterPause = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        var j1Paused = afterPause!.ScheduledJobs.Single(j => j.Id == "j1");
        Assert.True(j1Paused.Paused);
        Assert.False(j1Paused.Running);

        // Resume j1 -> Paused = false
        var resume = await client.PutAsJsonAsync("/api/scheduled-jobs/j1/paused", new { paused = false });
        Assert.Equal(HttpStatusCode.OK, resume.StatusCode);
        var resumedJob = await resume.Content.ReadFromJsonAsync<ScheduledJobDto>();
        Assert.NotNull(resumedJob);
        Assert.False(resumedJob.Paused);

        var afterResume = await client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.False(afterResume!.ScheduledJobs.Single(j => j.Id == "j1").Paused);

        // Verify append-only audit trail
        await factory.WithDbAsync(async db =>
        {
            var events = await db.AuditEvents
                .Where(e => e.TargetId == "j1")
                .OrderBy(e => e.Id)
                .Select(e => new { e.ActionType, e.Outcome })
                .ToListAsync();

            Assert.Contains(events, e => e.ActionType == "scheduled-job.run" && e.Outcome == "started");
            Assert.Contains(events, e => e.ActionType == "scheduled-job.pause" && e.Outcome == "paused");
            Assert.Contains(events, e => e.ActionType == "scheduled-job.resume" && e.Outcome == "resumed");
        });
    }

    [Fact]
    public async Task Scheduled_job_endpoints_return_problem_details_for_missing_job_and_invalid_body()
    {
        using var factory = new TuttiHqFactory();
        var client = factory.CreateClient();

        var missingRun = await client.PostAsync("/api/scheduled-jobs/does-not-exist/run", null);
        Assert.Equal(HttpStatusCode.NotFound, missingRun.StatusCode);

        var missingPause = await client.PutAsJsonAsync("/api/scheduled-jobs/does-not-exist/paused", new { paused = true });
        Assert.Equal(HttpStatusCode.NotFound, missingPause.StatusCode);

        var invalidPause = await client.PutAsJsonAsync("/api/scheduled-jobs/j1/paused", new { });
        Assert.Equal(HttpStatusCode.BadRequest, invalidPause.StatusCode);
    }
}
