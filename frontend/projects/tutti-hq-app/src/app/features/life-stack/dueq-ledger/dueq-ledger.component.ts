import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TuttiIconComponent, TuttiPaginationComponent } from '@tutti/ui';
import {
  BillingCycle,
  CYCLE_LABELS,
  ComputedLedgerRow,
  DueQLedgerEntry,
  DueQRecurringRule,
  KID_META,
  KidId,
  PaymentMethod,
  computeRunningLedger,
  formatBalanceCad,
  formatCad,
  formatSignedCad,
} from '../../../core/models';

export type DueQActionDrawer = 'none' | 'add-bill' | 'lend-money' | 'record-payment';
export type DueQFilterTab = 'all' | 'bills' | 'loans' | 'payments' | 'recurring';

/**
 * Vanessa Brown "Due to Q" (DueQ) running-balance ledger and recurring auto-debit rules
 * (Magic Patterns shared/DueQLedger.tsx, L2-044).
 */
@Component({
  selector: 'hq-dueq-ledger',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent, TuttiPaginationComponent],
  templateUrl: './dueq-ledger.component.html',
  styleUrl: './dueq-ledger.component.css',
})
export class DueQLedgerComponent {
  readonly entries = input.required<DueQLedgerEntry[]>();
  readonly rules = input.required<DueQRecurringRule[]>();

  readonly addBill = output<{
    title: string;
    fullAmount: number;
    dateLabel: string;
    cycle: BillingCycle;
    kids: KidId[];
    promoNote?: string;
    note?: string;
  }>();
  readonly addLoan = output<{
    title: string;
    amount: number;
    dateLabel: string;
    method: PaymentMethod;
    note?: string;
  }>();
  readonly recordPayment = output<{
    amount: number;
    dateLabel: string;
    method: PaymentMethod;
    note?: string;
  }>();
  readonly toggleSettled = output<DueQLedgerEntry>();
  readonly deleteEntry = output<string>();
  readonly logRuleDebit = output<string>();
  readonly toggleRuleFreeMonth = output<string>();

  protected readonly PAGE_SIZE = 5;
  protected readonly KID_META = KID_META;
  protected readonly CYCLE_LABELS = CYCLE_LABELS;
  protected readonly ALL_KIDS: KidId[] = ['olivia', 'makayla'];
  protected readonly METHODS: PaymentMethod[] = ['e-Transfer', 'Cash', 'Other'];
  protected readonly formatCad = formatCad;
  protected readonly formatBalanceCad = formatBalanceCad;
  protected readonly formatSignedCad = formatSignedCad;

  protected readonly activeDrawer = signal<DueQActionDrawer>('none');
  protected readonly activeFilter = signal<DueQFilterTab>('all');
  protected readonly expandedId = signal<string | null>(null);
  protected readonly page = signal(1);

  // Add 50/50 Bill form
  protected readonly billAmount = signal('84.00');
  protected readonly billTitle = signal('Gymnastics — TGI');
  protected readonly billDate = signal('Dec 28');
  protected readonly billCycle = signal<BillingCycle>('bi-weekly');
  protected readonly billKids = signal<KidId[]>(['makayla']);
  protected readonly billHasPromo = signal(false);
  protected readonly billIsFreePromoCycle = signal(false);
  protected readonly billNote = signal('');

  // Lend Money form
  protected readonly loanAmount = signal('100.00');
  protected readonly loanTitle = signal('Lent to Vanessa');
  protected readonly loanDate = signal('Dec 28');
  protected readonly loanMethod = signal<PaymentMethod>('e-Transfer');
  protected readonly loanNote = signal('');

  // Record Payment form
  protected readonly payAmount = signal('150.00');
  protected readonly payDate = signal('Dec 28');
  protected readonly payMethod = signal<PaymentMethod>('e-Transfer');
  protected readonly payNote = signal('');

