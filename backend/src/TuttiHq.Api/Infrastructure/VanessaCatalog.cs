using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Infrastructure;

/// <summary>
/// Canonical Magic Patterns data (shared/vanessaData.ts) and idempotent SQLite table upgrade + seed
/// for Vanessa Brown's DueQ ledger, recurring auto-debits, and Oggio family outings (L2-044, L2-045).
/// </summary>
public static class VanessaCatalog
{
    public static readonly IReadOnlyList<OggioOutingDto> TodayOutings =
    [
        new("og-brickworks", "Winter Rink & Family Maker Trail", "Evergreen Brick Works", "Don Valley",
            "1:30 PM – 3:30 PM", 14, "Free", true, "93", "Verified",
            "Starts after Makayla’s morning Dance class with a 45-min buffer. Fits ages 6 and 10.",
            "Ages 4–12", "https://www.evergreen.ca/evergreen-brick-works/"),
        new("og-harbourfront", "Family Clay & Winter Lantern Studio", "Harbourfront Centre", "Queens Quay",
            "3:45 PM – 5:00 PM", 18, "$12", false, "88", "Verified",
            "Makayla loves crafts and Olivia loves sculpture, an 18-minute drive away.",
            "Ages 5–12", "https://harbourfrontcentre.com/"),
    ];

    public static readonly IReadOnlyList<OggioOutingDto> BrowseOutings =
    [
        TodayOutings[0],
        TodayOutings[1],
        new("og-rom-dino", "Earth & Dinosaur Discovery Lab", "Royal Ontario Museum", "Bloor-Yorkville",
            "Sat · 11:00 AM", 16, "$18", false, "91", "Verified",
            "Hands-on fossils and mineral tables for both Olivia (10) and Makayla (6), after Dance.",
            "Ages 5+", "https://www.rom.on.ca/"),
        new("og-highpark", "Winter Animal Tracks & Cider Walk", "High Park Nature Centre", "High Park",
            "Sun · 1:00 PM", 12, "Free", true, "89", "Likely",
            "No Sunday lessons on the calendar and a 12-minute drive away.",
            "All ages", "https://highparknaturecentre.com/"),
        new("og-tpl-robotics", "LEGO Spike Robotics & Story Builders", "Toronto Public Library — Annette St", "High Park North",
            "Wed · 5:30 PM", 9, "Free", true, "84", "Likely",
            "Starts 30 minutes after Makayla’s Gymnastics finishes, 9 minutes away.",
            "Ages 6–11", "https://www.torontopubliclibrary.ca/"),
        new("og-ago-studio", "Weekend Family Watercolour Studio", "Art Gallery of Ontario", "Grange Park",
            "Mon · 11:00 AM", 17, "Free", true, "90", "Verified",
            "Drop-in studio sized for both sisters on a lesson-free day.",
            "Ages 4–14", "https://ago.ca/"),
    ];

    public static readonly IReadOnlyList<OggioForecastDayDto> WeekForecast =
    [
        new("day-sat", "Today", "After Dance", TodayOutings[0], null),
        new("day-sun", "Sun 29", "Free day", BrowseOutings[3], null),
        new("day-mon", "Mon 30", "Free day", BrowseOutings[5], null),
        new("day-tue", "Tue 31", "Swimming 16:30", null, "Evening at home after Swimming"),
        new("day-wed", "Wed 1", "After Gymnastics", BrowseOutings[4], null),
        new("day-thu", "Thu 2", "Volleyball 17:30", null, "Volleyball night — at home"),
    ];

    public static readonly HashSet<string> ValidOutingIds =
        BrowseOutings.Select(o => o.Id).ToHashSet(StringComparer.Ordinal);

