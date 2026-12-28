using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Application;
using TuttiHq.Api.Contracts;
using TuttiHq.Api.Domain;
using TuttiHq.Api.Infrastructure;

namespace TuttiHq.Api.Endpoints;

/// <summary>Vanessa Brown DueQ ledger, recurring auto-debits, and Oggio family outings (L2-044, L2-045).</summary>
public static class VanessaEndpoints
{
    private static readonly HashSet<string> ValidCycles = ["one-time", "bi-weekly", "monthly", "quarterly"];
    private static readonly HashSet<string> ValidMethods = ["e-Transfer", "Cash", "Other"];
    private static readonly HashSet<string> ValidKids = ["olivia", "makayla"];

    public static void MapVanessaEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/vanessa", GetVanessa);
        app.MapPost("/api/vanessa/ledger/bills", AddBill);
        app.MapPost("/api/vanessa/ledger/loans", AddLoan);
        app.MapPost("/api/vanessa/ledger/payments", RecordPayment);
        app.MapPatch("/api/vanessa/ledger/{id}/settled", SetSettled);
        app.MapDelete("/api/vanessa/ledger/{id}", DeleteEntry);
        app.MapPost("/api/vanessa/rules/{id}/log-debit", LogRuleDebit);
        app.MapPost("/api/vanessa/rules/{id}/toggle-free-month", ToggleRuleFreeMonth);
        app.MapPut("/api/vanessa/outings/{id}/saved", SetSavedOuting);
    }

    internal static async Task<VanessaWorkspaceDto> BuildWorkspaceAsync(TuttiHqDbContext db, CancellationToken ct)
    {
        var entries = await db.DueQEntries.AsNoTracking().OrderBy(e => e.Seq).ToListAsync(ct);
        var rules = await db.DueQRules.AsNoTracking().OrderBy(r => r.Position).ToListAsync(ct);
        var saved = await db.SavedOutings.AsNoTracking().OrderBy(s => s.SavedAtUtc).Select(s => s.OutingId).ToListAsync(ct);

        return new VanessaWorkspaceDto(
            Map.ComputeDueQBalance(entries),
            entries.Select(e => e.ToDto()).ToList(),
            rules.Select(r => r.ToDto()).ToList(),
            VanessaCatalog.TodayOutings,
            VanessaCatalog.WeekForecast,
            VanessaCatalog.BrowseOutings,
            saved);
    }

    private static async Task<IResult> GetVanessa(TuttiHqDbContext db, CancellationToken ct) =>
        Results.Ok(await BuildWorkspaceAsync(db, ct));

    private static async Task<int> NextSeqAsync(TuttiHqDbContext db, CancellationToken ct) =>
        await db.DueQEntries.AnyAsync(ct)
            ? await db.DueQEntries.MaxAsync(e => e.Seq, ct) + 1
            : 1;

    private static async Task<IResult> AddBill(CreateBillRequest? body, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var title = errors.Text("title", body?.Title, 1, 160, "Title");
        var dateLabel = errors.Text("dateLabel", string.IsNullOrWhiteSpace(body?.DateLabel) ? "Today" : body!.DateLabel, 1, 40, "Date");
        var promoNote = body?.PromoNote is null ? null : errors.Text("promoNote", body.PromoNote, 0, 200, "Promo note");
        var note = body?.Note is null ? null : errors.Text("note", body.Note, 0, 500, "Note");

        if (body?.FullAmount is not { } fullAmount || fullAmount < 0m || fullAmount > 100_000m)
        {
            errors.Add("fullAmount", "Full amount must be between 0 and 100,000.");
            fullAmount = 0m;
        }

        var cycle = (body?.Cycle ?? string.Empty).Trim();
        if (!ValidCycles.Contains(cycle))
        {
            errors.Add("cycle", "Billing cycle must be one-time, bi-weekly, monthly, or quarterly.");
        }

        var kids = (body?.Kids ?? [])
            .Where(k => !string.IsNullOrWhiteSpace(k))
            .Select(k => k!.Trim().ToLowerInvariant())
            .Distinct()
            .ToList();
        if (kids.Count == 0 || kids.Any(k => !ValidKids.Contains(k)))
        {
            errors.Add("kids", "Select at least one valid child (olivia or makayla).");
        }

        if (errors.HasErrors || title is null || dateLabel is null)
        {
            return errors.ToResult();
        }

        var roundedFull = Math.Round(fullAmount, 2, MidpointRounding.AwayFromZero);
        var share = Math.Round(roundedFull / 2m, 2, MidpointRounding.AwayFromZero);
        var entry = new DueQLedgerEntry
        {
            Id = Ids.New("tx"),
            Kind = "bill",
            Seq = await NextSeqAsync(db, ct),
            MonthGroup = "December 2026",
            DateLabel = dateLabel,
            Title = title,
            FullAmount = roundedFull,
            PartnerShare = share,
            Cycle = cycle,
            Kids = kids,
            PromoNote = string.IsNullOrEmpty(promoNote) ? null : promoNote,
            Settled = share == 0m,
            Note = string.IsNullOrEmpty(note) ? null : note,
        };

        db.DueQEntries.Add(entry);
        audit.Append("dueq.bill.add", entry.Id, $"full={roundedFull:F2};share={share:F2}");
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/vanessa/ledger/{entry.Id}", entry.ToDto());
    }

    private static async Task<IResult> AddLoan(CreateLoanRequest? body, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var rawTitle = string.IsNullOrWhiteSpace(body?.Title) ? "Lent to Vanessa" : body!.Title;
        var title = errors.Text("title", rawTitle, 1, 160, "Title");
        var dateLabel = errors.Text("dateLabel", string.IsNullOrWhiteSpace(body?.DateLabel) ? "Today" : body!.DateLabel, 1, 40, "Date");
        var note = body?.Note is null ? null : errors.Text("note", body.Note, 0, 500, "Note");

        if (body?.Amount is not { } amount || amount <= 0m || amount > 100_000m)
        {
            errors.Add("amount", "Loan amount must be greater than 0.");
            amount = 0m;
        }

        var method = (body?.Method ?? string.Empty).Trim();
        if (!ValidMethods.Contains(method))
        {
            errors.Add("method", "Method must be e-Transfer, Cash, or Other.");
        }

        if (errors.HasErrors || title is null || dateLabel is null)
        {
            return errors.ToResult();
        }

        var rounded = Math.Round(amount, 2, MidpointRounding.AwayFromZero);
        var entry = new DueQLedgerEntry
        {
            Id = Ids.New("tx"),
            Kind = "loan",
            Seq = await NextSeqAsync(db, ct),
            MonthGroup = "December 2026",
            DateLabel = dateLabel,
            Title = title,
            Amount = rounded,
            Method = method,
            Settled = false,
            Note = string.IsNullOrEmpty(note) ? null : note,
        };

        db.DueQEntries.Add(entry);
        audit.Append("dueq.loan.add", entry.Id, $"amount={rounded:F2}");
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/vanessa/ledger/{entry.Id}", entry.ToDto());
    }

    private static async Task<IResult> RecordPayment(CreatePaymentRequest? body, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var errors = new ValidationErrors();
        var dateLabel = errors.Text("dateLabel", string.IsNullOrWhiteSpace(body?.DateLabel) ? "Today" : body!.DateLabel, 1, 40, "Date");
        var note = body?.Note is null ? null : errors.Text("note", body.Note, 0, 500, "Note");

        if (body?.Amount is not { } amount || amount <= 0m || amount > 100_000m)
        {
            errors.Add("amount", "Payment amount must be greater than 0.");
            amount = 0m;
        }

        var method = (body?.Method ?? string.Empty).Trim();
        if (!ValidMethods.Contains(method))
        {
            errors.Add("method", "Method must be e-Transfer, Cash, or Other.");
        }

        if (errors.HasErrors || dateLabel is null)
        {
            return errors.ToResult();
        }

        var rounded = Math.Round(amount, 2, MidpointRounding.AwayFromZero);
        var entry = new DueQLedgerEntry
        {
            Id = Ids.New("tx"),
            Kind = "payment",
            Seq = await NextSeqAsync(db, ct),
            MonthGroup = "December 2026",
            DateLabel = dateLabel,
            Title = "Payment from Vanessa",
            Amount = rounded,
            Method = method,
            Note = string.IsNullOrEmpty(note) ? null : note,
        };

        db.DueQEntries.Add(entry);
        audit.Append("dueq.payment.add", entry.Id, $"amount={rounded:F2}");
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/vanessa/ledger/{entry.Id}", entry.ToDto());
    }

    private static async Task<IResult> SetSettled(string id, SetSettledRequest? body, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var entry = await db.DueQEntries.FindAsync([id], ct);
        if (entry is null)
        {
            return Problems.NotFound("Ledger entry");
        }

        if (entry.Kind is not ("bill" or "loan"))
        {
            return ValidationErrors.Single("settled", "Payments cannot be marked settled.");
        }

        if (body?.Settled is not { } settled)
        {
            return ValidationErrors.Single("settled", "settled must be true or false.");
        }

        entry.Settled = settled;
        audit.Append("dueq.entry.settled", entry.Id, settled ? "settled" : "unsettled");
        await db.SaveChangesAsync(ct);
        return Results.Ok(entry.ToDto());
    }

    private static async Task<IResult> DeleteEntry(string id, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var entry = await db.DueQEntries.FindAsync([id], ct);
        if (entry is null)
        {
            return Problems.NotFound("Ledger entry");
        }

        db.DueQEntries.Remove(entry);
        audit.Append("dueq.entry.delete", entry.Id, "deleted");
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> LogRuleDebit(string id, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var rule = await db.DueQRules.FindAsync([id], ct);
        if (rule is null)
        {
            return Problems.NotFound("Recurring rule");
        }

        var isFree = rule.PromoNextIsFreeMonth == true;
        var full = isFree ? 0m : rule.FullAmount;
        var share = Math.Round(full / 2m, 2, MidpointRounding.AwayFromZero);

        var entry = new DueQLedgerEntry
        {
            Id = Ids.New("tx"),
            Kind = "bill",
            Seq = await NextSeqAsync(db, ct),
            MonthGroup = "December 2026",
            DateLabel = "Today",
            Title = $"{rule.Activity} — {rule.Provider}",
            FullAmount = full,
            PartnerShare = share,
            Cycle = rule.Cycle,
            Kids = [.. rule.Kids],
            PromoNote = isFree
                ? "3 mo + 1 free · Free promo month ($0)"
                : rule.PromoSummary,
            Settled = share == 0m,
        };

        db.DueQEntries.Add(entry);
        audit.Append("dueq.rule.log-debit", rule.Id, $"entry={entry.Id};full={full:F2}");
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/vanessa/ledger/{entry.Id}", entry.ToDto());
    }

    private static async Task<IResult> ToggleRuleFreeMonth(string id, TuttiHqDbContext db, AuditLogService audit, CancellationToken ct)
    {
        var rule = await db.DueQRules.FindAsync([id], ct);
        if (rule is null)
        {
            return Problems.NotFound("Recurring rule");
        }

        var currentlyFree = rule.PromoNextIsFreeMonth == true;
        if (currentlyFree)
        {
            rule.PromoPaidMonthsCompleted = 1;
            rule.PromoNextIsFreeMonth = false;
            rule.PromoSummary = "3 mo + 1 free · 1 of 3 paid";
        }
        else
        {
            rule.PromoPaidMonthsCompleted = 3;
            rule.PromoNextIsFreeMonth = true;
            rule.PromoSummary = $"3 mo + 1 free · {rule.NextDebitDate} is $0 free month";
        }

        audit.Append("dueq.rule.promo-toggle", rule.Id, rule.PromoNextIsFreeMonth == true ? "free-next" : "paid-next");
        await db.SaveChangesAsync(ct);
        return Results.Ok(rule.ToDto());
    }

    private static async Task<IResult> SetSavedOuting(
        string id,
        SetSavedOutingRequest? body,
        TuttiHqDbContext db,
        TimeProvider time,
        CancellationToken ct)
    {
        if (!VanessaCatalog.ValidOutingIds.Contains(id))
        {
            return Problems.NotFound("Family outing");
        }

        if (body?.Saved is not { } saved)
        {
            return ValidationErrors.Single("saved", "saved must be true or false.");
        }

        var existing = await db.SavedOutings.FindAsync([id], ct);
        if (saved && existing is null)
        {
            db.SavedOutings.Add(new SavedOuting { OutingId = id, SavedAtUtc = time.GetUtcNow().UtcDateTime });
            await db.SaveChangesAsync(ct);
        }
        else if (!saved && existing is not null)
        {
            db.SavedOutings.Remove(existing);
            await db.SaveChangesAsync(ct);
        }

        var allSaved = await db.SavedOutings.AsNoTracking().OrderBy(s => s.SavedAtUtc).Select(s => s.OutingId).ToListAsync(ct);
        return Results.Ok(new SavedOutingsResponse(allSaved));
    }
}
