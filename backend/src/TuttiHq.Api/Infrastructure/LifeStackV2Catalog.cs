using System.Globalization;
using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Infrastructure;

/// <summary>
/// Canonical Magic Patterns v2 datasets and idempotent SQLite schema upgrade for Life Stack domains,
/// Shared Family Week, Olivia/Makayla trackers, and Nutrition daily state (L2-018, L2-020, L2-021, L2-048).
/// </summary>
public static class LifeStackV2Catalog
{
    public static readonly HashSet<string> ValidEntryAreaIds = new(StringComparer.Ordinal)
    {
        "photography",
        "software-consulting",
        "health",
        "nutrition",
        "shopping",
        "finance-and-saving",
        "olivia-brown",
        "makayla-brown",
    };

    public static IEnumerable<SharedFamilyWeekEvent> InitialSharedWeek() =>
    [
        new() { Id = "sfw-1", TimeLabel = "Sat 09:30", Title = "Dance — Ballet & Jazz", Subtitle = "Makayla · Studio Mouvement · Vanessa drives", Category = "lessons", Detail = "Pack ballet slippers, water bottle, and hair elastics.", Position = 0 },
        new() { Id = "sfw-2", TimeLabel = "Sat 13:30", Title = "Evergreen Brick Works Winter Rink", Subtitle = "All 4 · 550 Bayview Ave · Q drives", Category = "together", Detail = "Starts after Makayla's morning Dance class with a 45-min buffer.", Position = 1 },
        new() { Id = "sfw-3", TimeLabel = "Tue 16:30", Title = "Swimming — AquaTots", Subtitle = "Olivia & Makayla · AquaTots Swim School · Q drives", Category = "lessons", Detail = "Swim bags ready by 16:00. Jan 12 is $0 free promo month.", Position = 2 },
        new() { Id = "sfw-4", TimeLabel = "Wed 16:00", Title = "Gymnastics — Junior Foundations", Subtitle = "Makayla · Toronto Gymnastics International · Vanessa drives", Category = "lessons", Detail = "Bi-weekly $84 auto-debit; next debit Jan 2.", Position = 3 },
        new() { Id = "sfw-5", TimeLabel = "Thu 17:30", Title = "Volleyball — U11 Winter Clinic", Subtitle = "Olivia · GTA Youth Volleyball Club · Q drives", Category = "lessons", Detail = "Bring knee pads and non-marking court shoes (size Y4).", Position = 4 },
        new() { Id = "sfw-6", TimeLabel = "Sun 10:30", Title = "Sunday Family Brunch & Library Run", Subtitle = "All 4 · High Park · Q & Vanessa", Category = "together", Detail = "Return Olivia's winter chapter books and grab hot cocoa.", Position = 5 },
    ];

