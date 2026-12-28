import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import {
  TuttiConfirmDialogComponent,
  TuttiDisclosureFilterOption,
  TuttiDisclosureListComponent,
  TuttiIconComponent,
  TuttiStateFrameComponent,
  TuttiToastService,
} from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import { WorkspaceDocument } from '../../core/models';
import { WorkspaceApi } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

const DOMAIN_FILTERS: TuttiDisclosureFilterOption[] = [
  { id: 'All', label: 'All' },
  { id: 'Consulting', label: 'Consulting' },
  { id: 'Photography', label: 'Photography' },
  { id: 'Family', label: 'Family' },
  { id: 'Finance', label: 'Finance' },
];

/** Documents library v2 with domain filter tabs, 1–5 pagination, inline reader, Discuss, and Undo delete (L2-007, L2-027, L2-036, L2-049). */
@Component({
  selector: 'hq-documents-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiConfirmDialogComponent, TuttiDisclosureListComponent, TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="hq-stage-sm stack stack--lg">
      <div class="hq-screen-bar">
        <h1 class="hq-screen-title">Documents</h1>
        <div class="hq-search-wrap">
          <tutti-icon name="search" size="sm" />
          <label class="visually-hidden" for="doc-search">Search documents</label>
          <input
            class="input"
            id="doc-search"
            type="search"
            placeholder="Search documents…"
            [value]="query()"
            (input)="onQuery($any($event.target).value)"
          />
        </div>
      </div>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading documents" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load documents" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          <tutti-disclosure-list
            ariaLabel="Workspace documents"
            filterLabel="Filter documents by domain"
            [filters]="domainFilters"
            [selectedFilter]="selectedDomain()"
            [totalItems]="filtered().length"
            [page]="page()"
            [pageSize]="5"
            (filterChange)="setDomain($event)"
            (pageChange)="page.set($event)"
          >
            @for (doc of visible(); track doc.id) {
              <div class="hq-dueq-item" data-testid="document-row">
                <button
                  class="hq-dueq-row"
                  type="button"
                  [attr.aria-expanded]="expandedId() === doc.id"
                  (click)="toggleExpand(doc)"
                >
                  <div class="min-w-0">
                    <div class="hq-dueq-row__title truncate">{{ doc.title }}</div>
                    <div class="hq-dueq-row__sub truncate">{{ doc.domain }} · {{ doc.type }} · {{ doc.updated }}</div>
                  </div>
                  <span class="text-muted" aria-hidden="true">
                    <tutti-icon [name]="expandedId() === doc.id ? 'chevron-down' : 'chevron-right'" size="sm" />
                  </span>
                </button>
                @if (expandedId() === doc.id) {
                  <div class="hq-dueq-detail stack stack--sm" data-testid="document-reader">
                    <p class="text-body-sm">{{ doc.summary || doc.excerpt }}</p>
                    @if (doc.keyFacts && doc.keyFacts.length > 0) {
                      <ul class="hq-doc-facts">
                        @for (fact of doc.keyFacts; track fact) {
                          <li>• {{ fact }}</li>
                        }
                      </ul>
                    }
                    <div class="hq-screen-bar hq-doc-footer">
                      <span class="mono text-caption text-muted truncate">{{ doc.filePath || ('Drafted with ' + doc.agent) }}</span>
                      <div class="cluster">
                        <button class="btn btn--sm" type="button" (click)="copy(doc)" data-testid="doc-copy-btn">
                          <tutti-icon name="copy" size="sm" /><span>Copy</span>
                        </button>
                        <button class="btn btn--sm" type="button" (click)="discuss(doc)" data-testid="doc-discuss-btn">
                          <tutti-icon name="chat" size="sm" /><span>Discuss</span>
                        </button>
                        <button class="btn btn--ghost btn--sm hq-del-btn" type="button" (click)="requestDelete(doc)" data-testid="doc-delete-btn">
                          <tutti-icon name="trash" size="sm" /><span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            } @empty {
              <div class="hq-doc-empty">
                <tutti-state-frame
                  state="no-results"
                  [heading]="query().trim() || selectedDomain() !== 'All' ? 'No matching documents' : 'No documents yet'"
                  [text]="query().trim() ? 'No documents match “' + query().trim() + '”.' : 'Switch back to All or clear your search.'"
                  [actionLabel]="query().trim() || selectedDomain() !== 'All' ? 'Clear filters' : ''"
                  (action)="resetFilters()"
                />
              </div>
            }
          </tutti-disclosure-list>
        }
      }
    </div>

    <tutti-confirm-dialog
      #deleteDialog
      heading="Delete document?"
      [text]="pendingDelete() ? 'Remove “' + pendingDelete()!.title + '” from your Documents library? You can undo right after.' : ''"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
    />
  `,
  styles: `
    .hq-doc-footer { padding-top: var(--space-2); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-doc-empty { padding: var(--space-4); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class DocumentsPage {
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);
  private readonly toast = inject(TuttiToastService);

  private readonly deleteDialog = viewChild<TuttiConfirmDialogComponent>('deleteDialog');

  protected readonly domainFilters = DOMAIN_FILTERS;
  protected readonly query = signal('');
  protected readonly selectedDomain = signal('All');
  protected readonly page = signal(1);
  protected readonly expandedId = signal<string | null>(null);
  protected readonly pendingDelete = signal<WorkspaceDocument | null>(null);

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const dom = this.selectedDomain();
    return this.store.documents().filter((d) => {
      if (dom !== 'All' && d.domain.toLowerCase() !== dom.toLowerCase()) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.domain.toLowerCase().includes(q);
    });
  });

  protected readonly visible = computed(() => {
    const start = (this.page() - 1) * 5;
    return this.filtered().slice(start, start + 5);
  });

  protected onQuery(value: string): void {
    this.query.set(value);
    this.page.set(1);
  }

  protected setDomain(domain: string): void {
    this.selectedDomain.set(domain);
    this.page.set(1);
    this.expandedId.set(null);
  }

  protected resetFilters(): void {
    this.query.set('');
    this.selectedDomain.set('All');
    this.page.set(1);
  }

  protected async toggleExpand(doc: WorkspaceDocument): Promise<void> {
    const opening = this.expandedId() !== doc.id;
    this.expandedId.set(opening ? doc.id : null);
    if (!opening) return;
    try {
      await firstValueFrom(this.api.openDocument(doc.id));
    } catch {
      /* non-fatal audit ping */
    }
  }

  protected async copy(doc: WorkspaceDocument): Promise<void> {
    const text = [doc.title, doc.summary || doc.excerpt, ...(doc.keyFacts ?? []), doc.filePath ?? ''].filter(Boolean).join('\n');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be unavailable in headless environments.
    }
    this.toast.show(`Copied "${doc.title}"`);
  }

  protected async discuss(doc: WorkspaceDocument): Promise<void> {
    const agent = this.store.agents().find((a) => a.name.toLowerCase() === doc.agent.toLowerCase());
    await this.store.openChatWith(agent?.id ?? 'tutti-bot', `Review "${doc.title}" and summarize next steps.`);
  }

  protected requestDelete(doc: WorkspaceDocument): void {
    this.pendingDelete.set(doc);
    this.deleteDialog()?.show();
  }

  protected async confirmDelete(): Promise<void> {
    const doc = this.pendingDelete();
    this.pendingDelete.set(null);
    if (!doc) return;
    await this.store.deleteDocumentWithUndo(doc);
    if (this.expandedId() === doc.id) this.expandedId.set(null);
  }
}