  protected readonly rows = computed<ComputedLedgerRow[]>(() => computeRunningLedger(this.entries()));
  protected readonly currentBalance = computed(() => {
    const r = this.rows();
    return r.length > 0 ? r[0].runningBalance : 0;
  });

  protected readonly decSplitTotal = computed(() =>
    this.entries()
      .filter((e) => e.monthGroup === 'December 2026' && e.kind === 'bill')
      .reduce((s, e) => s + (e.partnerShare ?? 0), 0),
  );
  protected readonly decLoanTotal = computed(() =>
    this.entries()
      .filter((e) => e.monthGroup === 'December 2026' && e.kind === 'loan')
      .reduce((s, e) => s + (e.amount ?? 0), 0),
  );
  protected readonly decPaidTotal = computed(() =>
    this.entries()
      .filter((e) => e.monthGroup === 'December 2026' && e.kind === 'payment')
      .reduce((s, e) => s + (e.amount ?? 0), 0),
  );

  protected readonly loansCount = computed(() => this.entries().filter((e) => e.kind === 'loan').length);
  protected readonly paymentsCount = computed(() => this.entries().filter((e) => e.kind === 'payment').length);

  protected readonly filterTabs = computed<{ id: DueQFilterTab; label: string }[]>(() => [
    { id: 'all', label: 'All' },
    { id: 'bills', label: '50/50 bills' },
    { id: 'loans', label: `Lent (${this.loansCount()})` },
    { id: 'payments', label: `Payments (${this.paymentsCount()})` },
    { id: 'recurring', label: `Auto-debits (${this.rules().length})` },
  ]);

  protected readonly visibleRows = computed(() => {
    const f = this.activeFilter();
    return this.rows().filter(({ entry }) => {
      if (f === 'bills') return entry.kind === 'bill';
      if (f === 'loans') return entry.kind === 'loan';
      if (f === 'payments') return entry.kind === 'payment';
      return true;
    });
  });