    public static IEnumerable<LifeAreaEntry> InitialEntries() =>
    [
        // Olivia Brown (6 items)
        new() { Id = "ob-e1", AreaId = "olivia-brown", Category = "lessons", Title = "Volleyball — U11 Winter Clinic", Subtitle = "Thu 17:30–19:00 · GTA Youth Volleyball Club", PrimaryMetric = "Active", Status = "Active", Detail = "Monthly auto-debit $130 (2 of 3 paid, Feb free).", Position = 0 },
        new() { Id = "ob-e2", AreaId = "olivia-brown", Category = "lessons", Title = "Swimming — Level 6 Stroke Mechanics", Subtitle = "Tue 16:30–17:30 · AquaTots Swim School", PrimaryMetric = "Jan $0 free", Status = "Active", Detail = "3 mo + 1 free promo unlocked for January.", Position = 1 },
        new() { Id = "ob-e3", AreaId = "olivia-brown", Category = "gear", Title = "Youth knee pads & non-marking court shoes", Subtitle = "Size Y4 · Needed before Jan 8 clinic", PrimaryMetric = "To buy", Status = "To buy", Detail = "Check SportChek or Amazon before Thursday clinic.", Position = 2 },
        new() { Id = "ob-e4", AreaId = "olivia-brown", Category = "school", Title = "Reading — Percy Jackson: The Titan’s Curse", Subtitle = "Chapter 9 of 20 · Winter break reading", PrimaryMetric = "In progress", Status = "In progress", Detail = "30 minutes evening reading goal.", Position = 3 },
        new() { Id = "ob-e5", AreaId = "olivia-brown", Category = "school", Title = "Winter term returns", Subtitle = "Mon Jan 4 · 08:45 bell", PrimaryMetric = "Jan 4", Status = "Upcoming", Detail = "Pack indoor shoes and labeled water bottle.", Position = 4 },
        new() { Id = "ob-e6", AreaId = "olivia-brown", Category = "gear", Title = "Skates sharpened (Size Y3)", Subtitle = "Ready for Saturday Brick Works rink", PrimaryMetric = "Ready", Status = "Done", Checked = true, Detail = "Sharpened at local pro shop on Dec 22.", Position = 5 },

        // Makayla Brown (6 items)
        new() { Id = "mb-e1", AreaId = "makayla-brown", Category = "lessons", Title = "Gymnastics — Junior Foundations", Subtitle = "Wed 16:00–17:00 · Toronto Gymnastics International", PrimaryMetric = "Bi-weekly $84", Status = "Active", Detail = "Leotard and water bottle packed Tuesday night.", Position = 0 },
        new() { Id = "mb-e2", AreaId = "makayla-brown", Category = "lessons", Title = "Dance — Ballet & Jazz", Subtitle = "Sat 09:30–10:30 · Studio Mouvement", PrimaryMetric = "Paid Q1", Status = "Active", Detail = "Quarterly session paid ($390 full, Dec 22).", Position = 1 },
        new() { Id = "mb-e3", AreaId = "makayla-brown", Category = "lessons", Title = "Swimming — Level 3 Glides & Floats", Subtitle = "Tue 16:30–17:30 · AquaTots Swim School", PrimaryMetric = "Jan $0 free", Status = "Active", Detail = "Shared class window with Olivia.", Position = 2 },
        new() { Id = "mb-e4", AreaId = "makayla-brown", Category = "gear", Title = "Waterproof winter mittens (6X)", Subtitle = "Before Saturday rink outing", PrimaryMetric = "To buy", Status = "To buy", Detail = "Pick up insulated thumb-zip mittens.", Position = 3 },
        new() { Id = "mb-e5", AreaId = "makayla-brown", Category = "school", Title = "Grade 1 phonics decodable readers", Subtitle = "15 min evening reading", PrimaryMetric = "Daily", Status = "In progress", Detail = "Set 4 booklets in backpack front pocket.", Position = 4 },
        new() { Id = "mb-e6", AreaId = "makayla-brown", Category = "school", Title = "Winter term returns", Subtitle = "Mon Jan 4 · 08:45 bell", PrimaryMetric = "Jan 4", Status = "Upcoming", Detail = "Label spare indoor socks and sweater.", Position = 5 },

        // Photography (4 shoots -> $3,850.00 total, $1,575.00 balance due)
        new() { Id = "ph-e1", AreaId = "photography", Category = "editing", Title = "Chen Family — Golden Hour", Subtitle = "Due Wed · Humber Bay Arch Bridge · 65 selects", PrimaryMetric = "$950.00", SecondaryMetric = "Editing · $475 due", NumericValue = 950m, SecondaryNumericValue = 475m, Status = "Editing", Detail = "Export 65 web + print selects and send Pixieset gallery link.", DateLabel = "Due Wed", Position = 0 },
        new() { Id = "ph-e2", AreaId = "photography", Category = "booked", Title = "Morales Family Portraits", Subtitle = "Sat 15:30 · Scarborough Bluffs · 75 selects", PrimaryMetric = "$1,200.00", SecondaryMetric = "Booked · $600 due", NumericValue = 1200m, SecondaryNumericValue = 600m, Status = "Booked", Detail = "Golden-hour parking confirmed. Bring 85mm, 35mm, and collapsible reflector.", DateLabel = "Sat 15:30", Position = 1 },
        new() { Id = "ph-e3", AreaId = "photography", Category = "booked", Title = "Park Newborn Lifestyle", Subtitle = "Jan 11 · High Park Home · 50 selects", PrimaryMetric = "$850.00", SecondaryMetric = "Booked · $500 due", NumericValue = 850m, SecondaryNumericValue = 500m, Status = "Booked", Detail = "Natural window light session; send prep guide 48h prior.", DateLabel = "Jan 11", Position = 2 },
        new() { Id = "ph-e4", AreaId = "photography", Category = "delivered", Title = "Patel Engagement", Subtitle = "Dec 18 · Distillery District · 60 selects", PrimaryMetric = "$850.00", SecondaryMetric = "Delivered · Paid", NumericValue = 850m, SecondaryNumericValue = 0m, Status = "Delivered", Checked = true, Detail = "Final gallery delivered and paid in full via e-Transfer.", DateLabel = "Dec 18", Position = 3 },

        // Software Consulting (6 items -> 32.5 / 36.0 hrs, $6,500.00 unbilled)
        new() { Id = "sc-e1", AreaId = "software-consulting", Category = "prs", Title = "PR #418 — Dead-letter queue retry backoff", Subtitle = "northstar-api · 42/42 checks green", PrimaryMetric = "+148 / −32", SecondaryMetric = "Ready to merge", Status = "Ready", Detail = "Exponential backoff with jitter (250ms to 16s cap) and correlation IDs intact.", DateLabel = "Today", Position = 0 },
        new() { Id = "sc-e2", AreaId = "software-consulting", Category = "hours", Title = "Event-bus cutover architecture & load testing", Subtitle = "Dec 22–28 · Northstar Eng", PrimaryMetric = "32.5h", SecondaryMetric = "$6,500.00", NumericValue = 32.5m, SecondaryNumericValue = 6500m, Status = "Unbilled", Detail = "Includes topology benchmark review and dead-letter replay scripts.", DateLabel = "Dec 22–28", Position = 1 },
        new() { Id = "sc-e3", AreaId = "software-consulting", Category = "prs", Title = "Q1 2027 Retainer Renewal SOW", Subtitle = "Due Thu · Northstar VP Eng", PrimaryMetric = "36h / wk", SecondaryMetric = "Awaiting sign-off", Status = "Pending", Detail = "$200/hr advisory retainer term Jan 1 – Mar 31, 2027.", DateLabel = "Due Thu", Position = 2 },
        new() { Id = "sc-e4", AreaId = "software-consulting", Category = "invoices", Title = "Invoice #1042 — December Advisory", Subtitle = "Paid Dec 20 · EFT", PrimaryMetric = "$18,400.00", SecondaryMetric = "Paid", Checked = true, Status = "Paid", Detail = "92 billable hours settled via EFT.", DateLabel = "Dec 20", Position = 3 },
        new() { Id = "sc-e5", AreaId = "software-consulting", Category = "invoices", Title = "Invoice #1039 — November Advisory", Subtitle = "Paid Nov 24 · EFT", PrimaryMetric = "$27,600.00", SecondaryMetric = "Paid", Checked = true, Status = "Paid", Detail = "138 billable hours settled via EFT.", DateLabel = "Nov 24", Position = 4 },
        new() { Id = "sc-e6", AreaId = "software-consulting", Category = "prs", Title = "Migration Runbook — Event-bus Cutover", Subtitle = "Published Dec 23 · Northstar Wiki", PrimaryMetric = "Done", SecondaryMetric = "Merged", Checked = true, Status = "Merged", Detail = "Rollback triggers and observability dashboards signed off.", DateLabel = "Dec 23", Position = 5 },

        // Health (6 items -> 4 / 5 sessions)
        new() { Id = "hl-e1", AreaId = "health", Category = "cycling", Title = "60m Zone 2 Endurance Spin", Subtitle = "Yesterday 06:30 · Cycling", PrimaryMetric = "218W", SecondaryMetric = "136 bpm · 786 kJ", NumericValue = 1m, Status = "Completed", Checked = true, Detail = "Steady aerobic cadence 88 rpm; legs felt fresh.", DateLabel = "Yesterday", Position = 0 },
        new() { Id = "hl-e2", AreaId = "health", Category = "strength", Title = "Upper Body Push / Pull + Core", Subtitle = "Dec 26 · Strength", PrimaryMetric = "50 min", SecondaryMetric = "16 sets", NumericValue = 1m, Status = "Completed", Checked = true, Detail = "Bench, weighted rows, overhead press, hanging leg raises.", DateLabel = "Dec 26", Position = 1 },
        new() { Id = "hl-e3", AreaId = "health", Category = "cycling", Title = "45m Tempo Intervals (3×8m)", Subtitle = "Dec 24 · Cycling", PrimaryMetric = "246W", SecondaryMetric = "154 bpm · 664 kJ", NumericValue = 1m, Status = "Completed", Checked = true, Detail = "Hit target power across all three 8-minute blocks.", DateLabel = "Dec 24", Position = 2 },
        new() { Id = "hl-e4", AreaId = "health", Category = "strength", Title = "Lower Body Squat & Posterior Chain", Subtitle = "Dec 22 · Strength", PrimaryMetric = "48 min", SecondaryMetric = "14 sets", NumericValue = 1m, Status = "Completed", Checked = true, Detail = "Back squats, RDLs, split squats, calf raises.", DateLabel = "Dec 22", Position = 3 },
        new() { Id = "hl-e5", AreaId = "health", Category = "checkups", Title = "Annual bloodwork & dental cleaning", Subtitle = "Jan 5 · 08:15 · Checkups", PrimaryMetric = "Scheduled", SecondaryMetric = "Fasting 12h", NumericValue = 0m, Status = "Scheduled", Detail = "Bring health card and insurance details.", DateLabel = "Jan 5", Position = 4 },
        new() { Id = "hl-e6", AreaId = "health", Category = "cycling", Title = "45m Zone 2 Spin (Planned #5)", Subtitle = "Tomorrow 06:30 · Cycling", PrimaryMetric = "Planned", SecondaryMetric = "215W target", NumericValue = 0m, Status = "Planned", Detail = "Completes weekly 5/5 session target.", DateLabel = "Tomorrow", Position = 5 },

        // Nutrition (8 items -> Today: 165g protein, 1,890 kcal)
        new() { Id = "nu-e1", AreaId = "nutrition", Category = "today", Title = "3 Eggs, Egg Whites & Sourdough Toast", Subtitle = "07:30 · Breakfast · Today", PrimaryMetric = "44g P", SecondaryMetric = "540 kcal", NumericValue = 44m, SecondaryNumericValue = 540m, Status = "Logged", Checked = true, Detail = "42g carbs · 16g fat.", DateLabel = "07:30", Position = 0 },
        new() { Id = "nu-e2", AreaId = "nutrition", Category = "today", Title = "Grilled Chicken Shawarma Rice Bowl", Subtitle = "12:30 · Lunch · Today", PrimaryMetric = "62g P", SecondaryMetric = "780 kcal", NumericValue = 62m, SecondaryNumericValue = 780m, Status = "Logged", Checked = true, Detail = "86g carbs · 22g fat.", DateLabel = "12:30", Position = 1 },
        new() { Id = "nu-e3", AreaId = "nutrition", Category = "today", Title = "Whey Isolate Shake + Banana", Subtitle = "15:45 · Post-lift · Today", PrimaryMetric = "32g P", SecondaryMetric = "260 kcal", NumericValue = 32m, SecondaryNumericValue = 260m, Status = "Logged", Checked = true, Detail = "31g carbs · 2g fat.", DateLabel = "15:45", Position = 2 },
        new() { Id = "nu-e4", AreaId = "nutrition", Category = "today", Title = "Skyr Cup, Blueberries & Pumpkin Seeds", Subtitle = "20:15 · Evening · Today", PrimaryMetric = "27g P", SecondaryMetric = "310 kcal", NumericValue = 27m, SecondaryNumericValue = 310m, Status = "Logged", Checked = true, Detail = "26g carbs · 12g fat.", DateLabel = "20:15", Position = 3 },
        new() { Id = "nu-e5", AreaId = "nutrition", Category = "dinners", Title = "Sheet-Pan Miso Salmon, Bok Choy & Jasmine Rice", Subtitle = "Tue 17:15 · Before Swim · Weeknight dinners", PrimaryMetric = "48g P", SecondaryMetric = "640 kcal", NumericValue = 48m, SecondaryNumericValue = 640m, Status = "Planned", Detail = "25-minute prep; kids love the glazed rice.", DateLabel = "Tue", Position = 4 },
        new() { Id = "nu-e6", AreaId = "nutrition", Category = "dinners", Title = "Turkey Bolognese & Whole-Wheat Rigatoni", Subtitle = "Wed 17:45 · After Makayla Gym · Weeknight dinners", PrimaryMetric = "46g P", SecondaryMetric = "620 kcal", NumericValue = 46m, SecondaryNumericValue = 620m, Status = "Planned", Detail = "Batch sauce doubles for Thursday lunch.", DateLabel = "Wed", Position = 5 },
        new() { Id = "nu-e7", AreaId = "nutrition", Category = "dinners", Title = "Lemon Herb Chicken & Roasted Sweet Potatoes", Subtitle = "Thu 19:15 · After Volleyball · Weeknight dinners", PrimaryMetric = "52g P", SecondaryMetric = "590 kcal", NumericValue = 52m, SecondaryNumericValue = 590m, Status = "Planned", Detail = "Marinate chicken Thursday morning.", DateLabel = "Thu", Position = 6 },
        new() { Id = "nu-e8", AreaId = "nutrition", Category = "dinners", Title = "Crispy Tofu & Edamame Ginger Stir-Fry", Subtitle = "Fri 18:00 · Weeknight dinners", PrimaryMetric = "38g P", SecondaryMetric = "510 kcal", NumericValue = 38m, SecondaryNumericValue = 510m, Status = "Planned", Detail = "Serve over brown rice with sesame oil.", DateLabel = "Fri", Position = 7 },

        // Shopping (7 Need totaling $246.00 + 2 Bought)
        new() { Id = "sh-e1", AreaId = "shopping", Category = "Costco", Title = "Wild Sockeye Salmon Fillets", Subtitle = "Costco · 1.2 kg pack · Tuesday sheet-pan miso salmon dinner", PrimaryMetric = "$38.00", SecondaryMetric = "Need", NumericValue = 38m, Status = "Need", Checked = false, Detail = "Check frozen wild-caught aisle.", Position = 0 },
        new() { Id = "sh-e2", AreaId = "shopping", Category = "Costco", Title = "0% Icelandic Skyr & Liquid Egg Whites", Subtitle = "Costco · 3 tubs + 6-pack · Daily breakfast & evening protein targets", PrimaryMetric = "$34.00", SecondaryMetric = "Need", NumericValue = 34m, Status = "Need", Checked = false, Detail = "Dairy cooler back wall.", Position = 1 },
        new() { Id = "sh-e3", AreaId = "shopping", Category = "Costco", Title = "Extra-Lean Ground Turkey & San Marzano Tomatoes", Subtitle = "Costco · 2 packs + case · Wednesday turkey bolognese after Makayla gym", PrimaryMetric = "$36.00", SecondaryMetric = "Need", NumericValue = 36m, Status = "Need", Checked = false, Detail = "Freeze second turkey pack for next week.", Position = 2 },
        new() { Id = "sh-e4", AreaId = "shopping", Category = "Costco", Title = "Kids Lunchbox Fruit & School Snacks", Subtitle = "Costco · 2 boxes · Olivia & Makayla January school return", PrimaryMetric = "$28.00", SecondaryMetric = "Need", NumericValue = 28m, Status = "Need", Checked = false, Detail = "Nut-free granola bars and clementines.", Position = 3 },
        new() { Id = "sh-e5", AreaId = "shopping", Category = "Market", Title = "Baby Bok Choy, Gai Lan & Fresh Ginger", Subtitle = "Market · 3 bunches · Tue & Fri weeknight wok dinners", PrimaryMetric = "$14.00", SecondaryMetric = "Need", NumericValue = 14m, Status = "Need", Checked = false, Detail = "Fresh produce stall near east entrance.", Position = 4 },
        new() { Id = "sh-e6", AreaId = "shopping", Category = "Market", Title = "Sourdough Boule & Organic Blueberries", Subtitle = "Market · 1 loaf + 2 pints · Breakfast staples", PrimaryMetric = "$18.00", SecondaryMetric = "Need", NumericValue = 18m, Status = "Need", Checked = false, Detail = "Grab before 10:30 AM before sourdough sells out.", Position = 5 },
        new() { Id = "sh-e7", AreaId = "shopping", Category = "B&H Photo", Title = "ProGrade 128GB V90 SD Cards (2-pack)", Subtitle = "B&H Photo · Studio backup kit for Morales shoot", PrimaryMetric = "$78.00", SecondaryMetric = "Need", NumericValue = 78m, Status = "Need", Checked = false, Detail = "Order expedited shipping or verify local stock.", Position = 6 },
        new() { Id = "sh-e8", AreaId = "shopping", Category = "Costco", Title = "Whole Bean Espresso (2 lb bag)", Subtitle = "Costco · Restock · Pantry", PrimaryMetric = "$22.00", SecondaryMetric = "Bought", NumericValue = 22m, Status = "Bought", Checked = true, Detail = "Picked up Thursday.", Position = 7 },
        new() { Id = "sh-e9", AreaId = "shopping", Category = "Market", Title = "Honeycrisp Apples (bag)", Subtitle = "Market · Snacks", PrimaryMetric = "$11.00", SecondaryMetric = "Bought", NumericValue = 11m, Status = "Bought", Checked = true, Detail = "Picked up Thursday.", Position = 8 },

        // Finance and Saving (8 items -> 34.2% savings rate, $14,200.00 saved Q4, $4,620.00 tax due, $318/mo subs)
        new() { Id = "fi-e1", AreaId = "finance-and-saving", Category = "tax", Title = "Q4 HST + Corporate Tax Installment Sweep", Subtitle = "RBC Operating → EQ Tax Vault · Due Dec 31", PrimaryMetric = "$4,620.00", SecondaryMetric = "Pending", NumericValue = 4620m, Status = "Pending", Checked = false, Detail = "28% set-aside from December consulting and photography revenue.", DateLabel = "Dec 31", Position = 0 },
        new() { Id = "fi-e2", AreaId = "finance-and-saving", Category = "savings", Title = "Monthly TFSA Equity Index Contribution", Subtitle = "Wealthsimple TFSA (VEQT) · Dec 15", PrimaryMetric = "$5,500.00", SecondaryMetric = "Settled", NumericValue = 5500m, Status = "Settled", Checked = true, Detail = "Automated quarterly catch-up contribution.", DateLabel = "Dec 15", Position = 1 },
        new() { Id = "fi-e3", AreaId = "finance-and-saving", Category = "savings", Title = "Olivia & Makayla Family RESP Contribution", Subtitle = "Wealthsimple Family RESP · Dec 10", PrimaryMetric = "$500.00", SecondaryMetric = "Settled", NumericValue = 500m, Status = "Settled", Checked = true, Detail = "Monthly CESG-matching contribution.", DateLabel = "Dec 10", Position = 2 },
        new() { Id = "fi-e4", AreaId = "finance-and-saving", Category = "savings", Title = "October + November Cash Buffer Sweep", Subtitle = "EQ Bank Notice 30-Day (4.25%) · Nov 28", PrimaryMetric = "$8,200.00", SecondaryMetric = "Settled", NumericValue = 8200m, Status = "Settled", Checked = true, Detail = "Maintains 6-month operating runway.", DateLabel = "Nov 28", Position = 3 },
        new() { Id = "fi-e5", AreaId = "finance-and-saving", Category = "tax", Title = "November Consulting HST Holdback", Subtitle = "EQ Bank Tax Vault · Nov 30", PrimaryMetric = "$3,180.00", SecondaryMetric = "Settled", NumericValue = 3180m, Status = "Settled", Checked = true, Detail = "Reconciled with Wave accounting.", DateLabel = "Nov 30", Position = 4 },
        new() { Id = "fi-e6", AreaId = "finance-and-saving", Category = "subscriptions", Title = "Adobe Creative Cloud & Pixieset Studio", Subtitle = "Photography business · Monthly", PrimaryMetric = "$98.00", SecondaryMetric = "Active", NumericValue = 98m, Status = "Active", Checked = true, Detail = "Deductible photography expense.", DateLabel = "Monthly", Position = 5 },
        new() { Id = "fi-e7", AreaId = "finance-and-saving", Category = "subscriptions", Title = "GitHub, JetBrains & Cloud Hosting", Subtitle = "Consulting toolkit · Monthly", PrimaryMetric = "$142.00", SecondaryMetric = "Active", NumericValue = 142m, Status = "Active", Checked = true, Detail = "Deductible consulting expense.", DateLabel = "Monthly", Position = 6 },
        new() { Id = "fi-e8", AreaId = "finance-and-saving", Category = "subscriptions", Title = "Household Media, iCloud & Backups", Subtitle = "Family utilities · Monthly", PrimaryMetric = "$78.00", SecondaryMetric = "Active", NumericValue = 78m, Status = "Active", Checked = true, Detail = "Shared family storage and backup plan.", DateLabel = "Monthly", Position = 7 },
    ];

