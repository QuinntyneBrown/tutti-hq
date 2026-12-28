using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Infrastructure;

/// <summary>Seeds the canonical Magic Patterns dataset (components/data.ts) into an empty store (L2-041).</summary>
public static class MagicPatternsDataSeeder
{
    public static async Task<bool> SeedAsync(TuttiHqDbContext db, DateTime utcNow, CancellationToken cancellationToken = default)
    {
        if (await db.Settings.AnyAsync(cancellationToken))
        {
            return false;
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        db.Settings.Add(new WorkspaceSettings { Id = 1, Theme = "light", DefaultDashboardId = "dash-hq" });
        db.TrustedFolders.AddRange(
            new TrustedFolder { Path = @"C:\projects\tutti-hq", Position = 0 },
            new TrustedFolder { Path = @"C:\consulting\northstar-api", Position = 1 },
            new TrustedFolder { Path = @"C:\photos\2026-chen-family", Position = 2 },
            new TrustedFolder { Path = @"C:\Users\quinn\Documents\LifeStack", Position = 3 });

        db.Dashboards.AddRange(Dashboards());
        db.Meetings.AddRange(Meetings());
        db.Approvals.AddRange(Approvals());
        db.ScheduledJobs.AddRange(Jobs());
        db.Telemetry.AddRange(
            new TelemetryMetric { Label = "Consulting", Value = "32.5 hrs", Position = 0 },
            new TelemetryMetric { Label = "Photography", Value = "3 shoots", Position = 1 },
            new TelemetryMetric { Label = "Savings rate", Value = "34.2%", Position = 2 });

        var (areas, areaTasks) = LifeAreas();
        db.LifeAreas.AddRange(areas);
        db.Tasks.AddRange(areaTasks);

        var (members, memberTasks) = FamilyMembers();
        db.FamilyMembers.AddRange(members);
        db.Tasks.AddRange(memberTasks);

        db.Agents.AddRange(Agents());
        db.Conversations.AddRange(Conversations(utcNow));
        db.Documents.AddRange(Documents());
        db.Videos.AddRange(Videos());

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return true;
    }

    private static DashboardCard Card(string id, string kind, string title, int colSpan, int position, string? noteBody = null) =>
        new() { Id = id, Kind = kind, Title = title, ColSpan = colSpan, Position = position, NoteBody = noteBody };

    private static IEnumerable<Dashboard> Dashboards() =>
    [
        new Dashboard
        {
            Id = "dash-hq", Name = "Daily HQ", Position = 0,
            Cards =
            [
                Card("c-quick", "quick-chat", "Ask Tutti Bot", 12, 0),
                Card("c-meetings", "meetings", "Meetings", 7, 1),
                Card("c-approvals", "approvals", "Needs your sign-off", 5, 2),
                Card("c-scheduled", "scheduled", "Scheduled work", 7, 3),
                Card("c-life", "life-pulse", "Life Stack pulse", 5, 4),
            ],
        },
        new Dashboard
        {
            Id = "dash-consulting", Name = "Consulting Command", Position = 1,
            Cards =
            [
                Card("cc-metrics", "metrics", "Consulting telemetry", 12, 0),
                Card("cc-meetings", "meetings", "Client & architecture meetings", 6, 1),
                Card("cc-approvals", "approvals", "PR & deploy approvals", 6, 2),
                Card("cc-agents", "agents", "Consulting agents", 12, 3),
            ],
        },
        new Dashboard
        {
            Id = "dash-photo", Name = "Photo Side Hustle", Position = 2,
            Cards =
            [
                Card("cp-note", "note", "This week’s studio focus", 6, 0,
                    "Deliver Chen family 65-photo gallery by Wednesday evening. Confirm golden-hour parking & reflectors for Saturday’s Morales session at Scarborough Bluffs."),
                Card("cp-life", "life-pulse", "Connected Life Stack", 6, 1),
                Card("cp-scheduled", "scheduled", "Automated backups & reminders", 12, 2),
            ],
        },
    ];

    private static IEnumerable<Meeting> Meetings() =>
    [
        new Meeting
        {
            Id = "m1", Title = "Morning architecture triage", Time = "12:40", Participants = ["Atlas", "Vera"],
            LeadAgentId = "atlas", Live = true,
            JoinPrompt = "Joining Morning architecture triage — summarize the retry cap decision.", Position = 0,
        },
        new Meeting
        {
            Id = "m2", Title = "Release readiness check", Time = "14:00", Participants = ["Tutti Bot", "Milo"],
            LeadAgentId = "tutti-bot", Live = false, Position = 1,
        },
    ];

    private static IEnumerable<Approval> Approvals() =>
    [
        new Approval
        {
            Id = "ap-1", AgentName = "Atlas", Meta = "PR #418", Title = "Merge PR #418 into main",
            Detail = "Retry backoff for dead-letter queue · 42/42 checks green.", Position = 0,
        },
        new Approval
        {
            Id = "ap-2", AgentName = "Penn", Meta = "Dec 31", Title = "Transfer $4,620 to Q4 tax reserve",
            Detail = "28% set-aside from Dec consulting and photography invoices.", Position = 1,
        },
    ];

    private static IEnumerable<ScheduledJob> Jobs() =>
    [
        new ScheduledJob { Id = "j1", Title = "Morning standup brief", AgentName = "Tutti Bot", Cadence = "Weekdays 08:30", Position = 0 },
        new ScheduledJob { Id = "j2", Title = "Dependency & security audit", AgentName = "Atlas", Cadence = "Every 6h", Position = 1 },
        new ScheduledJob { Id = "j3", Title = "NAS photo backup verify", AgentName = "Milo", Cadence = "Daily 22:00", Position = 2 },
    ];

    private static WorkspaceTask Task(string ownerKind, string ownerId, int order, string id, string text, bool done, string? due) =>
        new() { Id = id, OwnerKind = ownerKind, OwnerId = ownerId, SortOrder = order, Text = text, Done = done, Due = due };

    private static (List<LifeArea> Areas, List<WorkspaceTask> Tasks) LifeAreas()
    {
        var areas = new List<LifeArea>();
        var tasks = new List<WorkspaceTask>();

        void Add(LifeArea area, params (string Id, string Text, bool Done, string Due)[] items)
        {
            area.Position = areas.Count;
            areas.Add(area);
            for (var i = 0; i < items.Length; i++)
            {
                tasks.Add(Task(TaskOwnerKinds.LifeArea, area.Id, i, items[i].Id, items[i].Text, items[i].Done, items[i].Due));
            }
        }

        Add(new LifeArea
        {
            Id = "wife-and-kids", Name = "Wife and Kids",
            Tagline = "Family rhythm, date nights, school events, and shared plans", Category = "Family", AgentId = "clara",
            HighlightLabel = "This weekend", HighlightValue = "Skating + Sunday brunch",
            NextMilestone = "Anniversary dinner booking · Jan 14",
            QuickPrompts =
            [
                "Suggest 3 Saturday family outings for Vanessa, Olivia (10), and Makayla (6)",
                "Draft a shared weekend plan and packing list",
            ],
        },
            ("wk1", "Confirm babysitter for Friday date night with Vanessa", true, "Done"),
            ("wk2", "Check skates & winter gear for Olivia and Makayla", false, "Thu"),
            ("wk3", "Plan March Break family cabin trip options", false, "Next wk"));

        Add(new LifeArea
        {
            Id = "projects", Name = "Projects",
            Tagline = "Open-source GitHub repositories & issues", Category = "Open Source", AgentId = "atlas",
            HighlightLabel = "Active repositories", HighlightValue = "8 projects",
            NextMilestone = "Browse aggregate & per-project issues",
            QuickPrompts =
            [
                "Summarize open slices across the Tutti repositories",
                "Highlight blocked issues waiting on earlier dependencies",
            ],
        });

        Add(new LifeArea
        {
            Id = "photography", Name = "Photography",
            Tagline = "Professional side hustle — bookings, culling, editing & client galleries", Category = "Side hustle", AgentId = "luma",
            HighlightLabel = "Active bookings", HighlightValue = "3 shoots · 1 gallery due",
            NextMilestone = "Deliver Chen family golden-hour gallery · Wed",
            QuickPrompts =
            [
                "Write a warm gallery delivery email with print store link",
                "Build a golden-hour shot list for an outdoor family session",
            ],
        },
            ("ph1", "Export 65 web + print selects for Chen gallery", false, "Wed"),
            ("ph2", "Send location map & wardrobe guide to Morales studio shoot", false, "Fri"),
            ("ph3", "Back up CFexpress cards to NAS & offsite archive", true, "Done"));

        Add(new LifeArea
        {
            Id = "software-consulting", Name = "Software Consulting",
            Tagline = "Professional career — client architecture, delivery, PRs & retainers", Category = "Career", AgentId = "atlas",
            HighlightLabel = "Billable this week", HighlightValue = "32.5 / 36 hrs",
            NextMilestone = "Architecture review with Northstar Eng · Thu 14:00",
            QuickPrompts =
            [
                "Draft an executive weekly status update from recent commits",
                "Review SOW milestones and identify scope risks",
            ],
        },
            ("sc1", "Finalize PR #418 dead-letter queue retry backoff", false, "Today"),
            ("sc2", "Send Q1 retainer renewal SOW to Northstar VP Eng", false, "Thu"),
            ("sc3", "Publish migration runbook for event-bus cutover", true, "Done"));

        Add(new LifeArea
        {
            Id = "health", Name = "Health",
            Tagline = "Strength, indoor cycling, sleep recovery, and checkups", Category = "Vitality", AgentId = "nora",
            HighlightLabel = "Weekly training", HighlightValue = "4 / 5 sessions",
            NextMilestone = "Zone 2 45-min spin ride · Tomorrow 06:30",
            QuickPrompts =
            [
                "Adjust this week’s workouts around Thursday travel",
                "Summarize my last 14 days of sleep and recovery trends",
            ],
        },
            ("hl1", "Complete 45-min Zone 2 cycling block", false, "Tomorrow"),
            ("hl2", "Book annual dental & bloodwork checkup", false, "Jan 5"),
            ("hl3", "15-min evening mobility & shoulder stretch", true, "Done"));

        Add(new LifeArea
        {
            Id = "nutrition", Name = "Nutrition",
            Tagline = "Meal prep, protein targets, family dinners, and hydration", Category = "Fuel", AgentId = "nora",
            HighlightLabel = "Today’s target", HighlightValue = "165g protein · 2.4L water",
            NextMilestone = "Sunday batch prep · Salmon bowls & roasted greens",
            QuickPrompts =
            [
                "Generate 4 25-minute family dinners with high protein",
                "Turn this week’s meal plan into a grouped grocery list",
            ],
        },
            ("nu1", "Plan 5 kid-friendly high-protein weeknight dinners", false, "Sun"),
            ("nu2", "Prep overnight oats & chia jars for Mon–Wed", true, "Done"),
            ("nu3", "Sync grocery ingredients to Shopping list", false, "Sat"));

        Add(new LifeArea
        {
            Id = "shopping", Name = "Shopping",
            Tagline = "Groceries, household restocks, and photography/desk gear", Category = "Logistics", AgentId = "clara",
            HighlightLabel = "Open items", HighlightValue = "7 items · 2 stores",
            NextMilestone = "Costco + Farmers Market run · Saturday morning",
            QuickPrompts =
            [
                "Group my shopping list by store aisle for a quick run",
                "Compare prices on ProGrade V90 SD cards",
            ],
        },
            ("sh1", "Groceries: wild salmon, berries, Greek yogurt, sourdough", false, "Sat"),
            ("sh2", "Household: espresso beans, dishwasher pods, mittens for Makayla & Olivia", false, "Sat"),
            ("sh3", "Photo kit: 2× 128GB V90 SD cards & collapsible diffuser", false, "Next wk"));

        Add(new LifeArea
        {
            Id = "finance-and-saving", Name = "Finance and Saving",
            Tagline = "Consulting cashflow, tax reserves, side-hustle P&L & long-term savings", Category = "Wealth", AgentId = "penn",
            HighlightLabel = "Savings rate (Q4)", HighlightValue = "34.2% · On target",
            NextMilestone = "Quarterly HST & corporate tax reserve transfer · Dec 31",
            QuickPrompts =
            [
                "Calculate Q4 tax set-aside from consulting + photography revenue",
                "Audit recurring software subscriptions for unused tools",
            ],
        },
            ("fn1", "Move 28% of Dec consulting invoice into tax reserve", false, "Dec 31"),
            ("fn2", "Categorize Q4 photography lens & software expenses", false, "Jan 3"),
            ("fn3", "Verify automated RESP & index fund contributions", true, "Done"));

        return (areas, tasks);
    }

    private static (List<FamilyMember> Members, List<WorkspaceTask> Tasks) FamilyMembers()
    {
        var members = new List<FamilyMember>();
        var tasks = new List<WorkspaceTask>();

        void Add(FamilyMember member, params (string Id, string Text, bool Done, string Due)[] items)
        {
            member.Position = members.Count;
            members.Add(member);
            for (var i = 0; i < items.Length; i++)
            {
                tasks.Add(Task(TaskOwnerKinds.FamilyMember, member.Id, i, items[i].Id, items[i].Text, items[i].Done, items[i].Due));
            }
        }

        Add(new FamilyMember
        {
            Id = "vanessa-brown", Name = "Vanessa Brown", RoleLabel = "Wife", ShortMeta = "Wife", Initials = "VB", Tint = "#B84A39",
            AgentId = "clara", HighlightLabel = "Next up", HighlightValue = "Friday date night · 19:30",
            NextMilestone = "Anniversary dinner booking · Jan 14",
            QuickPrompts =
            [
                "Suggest 3 intimate Toronto dinner spots for our Jan 14 anniversary",
                "Draft a relaxed Sunday brunch and skating plan with Vanessa",
            ],
        },
            ("vb1", "Confirm babysitter for Friday date night", true, "Done"),
            ("vb2", "Finalize anniversary dinner reservation for Jan 14", false, "Wed"),
            ("vb3", "Review March Break cabin shortlist together", false, "Sun"));

        Add(new FamilyMember
        {
            Id = "olivia-brown", Name = "Olivia Brown", RoleLabel = "Daughter · 10 years old", ShortMeta = "10", Age = 10,
            Initials = "OB", Tint = "#3D5A6C", AgentId = "clara", HighlightLabel = "This week",
            HighlightValue = "Skating + winter reading", NextMilestone = "Winter term returns · Jan 4",
            QuickPrompts =
            [
                "Recommend 5 chapter books for a curious 10-year-old",
                "Plan a Saturday father-daughter morning outing for Olivia",
            ],
        },
            ("ob1", "Check skates & winter gloves before Saturday rink session", false, "Fri"),
            ("ob2", "Pick next chapter book series for winter break reading", false, "Thu"),
            ("ob3", "Confirm January after-school activity schedule", true, "Done"));

        Add(new FamilyMember
        {
            Id = "makayla-brown", Name = "Makayla Brown", RoleLabel = "Daughter · 6 years old", ShortMeta = "6", Age = 6,
            Initials = "MB", Tint = "#1E7A56", AgentId = "clara", HighlightLabel = "This week",
            HighlightValue = "Learn-to-skate + crafts", NextMilestone = "Winter term returns · Jan 4",
            QuickPrompts =
            [
                "Suggest 5 creative rainy-day craft ideas for a 6-year-old",
                "Build a kid-friendly skating and hot chocolate morning plan for Makayla",
            ],
        },
            ("mb1", "Pick up waterproof mittens before Saturday skating", false, "Fri"),
            ("mb2", "Set up winter break art & craft kit", false, "Tomorrow"),
            ("mb3", "RSVP to January weekend playdate", true, "Done"));

        return (members, tasks);
    }

    private static IEnumerable<Agent> Agents() =>
    [
        new Agent
        {
            Id = "tutti-bot", Name = "Tutti Bot", Specialty = "Chief Coordinator", Domain = "All of HQ", Status = "active",
            Bio = "Primary orchestrator across meetings, chats, scheduled work, and your entire Life Stack.",
            Activity = "Routing morning updates and holding 2 approvals.",
            Capabilities = ["Multi-agent handoff", "Meetings", "Schedules", "Workspace memory"],
            Initials = "TB", Tint = "#E8432A", Position = 0,
        },
        new Agent
        {
            Id = "atlas", Name = "Atlas", Specialty = "Principal Software Architect", Domain = "Software Consulting", Status = "in-meeting",
            Bio = "Handles architecture reviews, codebases, PR checks, test suites, and technical SOWs.",
            Activity = "Verifying PR #418 retry backoff tests.",
            Capabilities = ["Filesystem folders", "Code review", "PR & CI checks", "Tech specs"],
            Initials = "AT", Tint = "#24344D", Position = 1,
        },
        new Agent
        {
            Id = "luma", Name = "Luma", Specialty = "Photography Producer", Domain = "Photography", Status = "active",
            Bio = "Manages client shoot schedules, lighting maps, gallery delivery copy, and gear checklists.",
            Activity = "Preparing Chen family gallery delivery notes.",
            Capabilities = ["Shoot maps", "Client comms", "Gallery checklists", "Pricing quotes"],
            Initials = "LM", Tint = "#7A3E2D", Position = 2,
        },
        new Agent
        {
            Id = "clara", Name = "Clara", Specialty = "Family & Household Coordinator", Domain = "Wife and Kids · Shopping", Status = "ready",
            Bio = "Keeps family calendars for Vanessa, Olivia, and Makayla, weekend outings, travel logistics, and household shopping tidy.",
            Activity = "Ready for weekend itinerary & grocery sync.",
            Capabilities = ["Family planning", "Shopping lists", "Reminders", "Travel briefs"],
            Initials = "CL", Tint = "#3D5A6C", Position = 3,
        },
        new Agent
        {
            Id = "nora", Name = "Nora", Specialty = "Health & Nutrition Coach", Domain = "Health · Nutrition", Status = "ready",
            Bio = "Plans cycling/strength blocks, high-protein family meals, and recovery tracking.",
            Activity = "Synced Sunday batch-prep menu.",
            Capabilities = ["Training plans", "Meal prep", "Macro checks", "Grocery handoff"],
            Initials = "NR", Tint = "#1E7A56", Position = 4,
        },
        new Agent
        {
            Id = "penn", Name = "Penn", Specialty = "Finance & Tax Analyst", Domain = "Finance and Saving", Status = "active",
            Bio = "Tracks consulting invoices, photography P&L, tax set-asides, and savings milestones.",
            Activity = "Drafting Q4 tax reserve reconciliation.",
            Capabilities = ["Cashflow", "Expense tagging", "Tax reserves", "Subscription audit"],
            Initials = "PN", Tint = "#4B3E66", Position = 5,
        },
        new Agent
        {
            Id = "vera", Name = "Vera", Specialty = "Research & Strategy Lead", Domain = "Software Consulting", Status = "in-meeting",
            Bio = "Synthesizes benchmarks, market research, technical comparisons, and written briefs.",
            Activity = "In Morning architecture triage.",
            Capabilities = ["Deep research", "Benchmarks", "Document drafting", "Competitive analysis"],
            Initials = "VR", Tint = "#5A4336", Position = 6,
        },
        new Agent
        {
            Id = "milo", Name = "Milo", Specialty = "Ops & Automation Engineer", Domain = "Scheduled Work", Status = "ready",
            Bio = "Runs recurring jobs, repo hygiene, backups, and release readiness checks on schedule.",
            Activity = "Standing by for 09:00 workspace hygiene run.",
            Capabilities = ["Cron schedules", "Backups", "Release gates", "Audit logs"],
            Initials = "ML", Tint = "#255243", Position = 7,
        },
    ];

    private static ChatMessage Msg(string id, int seq, string sender, string? agentId, string text, string time, string? folder = null) =>
        new() { Id = id, Sequence = seq, Sender = sender, AgentId = agentId, Text = text, Time = time, Folder = folder };

    private static IEnumerable<Conversation> Conversations(DateTime utcNow)
    {
        // Seeded canonical Magic Patterns v2 conversations ordered newest-first (rec-1 .. rec-4).
        DateTime At(int index) => utcNow.AddMinutes(-10 * (index + 1));

        return
        [
            new Conversation
            {
                Id = "rec-1", Title = "PR #418 dead-letter retry backoff", AgentId = "atlas", Time = "08:18",
                Folder = @"C:\projects\tutti-hq", LifeArea = "software-consulting", UpdatedAtUtc = At(0),
                Messages =
                [
                    Msg("r1-m1", 0, "user", null,
                        "Verify PR #418 dead-letter retry backoff and check if anything touches the scheduler runner.", "08:16", @"C:\projects\tutti-hq"),
                    Msg("r1-m2", 1, "agent", "atlas",
                        "Only exponential backoff and dead-letter tagging changed (+148 / −32 across 3 files). Scheduler queue topology is untouched and all 42 tests pass.",
                        "08:16"),
                    Msg("r1-m3", 2, "user", null,
                        "Draft a 3-bullet merge note for Northstar VP Eng.", "08:18", @"C:\projects\tutti-hq"),
                    Msg("r1-m4", 3, "agent", "atlas",
                        "• Caps retry storms at 5 attempts with jittered backoff (250ms → 16s).\n• Routes poisoned payloads to dlq.orders.v2 with correlation IDs intact.\n• Zero schema or scheduler changes; ready for production cutover.",
                        "08:18"),
                ],
            },
            new Conversation
            {
                Id = "rec-2", Title = "Chen family 65 selects & delivery", AgentId = "luma", Time = "Yesterday",
                Folder = @"C:\photos\2026-chen-family", LifeArea = "photography", UpdatedAtUtc = At(1),
                Messages =
                [
                    Msg("r2-m1", 0, "agent", "luma",
                        "I reviewed the 65 final selects and drafted the delivery note with mobile gallery access + print-credit expiry. Ready whenever you want to tweak the tone.",
                        "Yesterday"),
                ],
            },
            new Conversation
            {
                Id = "rec-3", Title = "Q4 tax reserve calculation ($4,620)", AgentId = "penn", Time = "Dec 26",
                LifeArea = "finance-and-saving", UpdatedAtUtc = At(2),
                Messages =
                [
                    Msg("r3-m1", 0, "agent", "penn",
                        "Based on December invoices and 3 photography shoots, transferring $4,620 to the tax reserve keeps Q4 fully funded with a 34.2% net savings rate.",
                        "Dec 26"),
                ],
            },
            new Conversation
            {
                Id = "rec-4", Title = "Weeknight high-protein dinners", AgentId = "nora", Time = "Dec 25",
                LifeArea = "nutrition", UpdatedAtUtc = At(3),
                Messages =
                [
                    Msg("r4-m1", 0, "agent", "nora",
                        "Put together 5 25-minute dinners (sheet-pan salmon, turkey taco bowls, lemon herb chicken) and pushed the missing ingredients to Shopping.",
                        "Dec 25"),
                ],
            },
        ];
    }

    private static IEnumerable<Document> Documents() =>
    [
        new Document
        {
            Id = "doc-1", Title = "Northstar Q1 Advisory Retainer SOW", Domain = "Consulting", Agent = "Atlas",
            Updated = "2h ago", Type = "SOW",
            Excerpt = "36 hr/wk principal architecture retainer covering event-bus cutover, dead-letter observability, and weekly engineering triage.",
            Summary = "36 hr/wk principal architecture retainer covering event-bus cutover, dead-letter observability, and weekly engineering triage.",
            KeyFactsJson = "[\"Rate: $200/hr · Cap: 36 hrs/wk\",\"Term: Jan 1 – Mar 31, 2027\"]",
            FilePath = @"C:\consulting\northstar-api\docs\SOW-2027-Q1.md", Position = 0,
        },
        new Document
        {
            Id = "doc-2", Title = "Dead-Letter Queue Retry Topology Recap", Domain = "Consulting", Agent = "Vera",
            Updated = "45m ago", Type = "Recap",
            Excerpt = "Queue topology benchmarks comparing Option A, B, and C with jittered backoff retry-cap decision log.",
            Summary = "Benchmark recap approving exponential retry backoff (250ms to 16s) with correlation IDs intact and zero scheduler changes.",
            KeyFactsJson = "[\"42/42 regression checks green\",\"Max attempts: 5 before dlq.orders.v2\"]",
            FilePath = @"C:\projects\tutti-hq\docs\decisions\dlq-retry-cap.md", Position = 1,
        },
        new Document
        {
            Id = "doc-3", Title = "Scarborough Bluffs Golden-Hour Shoot Map", Domain = "Photography", Agent = "Luma",
            Updated = "Yesterday", Type = "Shoot Guide",
            Excerpt = "6 numbered shooting spots, 85mm/35mm lens notes, sun azimuth 16:45–17:30, parking notes.",
            Summary = "Location checklist for the Morales family session including light direction, backup shelter, and reflector notes.",
            KeyFactsJson = "[\"Session: Sat 15:30 · 75 selects\",\"Kit: 85mm f/1.8, 35mm, collapsible reflector\"]",
            FilePath = @"C:\photos\2026-chen-family\guides\scarborough-bluffs.md", Position = 2,
        },
        new Document
        {
            Id = "doc-4", Title = "Q4 Tax Reserve & Photography P&L", Domain = "Finance", Agent = "Penn",
            Updated = "Dec 26", Type = "Report",
            Excerpt = "Itemized consulting revenue, gear depreciation, and HST reserve transfer checklist.",
            Summary = "December consulting and studio reconciliation backing the $4,620.00 Q4 HST + corporate tax reserve sweep.",
            KeyFactsJson = "[\"Savings rate: 34.2% Q4\",\"Reserve due: $4,620.00 by Dec 31\"]",
            FilePath = @"C:\Users\quinn\Documents\LifeStack\finance\q4-2026-pnl.md", Position = 3,
        },
        new Document
        {
            Id = "doc-5", Title = "March Break Muskoka Cabin Shortlist", Domain = "Family", Agent = "Clara",
            Updated = "Dec 25", Type = "Plan",
            Excerpt = "Three Muskoka & Prince Edward County cabins compared for Vanessa, Olivia, and Makayla.",
            Summary = "Shortlist comparing lakefront cabins with fireplaces, sledding slopes, and flexible check-in for March Break.",
            KeyFactsJson = "[\"3 shortlisted properties\",\"Drive time: 2h15m–2h40m from Toronto\"]",
            FilePath = @"C:\Users\quinn\Documents\LifeStack\family\march-break-cabins.md", Position = 4,
        },
        new Document
        {
            Id = "doc-6", Title = "Event-Bus Cutover Migration Runbook", Domain = "Consulting", Agent = "Atlas",
            Updated = "Dec 23", Type = "Runbook",
            Excerpt = "Rollback triggers, observability dashboards, and dead-letter replay steps for production cutover.",
            Summary = "Step-by-step operator playbook covering feature-flag ramp, alerting thresholds, and deterministic replay commands.",
            KeyFactsJson = "[\"Signed off by Northstar VP Eng\",\"Zero schema downtime required\"]",
            FilePath = @"C:\consulting\northstar-api\docs\event-bus-runbook.md", Position = 5,
        },
        new Document
        {
            Id = "doc-7", Title = "Chen Family Gallery Delivery & Print Note", Domain = "Photography", Agent = "Luma",
            Updated = "Dec 22", Type = "Client Note",
            Excerpt = "Warm delivery email draft with mobile gallery access, 65 selects, and print-credit expiry.",
            Summary = "Client-ready Pixieset delivery message covering download PIN, print store credit window, and thank-you note.",
            KeyFactsJson = "[\"65 web + print selects\",\"Balance due: $475.00\"]",
            FilePath = @"C:\photos\2026-chen-family\delivery-note.md", Position = 6,
        },
    ];

    private static IEnumerable<Video> Videos() =>
    [
        new Video
        {
            Id = "vid-1", Title = "Dead-Letter Queue Cutover Walkthrough", Duration = "04:18", Domain = "Consulting",
            Created = "Today 08:05", Status = "1080p · Captioned",
            Summary = "Narrated slide & terminal walkthrough generated for Northstar engineering stakeholders.",
            ChaptersJson = "[{\"id\":\"ch-1\",\"title\":\"Retry storm baseline\",\"timeLabel\":\"00:00\",\"seconds\":0},{\"id\":\"ch-2\",\"title\":\"Jittered exponential backoff diff\",\"timeLabel\":\"01:42\",\"seconds\":102},{\"id\":\"ch-3\",\"title\":\"Staging failover verification\",\"timeLabel\":\"03:10\",\"seconds\":190}]",
            Position = 0,
        },
        new Video
        {
            Id = "vid-2", Title = "Chen Family Golden-Hour Reel", Duration = "01:12", Domain = "Photography",
            Created = "Yesterday", Status = "4K · Graded",
            Summary = "Vertical 9:16 teaser cut with color-graded stills and ambient golden-hour transitions.",
            ChaptersJson = "[{\"id\":\"ch-1\",\"title\":\"Humber Bay arch opening\",\"timeLabel\":\"00:00\",\"seconds\":0},{\"id\":\"ch-2\",\"title\":\"Golden-hour family selects\",\"timeLabel\":\"00:36\",\"seconds\":36}]",
            Position = 1,
        },
        new Video
        {
            Id = "vid-3", Title = "Architecture Triage — Retry Cap Decision", Duration = "02:44", Domain = "Consulting",
            Created = "Today 08:30", Status = "Clip",
            Summary = "Key segment where Vera and Atlas walk through dead-letter latency benchmarks.",
            ChaptersJson = "[{\"id\":\"ch-1\",\"title\":\"Option A vs B comparison\",\"timeLabel\":\"00:00\",\"seconds\":0},{\"id\":\"ch-2\",\"title\":\"5-attempt cap sign-off\",\"timeLabel\":\"01:18\",\"seconds\":78}]",
            Position = 2,
        },
        new Video
        {
            Id = "vid-4", Title = "Weekly HQ Digest — Dec 22–28", Duration = "03:05", Domain = "Briefings",
            Created = "Dec 27", Status = "Narrated deck",
            Summary = "Automated Sunday evening recap covering consulting milestones, workouts, and savings rate.",
            ChaptersJson = "[{\"id\":\"ch-1\",\"title\":\"Consulting & studio highlights\",\"timeLabel\":\"00:00\",\"seconds\":0},{\"id\":\"ch-2\",\"title\":\"Health, nutrition & Q4 reserve\",\"timeLabel\":\"01:40\",\"seconds\":100}]",
            Position = 3,
        },
    ];
}
