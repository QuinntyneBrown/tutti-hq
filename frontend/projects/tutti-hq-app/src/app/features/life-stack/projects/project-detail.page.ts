import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiConfirmDialogComponent,
  TuttiIconComponent,
  TuttiStatHeroComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import { ProjectDoc, ProjectItem } from '../../../core/models';
import { WorkspaceApi, problemMessage } from '../../../core/workspace-api';
import { WorkspaceStore } from '../../../core/workspace-store';
import { MarkdownBlocksComponent } from './markdown-blocks.component';
import { MarkdownBlock, parseMarkdownBlocks } from './markdown-renderer';

/** Top-level Project detail workspace (`/projects/:projectId`, L2-050, L2-051). */
@Component({
  selector: 'hq-project-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiConfirmDialogComponent,
    TuttiIconComponent,
    TuttiStatHeroComponent,
    TuttiStateFrameComponent,
    MarkdownBlocksComponent,
  ],
  template: `
    <div class="hq-stage-sm stack stack--lg">
      <div>
        <tutti-breadcrumb [crumbs]="[{ label: 'Projects', link: '/projects' }]" />
        <div class="hq-title-row hq-domain-title-row">
          <span class="hq-domain-icon" aria-hidden="true"><tutti-icon name="git-branch" size="sm" /></span>
          <h1 class="hq-screen-title">{{ project()?.name ?? projectId() }}</h1>
        </div>
      </div>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading project" [rows]="3" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load project" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          @if (project(); as p) {
            <tutti-stat-hero [value]="heroValue(p)" [breakdown]="heroBreakdown(p)" [ariaLabel]="p.name + ' summary'">
              <a heroActions class="hq-dueq-btn" [routerLink]="['/issues', p.id]" data-testid="project-open-issues-link">
                <tutti-icon name="list-checks" size="sm" /><span>Issues</span>
              </a>
              <a heroActions class="hq-dueq-btn" [href]="p.gitHubUrl" target="_blank" rel="noopener noreferrer">
                <tutti-icon name="external-link" size="sm" /><span>GitHub</span>
              </a>
              <button heroActions class="hq-dueq-btn" type="button" [attr.aria-expanded]="editing()" (click)="toggleEdit(p)" data-testid="project-edit-btn">
                <tutti-icon name="edit" size="sm" /><span>Edit</span>
              </button>
              <button heroActions class="hq-dueq-btn hq-del-btn" type="button" (click)="askDelete()" data-testid="project-delete-btn">
                <tutti-icon name="trash" size="sm" /><span>Delete</span>
              </button>

              @if (editing()) {
                <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="saveEdit($event, p)" data-testid="project-edit-form">
                  <div class="form-grid form-grid--2">
                    <div class="field">
                      <label class="field__label" for="pd-name">Name</label>
                      <input class="input" id="pd-name" type="text" [value]="editName()" (input)="editName.set($any($event.target).value); editError.set('')" />
                    </div>
                    <div class="field">
                      <label class="field__label" for="pd-cat">Category</label>
                      <input class="input" id="pd-cat" type="text" [value]="editCategory()" (input)="editCategory.set($any($event.target).value)" />
                    </div>
                  </div>
                  <div class="form-grid form-grid--2">
                    <div class="field">
                      <label class="field__label" for="pd-url">GitHub URL</label>
                      <input class="input" id="pd-url" type="url" [value]="editGitHubUrl()" (input)="editGitHubUrl.set($any($event.target).value); editError.set('')" />
                    </div>
                    <div class="field">
                      <label class="field__label" for="pd-path">Local path</label>
                      <input class="input mono" id="pd-path" type="text" [value]="editLocalPath()" (input)="editLocalPath.set($any($event.target).value)" />
                    </div>
                  </div>
                  <div class="field">
                    <label class="field__label" for="pd-desc">Description</label>
                    <input class="input" id="pd-desc" type="text" [value]="editDescription()" (input)="editDescription.set($any($event.target).value)" />
                  </div>
                  @if (editError()) {
                    <span class="field__error" role="alert">{{ editError() }}</span>
                  }
                  <div class="cluster cluster--end">
                    <button class="btn btn--sm" type="button" (click)="editing.set(false)">Cancel</button>
                    <button class="btn btn--primary btn--sm" type="submit" [disabled]="saving()">Save changes</button>
                  </div>
                </form>
              }
            </tutti-stat-hero>

            <section class="hq-card stack stack--sm" aria-label="Repository details">
              @if (p.description) {
                <p class="text-sm text-muted" style="margin: 0">{{ p.description }}</p>
              }
              <dl class="hq-pd-meta">
                <div>
                  <dt class="text-caption text-muted">Category</dt>
                  <dd>{{ p.category }}</dd>
                </div>
                <div>
                  <dt class="text-caption text-muted">Repository</dt>
                  <dd><a class="hq-pd-link" [href]="p.gitHubUrl" target="_blank" rel="noopener noreferrer">{{ p.gitHubUrl }}</a></dd>
                </div>
                @if (p.localPath) {
                  <div>
                    <dt class="text-caption text-muted">Local path</dt>
                    <dd class="mono text-caption">{{ p.localPath }}</dd>
                  </div>
                }
              </dl>
            </section>

            @if (activeDoc(); as doc) {
              <section class="hq-card stack stack--md" data-testid="project-doc-viewer">
                <div class="hq-pd-bar">
                  <button class="btn btn--sm" type="button" (click)="activeDoc.set(null)">
                    <tutti-icon name="chevron-left" size="sm" /><span>Back</span>
                  </button>
                  <span class="mono text-caption text-muted truncate">{{ doc.path }}</span>
                </div>
                <hq-markdown-blocks [blocks]="docBlocks()" (docOpen)="openDoc(p.id, $event)" />
              </section>
            } @else if (overviewBlocks().length > 0) {
              <section class="hq-card stack stack--md" aria-label="Issues overview" data-testid="project-overview">
                @if (docError()) {
                  <p class="field__error" role="alert">{{ docError() }}</p>
                }
                <hq-markdown-blocks [blocks]="overviewBlocks()" (docOpen)="openDoc(p.id, $event)" />
              </section>
            } @else if (!p.hasViewer) {
              <section class="hq-card stack stack--sm" data-testid="project-no-viewer-notice">
                <p class="text-sm text-muted" style="margin: 0">
                  No issues viewer yet. Add <code>docs/issues/*.md</code> or <code>tools/issues-viewer</code> when ready.
                </p>
                <div>
                  <a class="btn btn--sm" [routerLink]="['/issues', p.id]">Open issues view</a>
                </div>
              </section>
            }
          } @else {
            <tutti-state-frame
              state="empty"
              icon="git-branch"
              heading="Project not found"
              text="Choose one of the projects from the directory."
              actionLabel="Back to Projects"
              (action)="goToDirectory()"
            />
          }
        }
      }
    </div>

    <tutti-confirm-dialog
      #confirmDlg
      heading="Delete project?"
      [text]="project() ? 'Removes “' + project()!.name + '” from Projects. Local repository files are never modified.' : ''"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
    />
  `,
  styles: `
    .hq-domain-title-row { margin-top: var(--space-2); }
    .hq-domain-drawer { margin-top: var(--space-4); padding-top: var(--space-4); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-pd-meta { display: grid; gap: var(--space-3); margin: 0; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
    .hq-pd-meta dt { margin-bottom: var(--space-0-5); }
    .hq-pd-meta dd { margin: 0; word-break: break-word; }
    .hq-pd-link { color: var(--color-accent); text-decoration: underline; }
    .hq-pd-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-bottom: var(--space-3); border-bottom: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class ProjectDetailPage {
  readonly projectId = input.required<string>();
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);
  private readonly router = inject(Router);
  private readonly confirmDlg = viewChild<TuttiConfirmDialogComponent>('confirmDlg');

  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly editName = signal('');
  protected readonly editCategory = signal('');
  protected readonly editGitHubUrl = signal('');
  protected readonly editLocalPath = signal('');
  protected readonly editDescription = signal('');
  protected readonly editError = signal('');

  protected readonly overviewMarkdown = signal<string | null>(null);
  protected readonly activeDoc = signal<ProjectDoc | null>(null);
  protected readonly docError = signal('');

  protected readonly project = computed(() => this.store.projects().find((p) => p.id === this.projectId()) ?? null);
  protected readonly overviewBlocks = computed<MarkdownBlock[]>(() => {
    const md = this.overviewMarkdown();
    return md ? parseMarkdownBlocks(md) : [];
  });
  protected readonly docBlocks = computed<MarkdownBlock[]>(() => {
    const doc = this.activeDoc();
    return doc ? parseMarkdownBlocks(doc.content) : [];
  });

  constructor() {
    effect(() => {
      const pid = this.projectId();
      this.editing.set(false);
      this.activeDoc.set(null);
      this.docError.set('');
      this.overviewMarkdown.set(null);
      if (pid) {
        void this.loadOverview(pid);
      }
    });
  }

  protected heroValue(p: ProjectItem): string {
    if (!p.hasViewer) return 'No viewer';
    return `${p.openCount + p.inProgressCount} open`;
  }

  protected heroBreakdown(p: ProjectItem): string {
    if (!p.hasViewer) return p.category;
    const effort = p.remainingEffortDays > 0 ? ` · ${p.remainingEffortDays}d remaining` : '';
    return `${p.completedCount} completed · ${p.totalCount} total${effort}`;
  }

  protected toggleEdit(p: ProjectItem): void {
    if (this.editing()) {
      this.editing.set(false);
      return;
    }
    this.editName.set(p.name);
    this.editCategory.set(p.category);
    this.editGitHubUrl.set(p.gitHubUrl);
    this.editLocalPath.set(p.localPath);
    this.editDescription.set(p.description);
    this.editError.set('');
    this.editing.set(true);
  }

  protected async saveEdit(event: Event, p: ProjectItem): Promise<void> {
    event.preventDefault();
    const trimmedName = this.editName().trim();
    const trimmedUrl = this.editGitHubUrl().trim();
    if (!trimmedName) {
      this.editError.set('Enter a project name.');
      return;
    }
    if (!/^https:\/\/\S+/i.test(trimmedUrl)) {
      this.editError.set('Enter a valid https:// GitHub URL.');
      return;
    }

    this.saving.set(true);
    try {
      const updated = await this.store.updateProject(p.id, {
        name: trimmedName,
        category: this.editCategory().trim() || 'Open Source',
        gitHubUrl: trimmedUrl,
        localPath: this.editLocalPath().trim(),
        description: this.editDescription().trim(),
      });
      if (updated) {
        this.editing.set(false);
      }
    } finally {
      this.saving.set(false);
    }
  }

  protected askDelete(): void {
    this.confirmDlg()?.show();
  }

  protected async confirmDelete(): Promise<void> {
    const p = this.project();
    if (!p) return;
    const ok = await this.store.deleteProject(p);
    if (ok) {
      void this.router.navigate(['/projects']);
    }
  }

  protected goToDirectory(): void {
    void this.router.navigate(['/projects']);
  }

  protected async openDoc(projectId: string, href: string): Promise<void> {
    this.docError.set('');
    try {
      const doc = await firstValueFrom(this.api.getProjectDoc(projectId, href));
      this.activeDoc.set(doc);
    } catch (err) {
      this.docError.set(problemMessage(err, 'Could not open linked document.'));
    }
  }

  private async loadOverview(pid: string): Promise<void> {
    try {
      const res = await firstValueFrom(this.api.getProjectIssues(pid));
      if (this.projectId() === pid) {
        this.overviewMarkdown.set(res.overviewMarkdown ?? null);
      }
    } catch {
      // Keep page functional even if local README cannot be read
    }
  }
}