    public static IEnumerable<DueQRecurringRule> InitialRules() =>
    [
        new()
        {
            Id = "rule-gym", Activity = "Gymnastics", Provider = "Toronto Gymnastics International",
            Kids = ["makayla"], Cycle = "bi-weekly", FullAmount = 84m, NextDebitDate = "Jan 2", Position = 0,
        },
        new()
        {
            Id = "rule-swim", Activity = "Swimming", Provider = "AquaTots Swim School",
            Kids = ["olivia", "makayla"], Cycle = "monthly", FullAmount = 168m, NextDebitDate = "Jan 12",
            PromoPaidMonthsCompleted = 3, PromoNextIsFreeMonth = true,
            PromoSummary = "3 mo + 1 free · Jan is $0 free month", Position = 1,
        },
        new()
        {
            Id = "rule-dance", Activity = "Dance", Provider = "Studio Mouvement",
            Kids = ["makayla"], Cycle = "quarterly", FullAmount = 390m, NextDebitDate = "Mar 22", Position = 2,
        },
        new()
        {
            Id = "rule-volleyball", Activity = "Volleyball", Provider = "GTA Youth Volleyball Club",
            Kids = ["olivia"], Cycle = "monthly", FullAmount = 130m, NextDebitDate = "Jan 18",
            PromoPaidMonthsCompleted = 2, PromoNextIsFreeMonth = false,
            PromoSummary = "3 mo + 1 free · 2 of 3 paid (Feb free)", Position = 3,
        },
    ];

    public static IEnumerable<DueQLedgerEntry> InitialEntries() =>
    [
        new()
        {
            Id = "tx-oct-1", Kind = "bill", Seq = -2, MonthGroup = "November 2026", DateLabel = "Oct 15",
            Title = "Swimming — AquaTots", FullAmount = 168m, PartnerShare = 84m, Cycle = "monthly",
            Kids = ["olivia", "makayla"], PromoNote = "3 mo + 1 free promo (Month 1 of 3 paid)",
            Settled = true, Note = "Auto-debit from Q’s account for Olivia & Makayla.",
        },
        new()
        {
            Id = "tx-oct-2", Kind = "bill", Seq = -1, MonthGroup = "November 2026", DateLabel = "Oct 24",
            Title = "Gymnastics — TGI", FullAmount = 84m, PartnerShare = 42m, Cycle = "bi-weekly",
            Kids = ["makayla"], Settled = true, Note = "Automatic bi-weekly debit from Q’s account.",
        },
        new()
        {
            Id = "tx-nov-0", Kind = "payment", Seq = 0, MonthGroup = "November 2026", DateLabel = "Nov 1",
            Title = "Payment from Vanessa", Amount = 126m, Method = "e-Transfer",
            Note = "Settled October balance in full.",
        },
        new()
        {
            Id = "tx-1", Kind = "bill", Seq = 1, MonthGroup = "November 2026", DateLabel = "Nov 15",
            Title = "Swimming — AquaTots", FullAmount = 168m, PartnerShare = 84m, Cycle = "monthly",
            Kids = ["olivia", "makayla"], PromoNote = "3 mo + 1 free promo (Month 2 of 3 paid)",
            Settled = true, Note = "Auto-debit from Q’s account for Olivia & Makayla.",
        },
        new()
        {
            Id = "tx-2", Kind = "bill", Seq = 2, MonthGroup = "November 2026", DateLabel = "Nov 21",
            Title = "Gymnastics — TGI", FullAmount = 84m, PartnerShare = 42m, Cycle = "bi-weekly",
            Kids = ["makayla"], Settled = true, Note = "Automatic bi-weekly debit from Q’s account.",
        },
        new()
        {
            Id = "tx-3", Kind = "payment", Seq = 3, MonthGroup = "November 2026", DateLabel = "Nov 28",
            Title = "Payment from Vanessa", Amount = 126m, Method = "e-Transfer",
            Note = "Settled November balance in full.",
        },
        new()
        {
            Id = "tx-4", Kind = "bill", Seq = 4, MonthGroup = "December 2026", DateLabel = "Dec 5",
            Title = "Gymnastics — TGI", FullAmount = 84m, PartnerShare = 42m, Cycle = "bi-weekly",
            Kids = ["makayla"], Settled = false, Note = "Bi-weekly auto-debit #1 of 2 in December.",
        },
        new()
        {
            Id = "tx-5", Kind = "bill", Seq = 5, MonthGroup = "December 2026", DateLabel = "Dec 12",
            Title = "Swimming — AquaTots", FullAmount = 168m, PartnerShare = 84m, Cycle = "monthly",
            Kids = ["olivia", "makayla"], PromoNote = "3 mo + 1 free · Month 3 of 3 paid (Jan 12 is $0 free)",
            Settled = false, Note = "Monthly auto-debit. Unlocks free promo month in January.",
        },
        new()
        {
            Id = "tx-6", Kind = "payment", Seq = 6, MonthGroup = "December 2026", DateLabel = "Dec 14",
            Title = "Payment from Vanessa", Amount = 100m, Method = "e-Transfer",
            Note = "Partial payment toward December balance.",
        },
        new()
        {
            Id = "tx-7", Kind = "bill", Seq = 7, MonthGroup = "December 2026", DateLabel = "Dec 18",
            Title = "Volleyball — GTA Youth Club", FullAmount = 130m, PartnerShare = 65m, Cycle = "monthly",
            Kids = ["olivia"], PromoNote = "3 mo + 1 free · Month 2 of 3 paid (Feb is $0 free)",
            Settled = false, Note = "Monthly auto-debit from Q’s account for Olivia.",
        },
        new()
        {
            Id = "tx-8", Kind = "bill", Seq = 8, MonthGroup = "December 2026", DateLabel = "Dec 19",
            Title = "Gymnastics — TGI", FullAmount = 84m, PartnerShare = 42m, Cycle = "bi-weekly",
            Kids = ["makayla"], Settled = false, Note = "Bi-weekly auto-debit #2 of 2 in December.",
        },
        new()
        {
            Id = "tx-9", Kind = "bill", Seq = 9, MonthGroup = "December 2026", DateLabel = "Dec 22",
            Title = "Dance — Studio Mouvement", FullAmount = 390m, PartnerShare = 195m, Cycle = "quarterly",
            Kids = ["makayla"], Settled = false,
            Note = "Quarterly winter session auto-debit (every 3 months; next Mar 22).",
        },
        new()
        {
            Id = "tx-10", Kind = "loan", Seq = 10, MonthGroup = "December 2026", DateLabel = "Dec 26",
            Title = "Lent to Vanessa — Holiday shopping", Amount = 200m, Method = "e-Transfer",
            Settled = false,
            Note = "Sent $200 e-Transfer to cover holiday gifts & salon (100% due back to Q).",
        },
    ];

