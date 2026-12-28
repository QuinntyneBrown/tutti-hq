import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TuttiBadgeComponent, TuttiIconComponent, TuttiStateFrameComponent } from '@tutti/ui';
import { LIFE_AREA_ICONS, memberLink, memberTone } from '../../core/nav';
import { Task } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';

/** Seven-domain Life Stack overview with live open priority counts and quick-jump family chips (L2-018, L2-020). */
@Component({
  selector: 'hq-life-stack-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TuttiIconComponent, TuttiBadgeComponent, TuttiStateFrameComponent],
  template: `
    <div class="stack stack--lg">
      <h1>Life Stack</h1>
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
          <div class="hq-cards-3" data-testid="life-stack-grid">
            @for (area of store.lifeAreas(); track area.id) {
              @if (area.id === 'wife-and-kids') {
                <article class="hq-domain-card hq-domain-card--family" [attr.data-area]="area.id">
                  <div class="stack stack--sm">
                    <div class="cluster cluster--between">
                      <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(area.id)" /></span>
                      <tutti-badge>{{ area.category }}</tutti-badge>
                    </div>
                    <h2 class="hq-card__title">
                      <a class="hq-domain-card__link" [routerLink]="['/life-stack', area.id]" (keydown.space)="openArea($event, area.id)">{{ area.name }}</a>
                    </h2>
                    <p class="text-caption">{{ area.tagline }}</p>
                    <div class="hq-member-chips" aria-label="Family members">
                      @for (member of store.familyMembers(); track member.id) {
                        <a class="hq-member-chip" [routerLink]="memberLink(member.id)" [attr.data-member]="member.id"
                           [attr.aria-label]="member.age != null ? firstName(member.name) + ' ' + member.age : firstName(member.name)">
                          <span [class]="'hq-rail__member-dot hq-rail__member-dot--' + memberTone(member.id)" aria-hidden="true"></span>
                          <span>{{ firstName(member.name) }}@if (member.age != null) {&#160;<span class="hq-member-chip__age">{{ member.age }}</span>}</span>
                        </a>
                      }
                    </div>
                  </div>
                  <div class="hq-domain-foot">
                    <div class="cluster cluster--between text-caption"><span class="text-muted">{{ area.highlightLabel }}</span><strong>{{ area.highlightValue }}</strong></div>
                    <div class="cluster cluster--end text-caption text-muted"><span class="mono" data-testid="open-count">{{ openCount(area.tasks) }} open</span></div>
                  </div>
                </article>
              } @else {
                <a class="hq-domain-card" [routerLink]="['/life-stack', area.id]" [attr.data-area]="area.id" (keydown.space)="openArea($event, area.id)">
                  <div class="stack stack--sm">
                    <div class="cluster cluster--between">
                      <span class="hq-domain-icon" aria-hidden="true"><tutti-icon [name]="iconFor(area.id)" /></span>
                      <tutti-badge>{{ area.category }}</tutti-badge>
                    </div>
                    <h2 class="hq-card__title">{{ area.name }}</h2>
                    <p class="text-caption">{{ area.tagline }}</p>
                  </div>
                  <div class="hq-domain-foot">
                    <div class="cluster cluster--between text-caption"><span class="text-muted">{{ area.highlightLabel }}</span><strong>{{ area.highlightValue }}</strong></div>
                    <div class="cluster cluster--end text-caption text-muted"><span class="mono" data-testid="open-count">{{ openCount(area.tasks) }} open</span></div>
                  </div>
                </a>
              }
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

  protected firstName(full: string): string {
    return full.split(' ')[0];
  }

  protected openCount(tasks: Task[]): number {
    return tasks.filter((t) => !t.done).length;
  }
}
