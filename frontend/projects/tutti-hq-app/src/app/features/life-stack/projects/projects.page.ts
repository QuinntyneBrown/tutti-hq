import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiConfirmDialogComponent,
  TuttiDisclosureFilterOption,
  TuttiIconComponent,
  TuttiStatHeroComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { ProjectItem } from '../../../core/models';
import { WorkspaceStore } from '../../../core/workspace-store';

/** First-class open-source Projects workspace under Life Stack (L2-050). */
@Component({
  selector: 'hq-projects-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiConfirmDialogComponent,
    TuttiIconComponent,
    TuttiStatHeroComponent,
    TuttiStateFrameComponent,
  ],
  template: `
    <div class="hq-stage-sm stack stack--lg">
      <div>
        <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }]" />
        <div class="hq-title-row hq-domain-title-row">
          <span class="hq-domain-icon" aria-hidden="true"><tutti-icon name="git-branch" size="sm" /></span>
          <h1 class="hq-screen-title">Projects</h1>
        </div>
      </div>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading projects" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load projects" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          <tutti-stat-hero [value]="heroValue()" [breakdown]="heroBreakdown()" ariaLabel="Projects summary">
            <a heroActions class="hq-dueq-btn" routerLink="/life-stack/projects/issues" data-testid="all-issues-link">
              <tutti-icon name="list-checks" size="sm" /><span>Issues</span>
            </a>
            <button
              heroActions
              class="hq-dueq-btn hq-dueq-btn--signal"
              type="button"
              [attr.aria-expanded]="formOpen()"
              (click)="openCreate()"
              data-testid="add-project-btn"
            >
              + Add project
            </button>

            @if (formOpen()) {
              <form heroDrawer class="hq-domain-drawer stack stack--sm" novalidate (submit)="submit($event)" data-testid="project-form">
                <div class="form-grid form-grid--2">
                  <div class="field">
                    <label class="field__label" for="proj-name">Name</label>
                    <input class="input" id="proj-name" type="text" placeholder="My Open Source Repo" [value]="name()" (input)="name.set($any($event.target).value); formError.set('')" />
                  </div>
                  <div class="field">
                    <label class="field__label" for="proj-cat">Category</label>
                    <input class="input" id="proj-cat" type="text" placeholder="Tutti" [value]="category()" (input)="category.set($any($event.target).value)" />
                  </div>
                </div>
                <div class="form-grid form-grid--2">
                  <div class="field">
                    <label class="field__label" for="proj-url">GitHub URL</label>
                    <input class="input" id="proj-url" type="url" placeholder="https://github.com/QuinntyneBrown/repo" [value]="gitHubUrl()" (input)="gitHubUrl.set($any($event.target).value); formError.set('')" />
                  </div>
                  <div class="field">
                    <label class="field__label" for="proj-path">Local path</label>
                    <input class="input mono" id="proj-path" type="text" placeholder="/Users/quinntynebrown/projects/repo" [value]="localPath()" (input)="localPath.set($any($event.target).value)" />
                  </div>
                </div>
                <div class="field">
                  <label class="field__label" for="proj-desc">Description</label>
                  <input class="input" id="proj-desc" type="text" placeholder="Short summary" [value]="description()" (input)="description.set($any($event.target).value)" />
                </div>
                @if (formError()) {
                  <span class="field__error" role="alert">{{ formError() }}</span>
                }
                <div class="cluster cluster--end">
                  <button class="btn btn--sm" type="button" (click)="closeForm()">Cancel</button>
                  <button class="btn btn--primary btn--sm" type="submit" [disabled]="saving()">
                    {{ editingId() ? 'Save changes' : 'Add project' }}
                  </button>
                </div>
              </form>
            }
          </tutti-stat-hero>

          <div class="hq-proj-toolbar">
            <div class="cluster" role="group" aria-label="Filter projects by category">
              @for (cat of categoryFilters(); track cat.id) {
                <button
                  class="hq-dueq-pill"
                  type="button"
                  [attr.aria-pressed]="categoryFilter() === cat.id"
                  (click)="categoryFilter.set(cat.id)"
                >
                  {{ cat.label }}
                </button>
              }
            </div>
            <label class="visually-hidden" for="proj-search">Search projects</label>
            <input
              id="proj-search"
              class="input hq-proj-search"
              type="search"
              placeholder="Search projects…"
              [value]="query()"
              (input)="query.set($any($event.target).value)"
            />
          </div>

          @if (filteredProjects().length === 0) {
            <tutti-state-frame
              state="empty"
              icon="git-branch"
              heading="No matching projects"
              text="Try a different category or search query."
              actionLabel="Reset filters"
              (action)="resetFilters()"
            />
          } @else {
            <div class="hq-card hq-proj-list" data-testid="projects-list">
              @for (p of filteredProjects(); track p.id) {
                <article class="hq-proj-row" [attr.data-project]="p.id" data-testid="project-row">
                  <div class="hq-proj-row__main min-w-0">
                    <div class="hq-proj-row__title-line">
                      <a class="hq-proj-row__name" [routerLink]="['/life-stack/projects/issues', p.id]">{{ p.name }}</a>
                      <span class="hq-proj-cat">{{ p.category }}</span>
                    </div>
                    @if (p.description) {
                      <p class="hq-proj-row__desc text-sm text-muted">{{ p.description }}</p>
                    }
                    <div class="hq-proj-row__meta">
                      @if (p.hasViewer) {
                        <span class="mono text-caption" data-testid="project-issue-counts">
                          {{ p.openCount + p.inProgressCount }} open · {{ p.completedCount }} done
                        </span>
                      } @else {
                        <span class="text-caption text-muted" data-testid="project-no-viewer">No issues viewer yet</span>
                      }
                    </div>
                  </div>
                  <div class="hq-proj-row__actions">
                    <a class="btn btn--ghost btn--sm" [href]="p.gitHubUrl" target="_blank" rel="noopener noreferrer" [attr.aria-label]="p.name + ' on GitHub'">
                      <tutti-icon name="external-link" size="sm" /><span>GitHub</span>
                    </a>
                    <a class="btn btn--sm" [routerLink]="['/life-stack/projects/issues', p.id]">Issues</a>
                    <div class="hq-proj-menu-wrap">
                      <button
                        class="btn btn--ghost btn--icon btn--sm"
                        type="button"
                        [attr.aria-label]="'Manage ' + p.name"
                        [attr.aria-expanded]="openMenuId() === p.id"
                        (click)="toggleMenu(p.id)"
                      >
                        <tutti-icon name="more" size="sm" />
                      </button>
                      @if (openMenuId() === p.id) {
                        <div class="hq-proj-menu" role="menu">
                          <button type="button" role="menuitem" class="hq-proj-menu__item" (click)="openEdit(p)">
                            <tutti-icon name="edit" size="sm" /><span>Edit</span>
                          </button>
                          <button type="button" role="menuitem" class="hq-proj-menu__item hq-del-btn" (click)="askDelete(p)">
                            <tutti-icon name="trash" size="sm" /><span>Delete</span>
                          </button>
                        </div>
                      }
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        }
      }
    </div>

    <tutti-confirm-dialog
      #confirmDlg
      heading="Delete project?"
      [text]="pendingDelete() ? 'Removes “' + pendingDelete()!.name + '” from Life Stack Projects. Local repository files are never modified.' : ''"
      confirmLabel="Delete"
      (confirmed)="confirmDelete()"
    />
  `,
  styles: `
    .hq-domain-title-row { margin-top: var(--space-2); }
    .hq-domain-drawer { margin-top: var(--space-4); padding-top: var(--space-4); border-top: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-proj-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }
    .hq-proj-search { width: min(100%, 16rem); }
    .hq-proj-list { padding: 0; overflow: visible; }
    .hq-proj-row {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3);
      padding: var(--space-4) var(--space-5);
      border-bottom: var(--border-width-hairline) solid var(--color-border-default);
    }
    .hq-proj-row:last-child { border-bottom: 0; }
    .hq-proj-row__main { flex: 1 1 18rem; display: flex; flex-direction: column; gap: var(--space-1); }
    .hq-proj-row__title-line { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
    .hq-proj-row__name { font: var(--text-label); font-weight: var(--font-weight-semibold); color: var(--color-fg-default); text-decoration: none; }
    .hq-proj-row__name:hover { text-decoration: underline; }
    .hq-proj-cat {
      font: var(--text-caption); color: var(--color-fg-muted);
      padding: 0 var(--space-2); border-radius: var(--radius-full);
      border: var(--border-width-hairline) solid var(--color-border-default);
      background: var(--color-bg-subtle);
    }
    .hq-proj-row__desc { margin: 0; }
    .hq-proj-row__meta { display: flex; align-items: center; gap: var(--space-3); margin-top: var(--space-0-5); }
    .hq-proj-row__actions { display: flex; align-items: center; gap: var(--space-2); flex: none; }
    .hq-proj-menu-wrap { position: relative; }
    .hq-proj-menu {
      position: absolute; right: 0; top: calc(100% + var(--space-1)); z-index: var(--z-popover);
      min-width: 9rem; padding: var(--space-1);
      background: var(--color-bg-surface); border: var(--border-width-hairline) solid var(--color-border-strong);
      border-radius: var(--radius-md); box-shadow: var(--shadow-2);
      display: flex; flex-direction: column;
    }
    .hq-proj-menu__item {
      display: flex; align-items: center; gap: var(--space-2); width: 100%;
      padding: var(--space-2) var(--space-3); border: 0; border-radius: var(--radius-sm);
      background: transparent; color: var(--color-fg-default); font: var(--text-caption);
      cursor: pointer; text-align: left;
    }
    .hq-proj-menu__item:hover { background: var(--color-bg-subtle); }
    .hq-del-btn { color: var(--color-danger-fg); }
  `,
})
export class ProjectsPage {
  protected readonly store = inject(WorkspaceStore);
  private readonly confirmDlg = viewChild<TuttiConfirmDialogComponent>('confirmDlg');