    /// <summary>
    /// Ensures the Vanessa tables exist even on pre-existing local SQLite databases and seeds canonical
    /// data when the tables are empty.
    /// </summary>
    public static async Task EnsureSchemaAndSeedAsync(TuttiHqDbContext db, CancellationToken ct = default)
    {
        await db.Database.ExecuteSqlRawAsync("""
            CREATE TABLE IF NOT EXISTS "DueQEntries" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_DueQEntries" PRIMARY KEY,
                "Kind" TEXT NOT NULL,
                "Seq" INTEGER NOT NULL,
                "MonthGroup" TEXT NOT NULL,
                "DateLabel" TEXT NOT NULL,
                "Title" TEXT NOT NULL,
                "FullAmount" TEXT NULL,
                "PartnerShare" TEXT NULL,
                "Amount" TEXT NULL,
                "Cycle" TEXT NULL,
                "Kids" TEXT NOT NULL,
                "Method" TEXT NULL,
                "PromoNote" TEXT NULL,
                "Settled" INTEGER NULL,
                "Note" TEXT NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_DueQEntries_Seq" ON "DueQEntries" ("Seq");
            CREATE TABLE IF NOT EXISTS "DueQRules" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_DueQRules" PRIMARY KEY,
                "Activity" TEXT NOT NULL,
                "Provider" TEXT NOT NULL,
                "Kids" TEXT NOT NULL,
                "Cycle" TEXT NOT NULL,
                "FullAmount" TEXT NOT NULL,
                "NextDebitDate" TEXT NOT NULL,
                "PromoPaidMonthsCompleted" INTEGER NULL,
                "PromoNextIsFreeMonth" INTEGER NULL,
                "PromoSummary" TEXT NULL,
                "Position" INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS "IX_DueQRules_Position" ON "DueQRules" ("Position");
            CREATE TABLE IF NOT EXISTS "SavedOutings" (
                "OutingId" TEXT NOT NULL CONSTRAINT "PK_SavedOutings" PRIMARY KEY,
                "SavedAtUtc" TEXT NOT NULL
            );
            """, ct);

        var changed = false;
        if (!await db.DueQEntries.AnyAsync(ct))
        {
            db.DueQEntries.AddRange(InitialEntries());
            changed = true;
        }

        if (!await db.DueQRules.AnyAsync(ct))
        {
            db.DueQRules.AddRange(InitialRules());
            changed = true;
        }

        if (changed)
        {
            await db.SaveChangesAsync(ct);
        }
    }
}
