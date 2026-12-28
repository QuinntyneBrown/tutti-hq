import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild, viewChildren } from '@angular/core';
import {
  TuttiConfirmDialogComponent,
  TuttiDashboardCardComponent,
  TuttiFabMenuComponent,
  TuttiFabTemplate,
  TuttiGridGuidesComponent,
  TuttiMenuItem,
  TuttiModeToggleComponent,
  TuttiOverflowMenuComponent,
  TuttiSegmentTabsComponent,
  TuttiStateFrameComponent,
  clampColSpan,
} from '@tutti/ui';
import { fieldErrors, problemMessage } from '../../core/workspace-api';
import { Card, CardKind } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import {
  AgentsCardComponent,
  ApprovalsCardComponent,
  LifePulseCardComponent,
  MeetingsCardComponent,
  MetricsCardComponent,
  NoteCardComponent,
  QuickChatCardComponent,
  ScheduledCardComponent,
} from './cards';

export const CARD_TEMPLATES: (TuttiFabTemplate & { id: CardKind })[] = [
  { id: 'quick-chat', label: 'Ask Tutti Bot', icon: 'chat' },
  { id: 'meetings', label: 'Meetings', icon: 'video' },
  { id: 'approvals', label: 'Approvals', icon: 'check-circle' },
  { id: 'scheduled', label: 'Scheduled work', icon: 'clock' },
  { id: 'life-pulse', label: 'Life Stack', icon: 'layers' },
  { id: 'agents', label: 'Agents', icon: 'bot' },
  { id: 'metrics', label: 'Telemetry', icon: 'activity' },
  { id: 'note', label: 'Note', icon: 'edit' },
];

const NAME_MAX = 60;
const TITLE_MAX = 80;

export function validateName(raw: string, max: number, what: string): string {
  const v = raw.trim();
  if (!v) return `Enter a ${what}.`;
  if (v.length > max) return `Keep the ${what} to ${max} characters or fewer.`;
  return '';
}

/** Dashboard: named dashboards, Live/Edit 12-column grid, FAB, card menus, drag reorder/resize (L2-008..L2-017). */
@Component({
  selector: 'hq-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TuttiSegmentTabsComponent,
    TuttiOverflowMenuComponent,
    TuttiModeToggleComponent,
    TuttiDashboardCardComponent,
    TuttiGridGuidesComponent,
    TuttiFabMenuComponent,
    TuttiStateFrameComponent,
    TuttiConfirmDialogComponent,
    QuickChatCardComponent,
    MeetingsCardComponent,
    ApprovalsCardComponent,
    ScheduledCardComponent,
    LifePulseCardComponent,
    AgentsCardComponent,
    MetricsCardComponent,
    NoteCardComponent,
  ],
  templateUrl: './dashboard.page.html',
  styles: `
    .hq-inline-form { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--space-2); }
    .hq-inline-form .field { min-width: 12rem; }
    .hq-rename { margin-top: var(--space-6); }
  `,
})
export class DashboardPage {
  protected readonly store = inject(WorkspaceStore);
  protected readonly templates = CARD_TEMPLATES;
  private readonly grid = viewChild<ElementRef<HTMLElement>>('grid');
  private readonly confirm = viewChild(TuttiConfirmDialogComponent);
  private readonly cardShells = viewChildren(TuttiDashboardCardComponent);
  private readonly host = inject(ElementRef<HTMLElement>);

  protected readonly creating = signal(false);
  protected readonly createName = signal('');
  protected readonly createError = signal('');
  protected readonly renaming = signal(false);
  protected readonly renameValue = signal('');
  protected readonly renameError = signal('');
  protected readonly fabOpen = signal(false);

  protected readonly editingCardId = signal<string | null>(null);
  protected readonly draftTitle = signal('');
  protected readonly titleError = signal('');
  private editingOriginal: Card | null = null;

  protected readonly draggedId = signal<string | null>(null);
  protected readonly overId = signal<string | null>(null);
  protected readonly resizingId = signal<string | null>(null);
  private layoutBefore: Card[] = [];

