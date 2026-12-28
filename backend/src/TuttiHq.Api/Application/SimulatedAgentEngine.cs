using System.Text;

namespace TuttiHq.Api.Application;

public sealed record AgentPersonaInput(string Id, string Name, string Specialty, string Domain, bool Custom);

/// <summary>
/// Deterministic simulated specialist replies with zero network access (L2-040). Reply format:
/// <c>{name} · {specialty}: {persona line}{folder note}{file note} Next step: {step}.</c>
/// </summary>
public sealed class SimulatedAgentEngine
{
    private sealed record Persona(string Line, string[] Steps);

    private static readonly IReadOnlyDictionary<string, Persona> SeededPersonas = new Dictionary<string, Persona>(StringComparer.Ordinal)
    {
        ["tutti-bot"] = new(
            "I'm coordinating this across HQ — routing work to the right specialists, meetings, and scheduled jobs.",
            [
                "I'll route the follow-ups to the right specialists and hold anything that needs your sign-off",
                "I'll fold this into your morning briefing and flag any blockers across HQ",
                "I'll queue the work on the HQ schedule and report back once every handoff lands",
            ]),
        ["atlas"] = new(
            "I'm looking at this through an architecture and code review lens — PR checks, test coverage, and technical risk.",
            [
                "I'll review the diff and run the PR checks before anything merges",
                "I'll map the architecture impact and capture the risks in the tech spec",
                "I'll extend the test suite to cover the edge cases first",
            ]),
        ["luma"] = new(
            "I'm treating this as photography production — shoots, lighting, and client galleries.",
            [
                "I'll draft the shot list and lighting map for the next shoot",
                "I'll prep the client gallery delivery notes and print-store link",
                "I'll check the gear checklist and card backups before the session",
            ]),
        ["clara"] = new(
            "I'm handling this as part of the family and household plan for Vanessa, Olivia, and Makayla.",
            [
                "I'll add it to the family calendar and set reminders",
                "I'll sync the household shopping list and group it by store",
                "I'll draft a weekend plan the whole family can review together",
            ]),
        ["nora"] = new(
            "I'm approaching this through your training and meal plan — workouts, protein targets, and recovery.",
            [
                "I'll adjust this week's training block around your schedule",
                "I'll build high-protein family meals and push the ingredients to Shopping",
                "I'll review sleep and recovery trends before your next session",
            ]),
        ["penn"] = new(
            "I'm running the numbers on cashflow, tax reserves, and savings.",
            [
                "I'll reconcile the invoices and update the tax reserve set-aside",
                "I'll tag the expenses against the consulting and photography P&L",
                "I'll check the savings rate against the quarterly target",
            ]),
        ["vera"] = new(
            "I'm framing this as a research brief — benchmarks, comparisons, and written analysis.",
            [
                "I'll gather benchmarks and summarize the trade-offs in a short brief",
                "I'll compare the options and draft a recommendation",
                "I'll pull the supporting sources into the research notes",
            ]),
        ["milo"] = new(
            "I'm treating this as an ops and automation task — schedules, backups, and release gates.",
            [
                "I'll wire it into a scheduled job and log the run in the audit trail",
                "I'll verify backups and release gates before the next run",
                "I'll run the workspace hygiene checks and report any drift",
            ]),
    };

    public string Reply(AgentPersonaInput agent, string text, IReadOnlyList<string> fileNames, string? folder)
    {
        var persona = !agent.Custom && SeededPersonas.TryGetValue(agent.Id, out var seeded) ? seeded : CustomPersona(agent);

        var reply = new StringBuilder();
        reply.Append(agent.Name).Append(" · ").Append(agent.Specialty).Append(": ").Append(persona.Line);

        if (!string.IsNullOrEmpty(folder))
        {
            reply.Append(" Working inside ").Append(folder).Append('.');
        }

        if (fileNames.Count > 0)
        {
            reply.Append(" Reviewed ").Append(fileNames.Count).Append(" attached file(s): ")
                .Append(string.Join(", ", fileNames)).Append('.');
        }

        var step = persona.Steps[(int)(StableHash(text) % (uint)persona.Steps.Length)];
        reply.Append(" Next step: ").Append(step).Append('.');
        return reply.ToString();
    }

    /// <summary>FNV-1a 32-bit hash over UTF-8 bytes: stable across processes and platforms.</summary>
    public static uint StableHash(string value)
    {
        const uint offset = 2166136261;
        const uint prime = 16777619;
        var hash = offset;
        foreach (var b in Encoding.UTF8.GetBytes(value))
        {
            hash ^= b;
            hash *= prime;
        }

        return hash;
    }

    private static Persona CustomPersona(AgentPersonaInput agent) => new(
        $"I'm focused on {agent.Specialty} for {agent.Domain}.",
        [
            $"I'll outline a first pass on {agent.Specialty}",
            $"I'll gather the context I need from {agent.Domain}",
            "I'll draft a short plan and check it with you",
        ]);
}