  protected readonly categoryFilter = signal('all');
  protected readonly query = signal('');
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly name = signal('');
  protected readonly category = signal('Tutti');
  protected readonly gitHubUrl = signal('');
  protected readonly localPath = signal('');
  protected readonly description = signal('');
  protected readonly formError = signal('');
  protected readonly openMenuId = signal<string | null>(null);
  protected readonly pendingDelete = signal<ProjectItem | null>(null);

  protected readonly heroValue = computed(() => {
    const count = this.store.projects().length;
    return `${count} ${count === 1 ? 'project' : 'projects'}`;
  });

  protected readonly heroBreakdown = computed(() => {
    const list = this.store.projects();
    const withViewer = list.filter((p) => p.hasViewer).length;
    const open = list.reduce((s, p) => s + p.openCount + p.inProgressCount, 0);
    return `${withViewer} with issues viewer · ${open} open issues`;
  });

  protected readonly categoryFilters = computed<TuttiDisclosureFilterOption[]>(() => {
    const cats = Array.from(new Set(this.store.projects().map((p) => p.category).filter(Boolean))).sort();
    return [{ id: 'all', label: 'All' }, ...cats.map((c) => ({ id: c, label: c }))];
  });

  protected readonly filteredProjects = computed(() => {
    const cat = this.categoryFilter();
    const q = this.query().trim().toLowerCase();
    return this.store.projects().filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q)
        || p.category.toLowerCase().includes(q)
        || p.description.toLowerCase().includes(q)
        || p.id.toLowerCase().includes(q)
      );
    });
  });

  protected openCreate(): void {
    if (this.formOpen() && !this.editingId()) {
      this.closeForm();
      return;
    }
    this.editingId.set(null);
    this.name.set('');
    this.category.set('Tutti');
    this.gitHubUrl.set('');
    this.localPath.set('');
    this.description.set('');
    this.formError.set('');
    this.formOpen.set(true);
  }

  protected openEdit(project: ProjectItem): void {
    this.openMenuId.set(null);
    this.editingId.set(project.id);
    this.name.set(project.name);
    this.category.set(project.category);
    this.gitHubUrl.set(project.gitHubUrl);
    this.localPath.set(project.localPath);
    this.description.set(project.description);
    this.formError.set('');
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
    this.formError.set('');
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    const trimmedName = this.name().trim();
    const trimmedUrl = this.gitHubUrl().trim();
    if (!trimmedName) {
      this.formError.set('Enter a project name.');
      return;
    }
    if (!/^https:\/\/\S+/i.test(trimmedUrl)) {
      this.formError.set('Enter a valid https:// GitHub URL.');
      return;
    }

    this.saving.set(true);
    try {
      const payload = {
        name: trimmedName,
        gitHubUrl: trimmedUrl,
        localPath: this.localPath().trim(),
        category: this.category().trim() || 'Open Source',
        description: this.description().trim(),
      };
      const editId = this.editingId();
      const result = editId
        ? await this.store.updateProject(editId, payload)
        : await this.store.createProject(payload);
      if (result) {
        this.closeForm();
      }
    } finally {
      this.saving.set(false);
    }
  }

  protected toggleMenu(id: string): void {
    this.openMenuId.update((cur) => (cur === id ? null : id));
  }

  protected askDelete(project: ProjectItem): void {
    this.openMenuId.set(null);
    this.pendingDelete.set(project);
    this.confirmDlg()?.open();
  }

  protected async confirmDelete(): Promise<void> {
    const target = this.pendingDelete();
    this.pendingDelete.set(null);
    if (!target) return;
    await this.store.deleteProject(target);
  }

  protected resetFilters(): void {
    this.categoryFilter.set('all');
    this.query.set('');
  }
}