  protected readonly dash = this.store.activeDashboard;
  protected readonly tabs = computed(() =>
    this.store.dashboards().map((d) => ({ id: d.id, label: d.name, starred: d.id === this.store.defaultDashboardId() })),
  );
  protected readonly menuItems = computed<TuttiMenuItem[]>(() => {
    const d = this.dash();
    const items: TuttiMenuItem[] = [];
    if (d && d.id === this.store.defaultDashboardId()) items.push({ id: 'default', label: 'Default dashboard', muted: true, star: true });
    else items.push({ id: 'set-default', label: 'Set as default', star: true });
    items.push({ id: 'rename', label: 'Rename', icon: 'edit' });
    if (this.store.dashboards().length > 1) items.push({ id: 'delete', label: 'Delete', icon: 'trash', danger: true });
    return items;
  });

  // ------------------------------------------------------------ dashboards
  protected startCreate(): void {
    this.creating.set(true);
    this.createName.set('');
    this.createError.set('');
    setTimeout(() => this.focus('#new-dashboard-name'));
  }

  protected cancelCreate(): void {
    this.creating.set(false);
    this.createError.set('');
  }

  protected async submitCreate(event: Event): Promise<void> {
    event.preventDefault();
    const err = validateName(this.createName(), NAME_MAX, 'dashboard name');
    if (err) {
      this.createError.set(err);
      return;
    }
    try {
      await this.store.createDashboard(this.createName().trim());
      this.creating.set(false);
    } catch (e) {
      this.createError.set(fieldErrors(e)['name'] ?? problemMessage(e));
    }
  }

  protected onMenu(item: TuttiMenuItem): void {
    const d = this.dash();
    if (!d) return;
    if (item.id === 'set-default') void this.store.setDefaultDashboard(d.id);
    if (item.id === 'rename') {
      this.renaming.set(true);
      this.renameValue.set(d.name);
      this.renameError.set('');
      setTimeout(() => this.focus('#rename-dashboard'));
    }
    if (item.id === 'delete') this.confirm()?.show();
  }

  protected async submitRename(event: Event): Promise<void> {
    event.preventDefault();
    const d = this.dash();
    if (!d) return;
    const err = validateName(this.renameValue(), NAME_MAX, 'dashboard name');
    if (err) {
      this.renameError.set(err);
      return;
    }
    this.renaming.set(false);
    if (this.renameValue().trim() !== d.name) await this.store.renameDashboard(d.id, this.renameValue().trim());
  }

  protected cancelRename(): void {
    this.renaming.set(false);
  }

  protected confirmDelete(): void {
    const d = this.dash();
    if (d) void this.store.deleteDashboard(d.id);
  }

  protected selectDashboard(id: string): void {
    this.finishEditing();
    this.store.selectDashboard(id);
  }

  protected setMode(edit: boolean): void {
    if (!edit) {
      this.finishEditing();
      this.cardShells().forEach((c) => c.closeMenu());
    }
    this.store.editMode.set(edit);
  }

  protected addTemplate(t: TuttiFabTemplate): void {
    void this.store.addCard(t.id as CardKind, t.label);
  }

  // ------------------------------------------------------------ card menu & inline edit
  protected onCardMenu(card: Card, action: 'edit' | 'delete'): void {
    if (action === 'delete') {
      if (this.editingCardId() === card.id) this.editingCardId.set(null);
      void this.store.deleteCard(card.id);
      return;
    }
    this.finishEditing();
    this.store.editMode.set(true);
    this.editingCardId.set(card.id);
    this.editingOriginal = { ...card };
    this.draftTitle.set(card.title);
    this.titleError.set('');
    setTimeout(() => this.focus(`#card-title-${CSS.escape(card.id)}`));
  }

  protected onTitleInput(value: string): void {
    this.draftTitle.set(value);
    if (this.titleError()) this.titleError.set(validateName(value, TITLE_MAX, 'card title'));
  }

  protected commitTitle(card: Card): void {
    if (this.editingCardId() !== card.id) return;
    const err = validateName(this.draftTitle(), TITLE_MAX, 'card title');
    if (err) {
      this.titleError.set(err);
      return;
    }
    const title = this.draftTitle().trim();
    const original = this.editingOriginal;
    this.titleError.set('');
    if (title !== card.title) {
      this.store.editCardLocal(card.id, { title });
      void this.store.persistCard(card.id, { title }, original ?? undefined);
      this.editingOriginal = original ? { ...original, title } : { ...card, title };
    }
    this.closeEditingUnlessFocusStays(card.id);
  }

  protected cancelTitleEdit(card: Card): void {
    if (this.editingCardId() !== card.id) return;
    this.editingCardId.set(null);
    this.titleError.set('');
    this.editingOriginal = null;
  }

