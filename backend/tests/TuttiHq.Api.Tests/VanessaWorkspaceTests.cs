// Traces to: L2-020, L2-021, L2-041, L2-044, L2-045
using System.Net;
using System.Net.Http.Json;
using TuttiHq.Api.Contracts;

namespace TuttiHq.Api.Tests;

public sealed class VanessaWorkspaceTests : IClassFixture<TuttiHqFactory>
{
    private readonly HttpClient _client;

    public VanessaWorkspaceTests(TuttiHqFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Workspace_snapshot_and_vanessa_endpoint_seed_dueq_ledger_rules_and_oggio_outings()
    {
        var snap = await _client.GetFromJsonAsync<WorkspaceSnapshotDto>("/api/workspace");
        Assert.NotNull(snap);
        Assert.NotNull(snap.Vanessa);

        Assert.Equal(528.00m, snap.Vanessa.Balance);
        Assert.Equal(13, snap.Vanessa.Entries.Count);
        Assert.Equal(4, snap.Vanessa.Rules.Count);
        Assert.Equal(2, snap.Vanessa.TodayOutings.Count);
        Assert.Equal(6, snap.Vanessa.WeekForecast.Count);
        Assert.Equal(6, snap.Vanessa.BrowseOutings.Count);
        Assert.Empty(snap.Vanessa.SavedOutingIds);

        var swimRule = snap.Vanessa.Rules.Single(r => r.Id == "rule-swim");
        Assert.NotNull(swimRule.PromoThreePlusOne);
        Assert.True(swimRule.PromoThreePlusOne!.NextIsFreeMonth);
        Assert.Equal(3, swimRule.PromoThreePlusOne.PaidMonthsCompleted);

        var direct = await _client.GetFromJsonAsync<VanessaWorkspaceDto>("/api/vanessa");
        Assert.NotNull(direct);
        Assert.Equal(528.00m, direct.Balance);
        Assert.Equal(13, direct.Entries.Count);
    }

    [Fact]
    public async Task Dueq_bills_loans_payments_settled_and_delete_persist_and_recompute_balance()
    {
        using var isolated = new TuttiHqFactory();
        var client = isolated.CreateClient();

        // Reject invalid inputs
        var blankBill = await client.PostAsJsonAsync("/api/vanessa/ledger/bills", new
        {
            title = "   ",
            fullAmount = 84.00m,
            cycle = "bi-weekly",
            kids = new[] { "makayla" },
        });
        Assert.Equal(HttpStatusCode.BadRequest, blankBill.StatusCode);

        var badCycle = await client.PostAsJsonAsync("/api/vanessa/ledger/bills", new
        {
            title = "Test",
            fullAmount = 50.00m,
            cycle = "yearly",
            kids = new[] { "olivia" },
        });
        Assert.Equal(HttpStatusCode.BadRequest, badCycle.StatusCode);

        // Add 50/50 bill ($84 -> +$42, bal $570)
        var billRes = await client.PostAsJsonAsync("/api/vanessa/ledger/bills", new
        {
            title = "Gymnastics — TGI",
            fullAmount = 84.00m,
            dateLabel = "Dec 28",
            cycle = "bi-weekly",
            kids = new[] { "makayla" },
            note = "Extra drop-in",
        });
        Assert.Equal(HttpStatusCode.Created, billRes.StatusCode);
        var bill = await billRes.Content.ReadFromJsonAsync<DueQLedgerEntryDto>();
        Assert.NotNull(bill);
        Assert.Equal("bill", bill.Kind);
        Assert.Equal(42.00m, bill.PartnerShare);
        Assert.False(bill.Settled);

        // Add $0 free promo bill (auto-settled)
        var freeRes = await client.PostAsJsonAsync("/api/vanessa/ledger/bills", new
        {
            title = "Swimming — AquaTots",
            fullAmount = 0m,
            dateLabel = "Dec 28",
            cycle = "monthly",
            kids = new[] { "olivia", "makayla" },
            promoNote = "3 mo + 1 free · Free promo month ($0)",
        });
        Assert.Equal(HttpStatusCode.Created, freeRes.StatusCode);
        var freeBill = await freeRes.Content.ReadFromJsonAsync<DueQLedgerEntryDto>();
        Assert.NotNull(freeBill);
        Assert.Equal(0m, freeBill.PartnerShare);
        Assert.True(freeBill.Settled);

        // Lend $100 (100% -> bal $670)
        var loanRes = await client.PostAsJsonAsync("/api/vanessa/ledger/loans", new
        {
            title = "Lent to Vanessa — Salon",
            amount = 100.00m,
            dateLabel = "Dec 28",
            method = "e-Transfer",
        });
        Assert.Equal(HttpStatusCode.Created, loanRes.StatusCode);
        var loan = await loanRes.Content.ReadFromJsonAsync<DueQLedgerEntryDto>();
        Assert.NotNull(loan);
        Assert.Equal("loan", loan.Kind);
        Assert.Equal(100.00m, loan.Amount);
        Assert.False(loan.Settled);

        // Record $150 payment (-$150 -> bal $520)
        var payRes = await client.PostAsJsonAsync("/api/vanessa/ledger/payments", new
        {
            amount = 150.00m,
            dateLabel = "Dec 28",
            method = "Cash",
            note = "Partial",
        });
        Assert.Equal(HttpStatusCode.Created, payRes.StatusCode);
        var payment = await payRes.Content.ReadFromJsonAsync<DueQLedgerEntryDto>();
        Assert.NotNull(payment);
        Assert.Equal("payment", payment.Kind);
        Assert.Equal(150.00m, payment.Amount);

        // Toggle settled on bill and loan; reject on payment
        var settleBill = await client.PatchAsJsonAsync($"/api/vanessa/ledger/{bill.Id}/settled", new { settled = true });
        Assert.Equal(HttpStatusCode.OK, settleBill.StatusCode);
        Assert.True((await settleBill.Content.ReadFromJsonAsync<DueQLedgerEntryDto>())!.Settled);

        var settlePayment = await client.PatchAsJsonAsync($"/api/vanessa/ledger/{payment.Id}/settled", new { settled = true });
        Assert.Equal(HttpStatusCode.BadRequest, settlePayment.StatusCode);

        // Delete loan (-$100 -> bal $420)
        var delRes = await client.DeleteAsync($"/api/vanessa/ledger/{loan.Id}");
        Assert.Equal(HttpStatusCode.NoContent, delRes.StatusCode);

        var after = await client.GetFromJsonAsync<VanessaWorkspaceDto>("/api/vanessa");
        Assert.NotNull(after);
        Assert.Equal(420.00m, after.Balance);
        Assert.DoesNotContain(after.Entries, e => e.Id == loan.Id);
        Assert.True(after.Entries.Single(e => e.Id == bill.Id).Settled);
    }

    [Fact]
    public async Task Recurring_rule_log_debit_and_toggle_free_month_persist()
    {
        using var isolated = new TuttiHqFactory();
        var client = isolated.CreateClient();

        // Swimming starts with nextIsFreeMonth = true -> logs $0 bill
        var freeLog = await client.PostAsync("/api/vanessa/rules/rule-swim/log-debit", null);
        Assert.Equal(HttpStatusCode.Created, freeLog.StatusCode);
        var freeEntry = await freeLog.Content.ReadFromJsonAsync<DueQLedgerEntryDto>();
        Assert.NotNull(freeEntry);
        Assert.Equal(0m, freeEntry.FullAmount);
        Assert.Equal(0m, freeEntry.PartnerShare);
        Assert.True(freeEntry.Settled);
        Assert.Contains("$0", freeEntry.PromoNote ?? "");

        // End free month -> paidMonthsCompleted = 1, nextIsFreeMonth = false
        var toggleOff = await client.PostAsync("/api/vanessa/rules/rule-swim/toggle-free-month", null);
        Assert.Equal(HttpStatusCode.OK, toggleOff.StatusCode);
        var updatedRule = await toggleOff.Content.ReadFromJsonAsync<DueQRecurringRuleDto>();
        Assert.NotNull(updatedRule?.PromoThreePlusOne);
        Assert.False(updatedRule!.PromoThreePlusOne!.NextIsFreeMonth);
        Assert.Equal(1, updatedRule.PromoThreePlusOne.PaidMonthsCompleted);

        // Log again -> full $168 bill ($84 share)
        var paidLog = await client.PostAsync("/api/vanessa/rules/rule-swim/log-debit", null);
        Assert.Equal(HttpStatusCode.Created, paidLog.StatusCode);
        var paidEntry = await paidLog.Content.ReadFromJsonAsync<DueQLedgerEntryDto>();
        Assert.NotNull(paidEntry);
        Assert.Equal(168m, paidEntry.FullAmount);
        Assert.Equal(84m, paidEntry.PartnerShare);
        Assert.False(paidEntry.Settled);

        // Re-enable free month
        var toggleOn = await client.PostAsync("/api/vanessa/rules/rule-swim/toggle-free-month", null);
        Assert.Equal(HttpStatusCode.OK, toggleOn.StatusCode);
        var restoredRule = await toggleOn.Content.ReadFromJsonAsync<DueQRecurringRuleDto>();
        Assert.True(restoredRule?.PromoThreePlusOne?.NextIsFreeMonth);
    }

    [Fact]
    public async Task Oggio_outings_save_and_unsave_persist_and_reject_unknown_id()
    {
        using var isolated = new TuttiHqFactory();
        var client = isolated.CreateClient();

        var unknown = await client.PutAsJsonAsync("/api/vanessa/outings/does-not-exist/saved", new { saved = true });
        Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);

        var save = await client.PutAsJsonAsync("/api/vanessa/outings/og-brickworks/saved", new { saved = true });
        Assert.Equal(HttpStatusCode.OK, save.StatusCode);
        var savedRes = await save.Content.ReadFromJsonAsync<SavedOutingsResponse>();
        Assert.NotNull(savedRes);
        Assert.Contains("og-brickworks", savedRes.SavedOutingIds);

        var afterSave = await client.GetFromJsonAsync<VanessaWorkspaceDto>("/api/vanessa");
        Assert.Contains("og-brickworks", afterSave!.SavedOutingIds);

        var unsave = await client.PutAsJsonAsync("/api/vanessa/outings/og-brickworks/saved", new { saved = false });
        Assert.Equal(HttpStatusCode.OK, unsave.StatusCode);
        var unsavedRes = await unsave.Content.ReadFromJsonAsync<SavedOutingsResponse>();
        Assert.DoesNotContain("og-brickworks", unsavedRes!.SavedOutingIds);
    }
}
