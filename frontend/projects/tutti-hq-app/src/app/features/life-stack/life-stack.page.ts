import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TuttiIconComponent, TuttiStateFrameComponent } from '@tutti/ui';
import { LIFE_AREA_ICONS, memberLink, memberTone } from '../../core/nav';
import { WorkspaceStore } from '../../core/workspace-store';

/** Metric-first eight-domain Life Stack overview with sibling overlay links and quick-jump chips (L2-018, L2-020, L2-038, L2-050). */
@Component({
  selector: 'hq-life-stack-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="hq-stage-md stack stack--lg">
      <h1 class="hq-screen-title">Life Stack</h1>
      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading Life Stack" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load Life Stack" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          @if (store.lifeAreas().length === 0) {
            <tutti-state-frame state="empty" icon="layers" heading="No domains configured"
                               text="Add a Life Stack area to start tracking priorities."
                               actionLabel="Reload domains" (action)="store.load()" />
          } @else {
            <div class="hq-domain-grid-v2" data-testid="life-stack-grid">
              @for (area of store.lifeAreas(); track area.id) {
                <article class="hq-domain-card-v2" [attr.data-area]="area.id">
                  <a class="hq-domain-card-v2__overlay"
                     [routerLink]="['/life-stack', area.id]"
                     [attr.aria-label]="'Open ' + area.name"
                     (keydown.space)="openArea($event, area.id)"></a>
                  <div class="hq-domain-card-v2__body">
                    <div class="hq-screen-bar">
                      <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(area.id)" size="sm" /></span>
                      <span class="text-muted" aria-hidden="true"><tutti-icon name="chevron-right" size="sm" /></span>
                    </div>
                    <h2 class="hq-domain-card-v2__name">{{ area.name }}</h2>
                    <div class="hq-domain-card-v2__metric" data-testid="domain-metric">{{ kpi(area.id).metric }}</div>
                    @if (kpi(area.id).note) {
                      <div class="hq-domain-card-v2__note">{{ kpi(area.id).note }}</div>
                    }
                  </div>
                  @if (area.id === 'wife-and-kids') {
                    <div class="hq-domain-card-v2__chips" aria-label="Family members">
                      @for (member of store.familyMembers(); track member.id) {
                        <a class="hq-member-chip" [routerLink]="memberLink(member.id)" [attr.data-member]="member.id"
                           [attr.aria-label]="member.age != null ? firstName(member.name) + ' ' + member.age : firstName(member.name)">
                          <span [class]="'hq-rail__member-dot hq-rail__member-dot--' + memberTone(member.id)" aria-hidden="true"></span>
                          <span>{{ firstName(member.name) }}@if (member.age != null) {&#160;<span class="hq-member-chip__age">{{ member.age }}</span>}</span>
                        </a>
                      }
                    </div>
                  }
                  @if (area.id === 'projects') {
                    <div class="hq-domain-card-v2__chips" aria-label="Projects shortcuts">
                      <a class="hq-member-chip" routerLink="/life-stack/projects/issues" data-testid="projects-issues-chip">
                        <tutti-icon name="list-checks" size="sm" />
                        <span>Issues</span>
                      </a>
                    </div>
                  }
                </article>
              }
            </div>
          }
        }
      }
    </div>
  `,
})
export class LifeStackPage {
  private readonly router = inject(Router);
  protected readonly store = inject(WorkspaceStore);
  protected readonly memberLink = memberLink;
  protected readonly memberTone = memberTone;

  protected openArea(event: Event, id: string): void {
    event.preventDefault();
    void this.router.navigate(['/life-stack', id]);
  }

  protected iconFor(id: string) {
    return LIFE_AREA_ICONS[id] ?? 'layers';
  }

  protected kpi(id: string) {
    return this.store.domainKpi(id);
  }

  protected firstName(full: string): string {
    return full.split(' ')[0];
  }
}
