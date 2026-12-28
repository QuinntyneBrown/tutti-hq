import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TuttiBreadcrumbComponent,
  TuttiIconComponent,
  TuttiStatHeroComponent,
  TuttiStateFrameComponent,
} from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import {
  IssuesSummary,
  ProjectDoc,
  ProjectIssue,
  ProjectItem,
} from '../../../core/models';
import { WorkspaceApi, problemMessage } from '../../../core/workspace-api';
import { WorkspaceStore } from '../../../core/workspace-store';
import { MarkdownBlocksComponent } from './markdown-blocks.component';
import { MarkdownBlock, parseMarkdownBlocks } from './markdown-renderer';

type ViewMode = 'loading' | 'ready' | 'error';

/**
 * Dual-mode Issues Viewer under Life Stack > Projects > Issues (L2-051):
 * - `/life-stack/projects/issues` -> Aggregate cross-project issues with filters, search, pagination
 * - `/life-stack/projects/issues/:projectId` -> Single-project general issue viewer (or empty state when !hasViewer)
 */
@Component({
  selector: 'hq-issues-viewer-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TuttiBreadcrumbComponent,
    TuttiIconComponent,
    TuttiStatHeroComponent,
    TuttiStateFrameComponent,
    MarkdownBlocksComponent,
  ],
  template: `
    <div class="hq-stage-lg stack stack--lg">
      <div>
        <tutti-breadcrumb [crumbs]="breadcrumbs()" />
        <div class="hq-title-row hq-domain-title-row">
          <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="projectId() ? 'git-branch' : 'list-checks'" size="sm" /></span>
          <h1 class="hq-screen-title">{{ pageTitle() }}</h1>
        </div>
      </div>

      @switch (mode()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading issues" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame
            state="error"
            heading="Could not load issues"
            [text]="errorMessage()"
            actionLabel="Try again"
            (action)="reload()"
          />
        }
        @default {
          @if (projectId() && !projectHasViewer()) {
            <div class="stack stack--md hq-empty-viewer" data-testid="no-viewer-state">
              <tutti-state-frame
                state="empty"
                icon="list-checks"
                heading="No issues viewer yet"
                [text]="emptyViewerText()"
                actionLabel="Refresh"
                (action)="reload()"
              />
              @if (currentProject()?.gitHubUrl; as ghUrl) {
                <div class="hq-empty-viewer__actions">
                  <a class="btn btn--sm" [href]="ghUrl" target="_blank" rel="noopener noreferrer">
                    <tutti-icon name="external-link" size="sm" /><span>Open on GitHub</span>
                  </a>
                </div>
              }
            </div>
          } @else {
            <tutti-stat-hero [value]="heroValue()" [breakdown]="heroBreakdown()" [ariaLabel]="pageTitle() + ' summary'">
              @if (currentProject()?.gitHubUrl; as ghUrl) {
                <a heroActions class="hq-dueq-btn" [href]="ghUrl" target="_blank" rel="noopener noreferrer">
                  <tutti-icon name="external-link" size="sm" /><span>GitHub</span>
                </a>
              }
              <button heroActions class="hq-dueq-btn" type="button" (click)="reload()" data-testid="issues-refresh-btn">
                <tutti-icon name="refresh" size="sm" /><span>Refresh</span>
              </button>
            </tutti-stat-hero>

            <div class="hq-issues-filters" role="search" aria-label="Filter issues">
              @if (!projectId()) {
                <label class="visually-hidden" for="iss-project-filter">Project</label>
                <select
                  id="iss-project-filter"
                  class="select hq-issues-select"
                  [value]="projectFilter()"
                  (change)="onProjectFilter($any($event.target).value)"
                  data-testid="issues-project-filter"
                >
                  <option value="all">All projects</option>
                  @for (p of store.projects(); track p.id) {
                    <option [value]="p.id">{{ p.name }}</option>
                  }
                </select>
              }

              <div class="cluster" role="group" aria-label="Filter by status">
                @for (s of statusOptions; track s.id) {
                  <button
                    class="hq-dueq-pill"
                    type="button"
                    [attr.aria-pressed]="statusFilter() === s.id"
                    (click)="onStatusFilter(s.id)"
                  >
                    {{ s.label }}
                  </button>
                }
              </div>

              <label class="visually-hidden" for="iss-type-filter">Type</label>
              <select
                id="iss-type-filter"
                class="select hq-issues-select"
                [value]="typeFilter()"
                (change)="onTypeFilter($any($event.target).value)"
              >
                <option value="all">All types</option>
                <option value="Slice">Slices</option>
                <option value="Epic">Epics</option>
                <option value="Bug">Bugs</option>
                <option value="Task">Tasks</option>
              </select>

              <label class="visually-hidden" for="iss-search">Search issues</label>
              <input
                id="iss-search"
                class="input hq-issues-search"
                type="search"
                placeholder="Search # or title…"
                [value]="searchQuery()"
                (input)="onSearch($any($event.target).value)"
                data-testid="issues-search-input"
              />
            </div>

            <div class="hq-issues-split">
              <section class="hq-card hq-issues-list-pane" aria-label="Issues list">
                @if (projectId() && overviewMarkdown()) {
                  <button
                    class="hq-issue-row"
                    type="button"
                    [attr.aria-pressed]="selectedKind() === 'overview'"
                    (click)="selectOverview()"
                  >
                    <div class="hq-issue-row__top">
                      <span class="mono text-caption text-muted">README</span>
                      <span class="hq-issue-badge">Overview</span>
                    </div>
                    <div class="hq-issue-row__title">Project Overview</div>
                  </button>
                }

                @for (issue of displayedIssues(); track issue.projectId + ':' + issue.number) {
                  <button
                    class="hq-issue-row"
                    type="button"
                    [attr.aria-pressed]="selectedKind() === 'issue' && selectedIssue()?.projectId === issue.projectId && selectedIssue()?.number === issue.number"
                    (click)="selectIssue(issue)"
                    data-testid="issue-row"
                  >
                    <div class="hq-issue-row__top">
                      <span class="mono text-caption text-muted">#{{ issue.number }}</span>
                      @if (!projectId()) {
                        <span class="hq-issue-proj">{{ issue.projectName }}</span>
                      }
                      <span [class]="'hq-issue-badge hq-issue-badge--' + issue.status">{{ issue.statusLabel }}</span>
                    </div>
                    <div class="hq-issue-row__title">{{ issue.title }}</div>
                    <div class="hq-issue-row__meta text-caption text-muted">
                      <span>{{ issue.type }}</span>
                      @if (issue.effortDays > 0) {
                        <span class="mono">{{ issue.effortDays }}d</span>
                      }
                      @if (issue.totalChecks > 0) {
                        <span class="mono">{{ issue.checkedCount }}/{{ issue.totalChecks }}</span>
                      }
                      @if (issue.status !== 'completed' && issue.blockedBy.length > 0) {
                        <span class="hq-issue-blocked">Blocked</span>
                      }
                    </div>
                  </button>
                } @empty {
                  <div class="hq-dueq-detail text-sm text-muted">No matching issues.</div>
                }

                @if (!projectId() && hasMoreAggregate()) {
                  <div class="hq-issues-more">
                    <button class="btn btn--sm" type="button" [disabled]="loadingMore()" (click)="loadMoreAggregate()">
                      {{ loadingMore() ? 'Loading…' : 'Load more (' + aggregateIssues().length + ' of ' + aggregateTotalMatched() + ')' }}
                    </button>
                  </div>
                }
              </section>

              <section class="hq-card hq-issues-detail-pane" aria-label="Issue details">
                @if (activeDoc(); as doc) {
                  <div class="stack stack--md" data-testid="linked-doc-viewer">
                    <div class="hq-detail-bar">
                      <button class="btn btn--sm" type="button" (click)="activeDoc.set(null)">
                        <tutti-icon name="chevron-left" size="sm" /><span>Back</span>
                      </button>
                      <span class="mono text-caption text-muted truncate">{{ doc.path }}</span>
                    </div>
                    <hq-markdown-blocks [blocks]="docBlocks()" (docOpen)="openDoc(doc.projectId, $event)" />
                  </div>
                } @else if (selectedKind() === 'overview' && overviewBlocks().length > 0) {
                  <div class="stack stack--md" data-testid="overview-reader">
                    <hq-markdown-blocks [blocks]="overviewBlocks()" (docOpen)="openDoc(currentProject()?.id || '', $event)" />
                  </div>
                } @else if (selectedIssue(); as issue) {
                  <div class="stack stack--md" data-testid="issue-detail-reader">
                    <div class="hq-detail-bar">
                      <div class="cluster">
                        <span class="mono text-caption text-muted">#{{ issue.number }}</span>
                        <span [class]="'hq-issue-badge hq-issue-badge--' + issue.status">{{ issue.statusLabel }}</span>
                        <span class="hq-issue-badge">{{ issue.type }}</span>
                        @if (issue.effortDays > 0) {
                          <span class="mono text-caption text-muted">{{ issue.effortDays }}d</span>
                        }
                      </div>
                      @if (!projectId()) {
                        <a class="btn btn--sm" [routerLink]="['/life-stack/projects/issues', issue.projectId]">
                          Open {{ issue.projectName }}
                        </a>
                      }
                    </div>

                    @if (issue.dependencies.length > 0) {
                      <div class="cluster" aria-label="Dependencies">
                        <span class="text-caption text-muted">Depends on:</span>
                        @for (dep of issue.dependencies; track dep.number) {
                          @if (projectId() && dep.resolved) {
                            <button type="button" class="hq-dep-chip" (click)="jumpToNumber(dep.number)" [attr.data-status]="dep.status">
                              #{{ dep.number }} · {{ dep.status }}
                            </button>
                          } @else {
                            <span class="hq-dep-chip" [attr.data-status]="dep.status">
                              #{{ dep.number }} · {{ dep.status }}
                            </span>
                          }
                        }
                      </div>
                    }

                    @if (docError()) {
                      <p class="field__error" role="alert">{{ docError() }}</p>
                    }

                    <hq-markdown-blocks [blocks]="selectedBlocks()" (docOpen)="openDoc(issue.projectId, $event)" />
                  </div>
                } @else {
                  <p class="text-sm text-muted">Select an issue to inspect its details.</p>
                }
              </section>
            </div>
          }
        }
      }
    </div>
  `,
  styles: `
    .hq-domain-title-row { margin-top: var(--space-2); }
    .hq-empty-viewer__actions { display: flex; justify-content: center; }
    .hq-issues-filters { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
    .hq-issues-select { width: auto; min-width: 9rem; }
    .hq-issues-search { flex: 1 1 12rem; max-width: 18rem; }
    .hq-issues-split { display: grid; gap: var(--space-4); grid-template-columns: minmax(0, 1fr); align-items: start; }
    @media (min-width: 62rem) {
      .hq-issues-split { grid-template-columns: minmax(18rem, 23rem) minmax(0, 1fr); }
    }
    .hq-issues-list-pane { padding: 0; max-height: 70dvh; overflow-y: auto; }
    .hq-issue-row {
      display: flex; flex-direction: column; gap: var(--space-1); width: 100%; text-align: left;
      padding: var(--space-3) var(--space-4); border: 0;
      border-bottom: var(--border-width-hairline) solid var(--color-border-default);
      background: transparent; color: var(--color-fg-default); cursor: pointer;
    }
    .hq-issue-row:last-child { border-bottom: 0; }
    .hq-issue-row:hover { background: var(--color-bg-subtle); }
    .hq-issue-row[aria-pressed="true"] { background: var(--color-bg-subtle); box-shadow: inset 2px 0 0 var(--color-brand-signal); }
    .hq-issue-row__top { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
    .hq-issue-row__title { font: var(--text-label); font-weight: var(--font-weight-medium); }
    .hq-issue-row__meta { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
    .hq-issue-proj {
      font: var(--text-caption); padding: 0 var(--space-1-5, 0.375rem); border-radius: var(--radius-sm);
      background: var(--color-bg-canvas); border: var(--border-width-hairline) solid var(--color-border-default);
      color: var(--color-fg-muted);
    }
    .hq-issue-badge {
      font: var(--text-caption); padding: 0 var(--space-2); border-radius: var(--radius-full);
      background: var(--color-bg-subtle); border: var(--border-width-hairline) solid var(--color-border-default);
      color: var(--color-fg-muted);
    }
    .hq-issue-badge--completed { color: var(--color-success-fg); }
    .hq-issue-badge--in-progress { color: var(--color-brand-signal); }
    .hq-issue-blocked { color: var(--color-danger-fg); font-weight: var(--font-weight-medium); }
    .hq-issues-more { padding: var(--space-3) var(--space-4); display: flex; justify-content: center; }
    .hq-issues-detail-pane { min-width: 0; overflow-x: auto; }
    .hq-detail-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding-bottom: var(--space-3); border-bottom: var(--border-width-hairline) solid var(--color-border-default); }
    .hq-dep-chip {
      font: var(--text-code); padding: var(--space-0-5) var(--space-2); border-radius: var(--radius-full);
      border: var(--border-width-hairline) solid var(--color-border-default);
      background: var(--color-bg-subtle); color: var(--color-fg-muted); cursor: pointer;
    }
    .hq-dep-chip[data-status="completed"] { color: var(--color-success-fg); }
    .hq-dep-chip[data-status="open"], .hq-dep-chip[data-status="missing"] { color: var(--color-danger-fg); }
    .hq-md-blocks { display: flex; flex-direction: column; gap: var(--space-3); font: var(--text-body); line-height: 1.55; }
    .hq-md-h1 { font: var(--text-heading-2); margin: 0; }
    .hq-md-h2 { font: var(--text-heading-3); margin: var(--space-2) 0 0; }
    .hq-md-p { margin: 0; word-break: break-word; }
    .hq-md-pre { margin: 0; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-bg-canvas); border: var(--border-width-hairline) solid var(--color-border-default); overflow-x: auto; font: var(--text-code); }
    .hq-md-list, .hq-md-checks { margin: 0; padding-left: var(--space-5); display: flex; flex-direction: column; gap: var(--space-1); }
    .hq-md-checks { list-style: none; padding-left: 0; }
    .hq-md-checks li.is-checked { color: var(--color-fg-muted); }
    .hq-md-table-wrap { overflow-x: auto; }
    .hq-md-table { width: 100%; border-collapse: collapse; font: var(--text-caption); }
    .hq-md-table th, .hq-md-table td { padding: var(--space-2); border: var(--border-width-hairline) solid var(--color-border-default); text-align: left; }
    .hq-md-quote { margin: 0; padding: var(--space-2) var(--space-3); border-left: 2px solid var(--color-border-strong); color: var(--color-fg-muted); }
    .hq-md-hr { border: 0; border-top: var(--border-width-hairline) solid var(--color-border-default); margin: var(--space-2) 0; }
    .hq-md-link {
      background: none; border: 0; padding: 0; font: inherit; color: var(--color-accent);
      text-decoration: underline; cursor: pointer;
    }
  `,
})
export class IssuesViewerPage {
  readonly projectId = input<string | undefined>(undefined);
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);

  protected readonly statusOptions = [
    { id: 'all', label: 'All' },
    { id: 'open', label: 'Open' },
    { id: 'in-progress', label: 'In progress' },
    { id: 'completed', label: 'Completed' },
  ];

  protected readonly mode = signal<ViewMode>('loading');
  protected readonly errorMessage = signal('');
  protected readonly summary = signal<IssuesSummary>({
    total: 0,
    open: 0,
    inProgress: 0,
    completed: 0,
    blocked: 0,
    remainingEffortDays: 0,
    indexedProjects: 0,
    projectsWithViewer: 0,
  });

  // Per-project state
  protected readonly currentProject = signal<ProjectItem | null>(null);
  protected readonly projectHasViewer = signal(true);
  protected readonly overviewMarkdown = signal<string | null>(null);
  protected readonly projectIssues = signal<ProjectIssue[]>([]);

  // Aggregate state
  protected readonly aggregateIssues = signal<ProjectIssue[]>([]);
  protected readonly aggregateTotalMatched = signal(0);
  protected readonly loadingMore = signal(false);

  // Filters
  protected readonly projectFilter = signal('all');
  protected readonly statusFilter = signal('all');
  protected readonly typeFilter = signal('all');
  protected readonly searchQuery = signal('');

  // Reader state
  protected readonly selectedKind = signal<'issue' | 'overview'>('issue');
  protected readonly selectedIssue = signal<ProjectIssue | null>(null);
  protected readonly activeDoc = signal<ProjectDoc | null>(null);
  protected readonly docError = signal('');

  protected readonly breadcrumbs = computed(() => {
    const pid = this.projectId();
    if (pid) {
      return [
        { label: 'Life Stack', link: '/life-stack' },
        { label: 'Projects', link: '/life-stack/projects' },
        { label: 'Issues', link: '/life-stack/projects/issues' },
      ];
    }
    return [
      { label: 'Life Stack', link: '/life-stack' },
      { label: 'Projects', link: '/life-stack/projects' },
    ];
  });

  protected readonly pageTitle = computed(() => {
    const pid = this.projectId();
    if (!pid) return 'Issues';
    return this.currentProject()?.name ?? this.store.projects().find((p) => p.id === pid)?.name ?? pid;
  });

  protected readonly emptyViewerText = computed(() =>
    `${this.pageTitle()} does not have an issues viewer yet. Add docs/issues/*.md or tools/issues-viewer later and click Refresh.`,
  );

  protected readonly heroValue = computed(() => {
    const s = this.summary();
    const active = s.open + s.inProgress;
    return `${active} open`;
  });

  protected readonly heroBreakdown = computed(() => {
    const s = this.summary();
    const effort = s.remainingEffortDays > 0 ? ` · ${s.remainingEffortDays}d remaining` : '';
    if (this.projectId()) {
      return `${s.completed} completed · ${s.total} total${effort}`;
    }
    return `${s.completed} completed across ${s.projectsWithViewer}/${s.indexedProjects} projects${effort}`;
  });

  protected readonly displayedIssues = computed<ProjectIssue[]>(() => {
    if (!this.projectId()) {
      return this.aggregateIssues();
    }
    const sf = this.statusFilter();
    const tf = this.typeFilter();
    const q = this.searchQuery().trim().toLowerCase();
    return this.projectIssues().filter((i) => {
      if (sf !== 'all' && i.status !== sf) return false;
      if (tf !== 'all' && i.type !== tf) return false;
      if (!q) return true;
      return (
        i.title.toLowerCase().includes(q)
        || i.number.includes(q)
        || `#${i.number}`.includes(q)
        || i.journey.toLowerCase().includes(q)
      );
    });
  });

  protected readonly hasMoreAggregate = computed(
    () => this.aggregateIssues().length < this.aggregateTotalMatched(),
  );

  protected readonly selectedBlocks = computed<MarkdownBlock[]>(() => {
    const issue = this.selectedIssue();
    return issue ? parseMarkdownBlocks(issue.content) : [];
  });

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
      // React to route param changes (aggregate <-> single project <-> another project).
      const _pid = this.projectId();
      void this.loadForRoute(_pid);
    });
  }

  protected reload(): void {
    void this.loadForRoute(this.projectId());
  }

  protected onProjectFilter(val: string): void {
    this.projectFilter.set(val);
    void this.fetchAggregate(0, false);
  }

  protected onStatusFilter(val: string): void {
    this.statusFilter.set(val);
    if (!this.projectId()) {
      void this.fetchAggregate(0, false);
    }
  }

  protected onTypeFilter(val: string): void {
    this.typeFilter.set(val);
    if (!this.projectId()) {
      void this.fetchAggregate(0, false);
    }
  }

  protected onSearch(val: string): void {
    this.searchQuery.set(val);
    if (!this.projectId()) {
      void this.fetchAggregate(0, false);
    }
  }

  protected async loadMoreAggregate(): Promise<void> {
    await this.fetchAggregate(this.aggregateIssues().length, true);
  }

  protected selectIssue(issue: ProjectIssue): void {
    this.activeDoc.set(null);
    this.docError.set('');
    this.selectedKind.set('issue');
    this.selectedIssue.set(issue);
  }

  protected selectOverview(): void {
    this.activeDoc.set(null);
    this.docError.set('');
    this.selectedKind.set('overview');
  }

  protected jumpToNumber(num: string): void {
    const target = this.projectIssues().find((i) => i.number === num);
    if (target) {
      this.selectIssue(target);
    }
  }

  protected async openDoc(projectId: string, href: string): Promise<void> {
    if (!projectId) return;
    this.docError.set('');
    try {
      const doc = await firstValueFrom(this.api.getProjectDoc(projectId, href));
      this.activeDoc.set(doc);
    } catch (err) {
      this.docError.set(problemMessage(err, 'Could not open linked document.'));
    }
  }

  private async loadForRoute(pid: string | undefined): Promise<void> {
    this.mode.set('loading');
    this.activeDoc.set(null);
    this.docError.set('');
    this.errorMessage.set('');

    if (!pid) {
      this.currentProject.set(null);
      this.projectHasViewer.set(true);
      await this.fetchAggregate(0, false);
      return;
    }

    try {
      const res = await firstValueFrom(this.api.getProjectIssues(pid));
      this.currentProject.set(res.project);
      this.projectHasViewer.set(res.hasViewer);
      this.overviewMarkdown.set(res.overviewMarkdown ?? null);
      this.summary.set(res.summary);
      this.projectIssues.set(res.issues);
      if (res.issues.length > 0) {
        this.selectedKind.set('issue');
        this.selectedIssue.set(res.issues[0]);
      } else if (res.overviewMarkdown) {
        this.selectedKind.set('overview');
        this.selectedIssue.set(null);
      } else {
        this.selectedIssue.set(null);
      }
      this.mode.set('ready');
    } catch (err) {
      this.errorMessage.set(problemMessage(err));
      this.mode.set('error');
    }
  }

  private async fetchAggregate(skip: number, append: boolean): Promise<void> {
    if (append) {
      this.loadingMore.set(true);
    }
    try {
      const res = await firstValueFrom(
        this.api.getAggregateIssues({
          project: this.projectFilter(),
          status: this.statusFilter(),
          type: this.typeFilter(),
          q: this.searchQuery(),
          skip,
          take: 50,
        }),
      );
      this.summary.set(res.summary);
      this.aggregateTotalMatched.set(res.totalMatched);
      const nextList = append ? [...this.aggregateIssues(), ...res.issues] : res.issues;
      this.aggregateIssues.set(nextList);
      if (!append) {
        this.selectedKind.set('issue');
        this.selectedIssue.set(nextList[0] ?? null);
      }
      this.mode.set('ready');
    } catch (err) {
      this.errorMessage.set(problemMessage(err));
      this.mode.set('error');
    } finally {
      this.loadingMore.set(false);
    }
  }
}