  protected readonly totalItems = computed(() =>
    this.activeFilter() === 'recurring' ? this.rules().length : this.visibleRows().length,
  );
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.PAGE_SIZE)));
  protected readonly safePage = computed(() => Math.min(this.page(), this.totalPages()));
  protected readonly startIndex = computed(() => (this.safePage() - 1) * this.PAGE_SIZE);
  protected readonly endIndex = computed(() => Math.min(this.startIndex() + this.PAGE_SIZE, this.totalItems()));
  protected readonly pagedRows = computed(() => this.visibleRows().slice(this.startIndex(), this.endIndex()));
  protected readonly pagedRules = computed(() => this.rules().slice(this.startIndex(), this.endIndex()));

  protected readonly parsedBillAmount = computed(() =>
    this.billIsFreePromoCycle() ? 0 : Math.max(0, Number.parseFloat(this.billAmount() || '0') || 0),
  );
  protected readonly previewPartnerShare = computed(() => Math.round((this.parsedBillAmount() / 2) * 100) / 100);
  protected readonly parsedLoanAmount = computed(() => Math.max(0, Number.parseFloat(this.loanAmount() || '0') || 0));
  protected readonly parsedPayAmount = computed(() => Math.max(0, Number.parseFloat(this.payAmount() || '0') || 0));
  protected readonly previewNewBalance = computed(
    () => Math.round((this.currentBalance() - this.parsedPayAmount()) * 100) / 100,
  );
  protected readonly isOverpayment = computed(
    () => this.parsedPayAmount() > this.currentBalance() && this.currentBalance() > 0,
  );

  protected toggleDrawer(target: DueQActionDrawer): void {
    const next = this.activeDrawer() === target ? 'none' : target;
    if (next === 'record-payment' && this.currentBalance() > 0) {
      this.payAmount.set(this.currentBalance().toFixed(2));
    }
    this.activeDrawer.set(next);
  }

  protected setFilter(filter: DueQFilterTab): void {
    this.activeFilter.set(filter);
    this.page.set(1);
  }

  protected toggleExpand(id: string): void {
    this.expandedId.update((curr) => (curr === id ? null : id));
  }

  protected applyLessonPreset(rule: DueQRecurringRule): void {
    const isFree = Boolean(rule.promoThreePlusOne?.nextIsFreeMonth);
    this.billTitle.set(`${rule.activity} — ${rule.provider}`);
    this.billAmount.set(rule.fullAmount.toFixed(2));
    this.billCycle.set(rule.cycle);
    this.billKids.set([...rule.kids]);
    this.billHasPromo.set(Boolean(rule.promoThreePlusOne));
    this.billIsFreePromoCycle.set(isFree);
  }

  protected toggleKid(kid: KidId): void {
    this.billKids.update((prev) =>
      prev.includes(kid) ? (prev.length > 1 ? prev.filter((k) => k !== kid) : prev) : [...prev, kid],
    );
  }

  protected onBillHasPromoChange(checked: boolean): void {
    this.billHasPromo.set(checked);
    if (!checked) this.billIsFreePromoCycle.set(false);
  }

  protected submitBill(event: Event): void {
    event.preventDefault();
    const title = this.billTitle().trim();
    if (!title) return;
    if (!this.billIsFreePromoCycle() && this.parsedBillAmount() <= 0) return;

    this.addBill.emit({
      title,
      fullAmount: this.parsedBillAmount(),
      dateLabel: this.billDate().trim() || 'Today',
      cycle: this.billCycle(),
      kids: this.billKids(),
      promoNote: this.billHasPromo()
        ? this.billIsFreePromoCycle()
          ? '3 mo + 1 free · Free promo month ($0)'
          : '3 mo + 1 free promo'
        : undefined,
      note: this.billNote().trim() || undefined,
    });
    this.billNote.set('');
    this.activeDrawer.set('none');
  }

  protected submitLoan(event: Event): void {
    event.preventDefault();
    if (this.parsedLoanAmount() <= 0) return;
    this.addLoan.emit({
      title: this.loanTitle().trim() || 'Lent to Vanessa',
      amount: this.parsedLoanAmount(),
      dateLabel: this.loanDate().trim() || 'Today',
      method: this.loanMethod(),
      note: this.loanNote().trim() || undefined,
    });
    this.loanNote.set('');
    this.activeDrawer.set('none');
  }

  protected submitPayment(event: Event): void {
    event.preventDefault();
    if (this.parsedPayAmount() <= 0) return;
    this.recordPayment.emit({
      amount: this.parsedPayAmount(),
      dateLabel: this.payDate().trim() || 'Today',
      method: this.payMethod(),
      note: this.payNote().trim() || undefined,
    });
    this.payNote.set('');
    this.activeDrawer.set('none');
  }

  protected removeEntry(id: string): void {
    if (this.expandedId() === id) this.expandedId.set(null);
    this.deleteEntry.emit(id);
  }

  protected ruleKidsLabel(rule: DueQRecurringRule): string {
    return rule.kids.map((k) => `${KID_META[k].name} (${KID_META[k].age})`).join(' & ');
  }

  protected entrySubtitle(entry: DueQLedgerEntry): string {
    if (entry.kind === 'payment') return `${entry.dateLabel} · ${entry.method ?? 'e-Transfer'}`;
    if (entry.kind === 'loan') return `${entry.dateLabel} · 100% loan · ${entry.method ?? 'e-Transfer'}`;
    const cycle = entry.cycle ? CYCLE_LABELS[entry.cycle] : 'One-time';
    return `${entry.dateLabel} · ${formatCad(entry.fullAmount ?? 0)} (50/50) · ${cycle}`;
  }

  protected ruleSubtitle(rule: DueQRecurringRule): string {
    const base = `${CYCLE_LABELS[rule.cycle]} · Next ${rule.nextDebitDate}`;
    if (!rule.promoThreePlusOne) return base;
    return `${base} · ${rule.promoThreePlusOne.nextIsFreeMonth ? 'Jan $0 free' : `${rule.promoThreePlusOne.paidMonthsCompleted}/3 promo`}`;
  }
}