    public static (string Metric, string Note) ComputeHeadline(
        string areaId,
        IReadOnlyList<LifeAreaEntry> entries,
        decimal vanessaBalance,
        NutritionDailyState nutrition,
        IReadOnlyList<ProjectDto>? projects = null)
    {
        var active = entries.Where(e => e.DeletedAtUtc is null && e.AreaId == areaId).ToList();
        switch (areaId)
        {
            case "wife-and-kids":
            {
                var bal = vanessaBalance < 0 ? $"−${Math.Abs(vanessaBalance):N2}" : $"${vanessaBalance:N2}";
                return (bal, "Vanessa balance · 4 weekly lessons");
            }
            case "projects":
            {
                var list = projects ?? [];
                var openTotal = list.Sum(p => p.OpenCount + p.InProgressCount);
                return ($"{list.Count} {(list.Count == 1 ? "repo" : "repos")}", $"{openTotal} open {(openTotal == 1 ? "issue" : "issues")}");
            }
            case "photography":
            {
                var total = active.Sum(e => e.NumericValue);
                var due = active.Sum(e => e.SecondaryNumericValue);
                var editing = active.Count(e => string.Equals(e.Category, "editing", StringComparison.OrdinalIgnoreCase));
                return ($"${total:N2}", $"{active.Count} active shoots · {editing} editing · ${due:N0} due");
            }
            case "software-consulting":
            {
                var hours = active.Where(e => e.Category == "hours").Sum(e => e.NumericValue);
                var unbilled = hours * 200m;
                var hStr = hours % 1 == 0 ? $"{hours:0}" : $"{hours:0.0}";
                return ($"{hStr} / 36h", $"PR #418 ready · ${unbilled:N0} unbilled");
            }
            case "health":
            {
                var completed = active.Count(e => e.Checked && (e.Category == "cycling" || e.Category == "strength"));
                return ($"{completed} / 5", "195m Zone 2 · 7h 42m sleep");
            }
            case "nutrition":
            {
                var protein = active.Where(e => e.Category == "today").Sum(e => e.NumericValue);
                var w = nutrition.WaterLiters.ToString("0.0", CultureInfo.InvariantCulture);
                return ($"{protein:0} / {nutrition.ProteinGoalGrams}g", $"Protein today · {w}L water");
            }
            case "shopping":
            {
                var needed = active.Where(e => !e.Checked).ToList();
                var stores = needed.Select(e => e.Category).Where(c => !string.IsNullOrWhiteSpace(c)).Distinct().Count();
                return ($"{needed.Count} {(needed.Count == 1 ? "item" : "items")}", $"{stores} {(stores == 1 ? "store" : "stores")} · ${needed.Sum(e => e.NumericValue):N0} est.");
            }
            case "finance-and-saving":
            {
                var taxPending = active.Where(e => e.Category == "tax" && !e.Checked).Sum(e => e.NumericValue);
                return ("34.2%", taxPending > 0 ? $"${taxPending:N0} Q4 tax reserve Dec 31" : "Q4 tax reserve settled");
            }
            default:
                return ("", "");
        }
    }

