import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TuttiBreadcrumbComponent, TuttiStateFrameComponent } from '@tutti/ui';

/** Placeholder routed shell wired in #048; full Aggregate & Per-Project viewer lands in #049. */
@Component({
  selector: 'hq-issues-viewer-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiBreadcrumbComponent, TuttiStateFrameComponent],
  template: `
    <div class="hq-stage-sm stack stack--lg">
      <tutti-breadcrumb [crumbs]="[{ label: 'Life Stack', link: '/life-stack' }, { label: 'Projects', link: '/life-stack/projects' }]" />
      <h1 class="hq-screen-title">{{ projectId() ? projectId() : 'Issues' }}</h1>
      <tutti-state-frame state="loading" loadingLabel="Loading issues" [rows]="3" />
    </div>
  `,
})
export class IssuesViewerPage {
  readonly projectId = input<string | undefined>(undefined);
}