  /** Keep a Note card in inline edit while focus moves between its title and body. */
  private closeEditingUnlessFocusStays(cardId: string): void {
    setTimeout(() => {
      const active = document.activeElement as HTMLElement | null;
      const inCard = active?.closest(`[data-card-id="${CSS.escape(cardId)}"]`);
      const editingField = active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT');
      if (!(inCard && editingField) && this.editingCardId() === cardId) this.editingCardId.set(null);
    });
  }

  protected onNoteInput(card: Card, body: string): void {
    this.store.editCardLocal(card.id, { noteBody: body });
  }

  protected commitNote(card: Card): void {
    const original = this.editingOriginal;
    if (original && original.id === card.id && (original.noteBody ?? '') === (card.noteBody ?? '')) {
      this.closeEditingUnlessFocusStays(card.id);
      return;
    }
    void this.store.persistCard(card.id, { noteBody: card.noteBody ?? '' }, original ?? undefined);
    if (original && original.id === card.id) this.editingOriginal = { ...card };
    this.closeEditingUnlessFocusStays(card.id);
  }

  /** Leave inline editing, keeping valid changes and restoring an invalid title. */
  private finishEditing(): void {
    const id = this.editingCardId();
    if (!id) return;
    const card = this.dash()?.cards.find((c) => c.id === id);
    if (card) {
      const err = validateName(this.draftTitle(), TITLE_MAX, 'card title');
      const title = this.draftTitle().trim();
      if (!err && title !== card.title) {
        this.store.editCardLocal(card.id, { title });
        void this.store.persistCard(card.id, { title }, this.editingOriginal ?? undefined);
      }
    }
    this.editingCardId.set(null);
    this.titleError.set('');
  }

  // ------------------------------------------------------------ drag to reorder
  protected onDragStart(event: DragEvent, card: Card): void {
    if (!this.store.editMode() || this.editingCardId() === card.id) {
      event.preventDefault();
      return;
    }
    this.layoutBefore = [...(this.dash()?.cards ?? [])];
    this.draggedId.set(card.id);
    event.dataTransfer?.setData('text/plain', card.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  protected onDragOver(event: DragEvent, card: Card): void {
    if (!this.draggedId()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.overId.set(card.id);
  }

  protected onDrop(event: DragEvent, card: Card): void {
    event.preventDefault();
    const from = this.draggedId() ?? event.dataTransfer?.getData('text/plain');
    this.draggedId.set(null);
    this.overId.set(null);
    if (!from || from === card.id) return;
    if (this.store.moveCard(from, card.id)) void this.store.persistLayout(this.layoutBefore);
  }

  protected onDragEnd(): void {
    this.draggedId.set(null);
    this.overId.set(null);
  }

  // ------------------------------------------------------------ drag to resize
  protected onResizeStart(event: PointerEvent, card: Card): void {
    const grid = this.grid()?.nativeElement;
    if (!grid) return;
    const colWidth = grid.getBoundingClientRect().width / 12;
    if (colWidth <= 0) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startSpan = card.colSpan;
    const before = card.colSpan;
    this.resizingId.set(card.id);
    let frame = 0;
    let lastX = startX;
    const cleanup = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      this.resizingId.set(null);
    };
    const move = (ev: PointerEvent) => {
      lastX = ev.clientX;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const next = clampColSpan(startSpan + Math.round((lastX - startX) / colWidth));
        if (next !== this.dash()?.cards.find((c) => c.id === card.id)?.colSpan) this.store.resizeCardLocal(card.id, next);
      });
    };
    const up = (ev: PointerEvent) => {
      cleanup();
      const final = clampColSpan(startSpan + Math.round((ev.clientX - startX) / colWidth));
      this.store.resizeCardLocal(card.id, final);
      if (final !== before) void this.store.persistCard(card.id, { colSpan: final }, { ...card, colSpan: before });
    };
    const cancel = () => {
      cleanup();
      this.store.resizeCardLocal(card.id, before);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  }

  protected onResizeBy(card: Card, delta: number): void {
    const next = clampColSpan(card.colSpan + delta);
    if (next === card.colSpan) return;
    const before = card.colSpan;
    this.store.resizeCardLocal(card.id, next);
    void this.store.persistCard(card.id, { colSpan: next }, { ...card, colSpan: before });
  }

  private focus(selector: string): void {
    (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>(selector)?.focus();
  }
}