    public static async Task EnsureSchemaAndSeedAsync(TuttiHqDbContext db, CancellationToken ct = default)
    {
        await db.Database.ExecuteSqlRawAsync("""
            CREATE TABLE IF NOT EXISTS "LifeAreaEntries" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_LifeAreaEntries" PRIMARY KEY,
                "AreaId" TEXT NOT NULL,
                "Category" TEXT NOT NULL,
                "Title" TEXT NOT NULL,
                "Subtitle" TEXT NOT NULL,
                "PrimaryMetric" TEXT NOT NULL,
                "SecondaryMetric" TEXT NOT NULL,
                "NumericValue" TEXT NOT NULL,
                "SecondaryNumericValue" TEXT NOT NULL,
                "Status" TEXT NOT NULL,
                "Checked" INTEGER NOT NULL,
                "Detail" TEXT NOT NULL,
                "DateLabel" TEXT NOT NULL,
                "Position" INTEGER NOT NULL,
                "DeletedAtUtc" TEXT NULL,
                "ClearedBatchId" TEXT NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_LifeAreaEntries_AreaId_Position" ON "LifeAreaEntries" ("AreaId", "Position");
            CREATE TABLE IF NOT EXISTS "SharedFamilyWeekEvents" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_SharedFamilyWeekEvents" PRIMARY KEY,
                "TimeLabel" TEXT NOT NULL,
                "Title" TEXT NOT NULL,
                "Subtitle" TEXT NOT NULL,
                "Category" TEXT NOT NULL,
                "Detail" TEXT NOT NULL,
                "Position" INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_SharedFamilyWeekEvents_Position" ON "SharedFamilyWeekEvents" ("Position");
            CREATE TABLE IF NOT EXISTS "NutritionDailyStates" (
                "Id" INTEGER NOT NULL CONSTRAINT "PK_NutritionDailyStates" PRIMARY KEY,
                "WaterLiters" TEXT NOT NULL,
                "WaterGoalLiters" TEXT NOT NULL,
                "ProteinGoalGrams" INTEGER NOT NULL,
                "CalorieGoal" INTEGER NOT NULL
            );
            """, ct);

        var changed = false;
        if (!await db.LifeAreaEntries.AnyAsync(ct))
        {
            db.LifeAreaEntries.AddRange(InitialEntries());
            changed = true;
        }

        if (!await db.SharedFamilyWeekEvents.AnyAsync(ct))
        {
            db.SharedFamilyWeekEvents.AddRange(InitialSharedWeek());
            changed = true;
        }

        if (!await db.NutritionDailyStates.AnyAsync(ct))
        {
            db.NutritionDailyStates.Add(new NutritionDailyState { Id = 1, WaterLiters = 2.5m, WaterGoalLiters = 3.0m, ProteinGoalGrams = 185, CalorieGoal = 2450 });
            changed = true;
        }

        if (changed)
        {
            await db.SaveChangesAsync(ct);
        }
    }
}
