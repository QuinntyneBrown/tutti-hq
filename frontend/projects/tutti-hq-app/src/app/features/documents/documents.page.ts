import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TuttiBadgeComponent, TuttiIconComponent, TuttiStateFrameComponent, TuttiToastService } from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import { WorkspaceDocument } from '../../core/models';
import { WorkspaceApi } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

const PAGE_SIZE = 50;

/** Documents library with real-time case-insensitive title/domain filter and pagination for >50 items (L2-027, L2-036). */
@Component({
  selector: 'hq-documents-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiBadgeComponent, TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="stack stack--lg">
      <div class="cluster cluster--between">
        <h1>Documents</h1>
        <div class="hq-search-wrap">
          <tutti-icon name="search" size="sm" />
          <label class="visually-hidden" for="doc-search">Filter documents</label>
          <input class="input input--sm" id="doc-search" type="search" placeholder="Filter documents…"
                 [value]="query()" (input)="onQuery($any($event.target).value)" />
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
          @if (filtered().length === 0) {
            <tutti-state-frame state="empty" icon="file"
                               [heading]="query().trim() ? 'No matching documents' : 'No documents yet'"
                               [text]="query().trim() ? 'No documents match “' + query().trim() + '”.' : 'Documents drafted with your agents will appear here.'"
                               [actionLabel]="query().trim() ? 'Clear search' : ''"
                               (action)="onQuery('')" />
          } @else {
            <div class="hq-doc-list" role="list" data-testid="document-list">
              @for (doc of visible(); track doc.id) {
                <button class="hq-doc-row" type="button" role="listitem" (click)="open(doc)" data-testid="document-row">
                  <span class="hq-domain-icon" aria-hidden="true"><tutti-icon name="file" size="sm" /></span>
                  <span class="min-w-0 stack stack--xs hq-doc-body">
                    <span class="cluster">
                      <span class="hq-card__title truncate">{{ doc.title }}</span>
                      <tutti-badge>{{ doc.type }}</tutti-badge>
                    </span>
                    <span class="text-caption text-muted">{{ doc.excerpt }}</span>
                    <span class="cluster text-caption text-muted">
                      <span>{{ doc.domain }}</span><span>·</span><span>Drafted with {{ doc.agent }}</span>
                    </span>
                  </span>
                  <span class="mono text-caption text-muted hq-doc-time">{{ doc.updated }}</span>
                </button>
              }
            </div>
            @if (totalPages() > 1) {
              <nav class="pagination" aria-label="Document pages">
                <button class="pagination__item" type="button" [disabled]="page() === 0" (click)="page.set(page() - 1)">Previous</button>
                <span class="text-caption text-muted mono">Page {{ page() + 1 }} of {{ totalPages() }}</span>
                <button class="pagination__item" type="button" [disabled]="page() >= totalPages() - 1" (click)="page.set(page() + 1)">Next</button>
              </nav>
            }
          }
        }
      }
    </div>
  `,
  styles: `
    .hq-doc-row { width: 100%; text-align: left; background: none; border-inline: 0; border-top: 0; font: inherit; color: inherit; cursor: pointer; }
    .hq-doc-body { flex: 1; }
    .hq-doc-time { flex: none; }
  `,
})
export class DocumentsPage {
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);
  private readonly toast = inject(TuttiToastService);

  protected readonly query = signal('');
  protected readonly page = signal(0);

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const docs = this.store.documents();
    if (!q) return docs;
    return docs.filter((d) => d.title.toLowerCase().includes(q) || d.domain.toLowerCase().includes(q));
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  protected readonly visible = computed(() => {
    const start = this.page() * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  protected onQuery(value: string): void {
    this.query.set(value);
    this.page.set(0);
  }

  protected async open(doc: WorkspaceDocument): Promise<void> {
    this.toast.show(`Opened "${doc.title}"`);
    try {
      await firstValueFrom(this.api.openDocument(doc.id));
    } catch {
      /* non-fatal audit ping */
    }
  }
}
