import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Metric or compact weekly-rhythm hero card matching Magic Patterns v2 (L2-047, L2-048). */
@Component({
  selector: 'tutti-stat-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      [class]="variant() === 'compact' ? 'hq-hero-compact' : 'hq-dueq-hero'"
      [attr.aria-label]="ariaLabel() || value()"
    >
      <div class="hq-dueq-hero__top">
        <div class="min-w-0">
          <div [class]="variant() === 'compact' ? 'hq-hero-compact__title' : 'hq-dueq-balance'">{{ value() }}</div>
          @if (breakdown()) {
            <div class="hq-dueq-breakdown">{{ breakdown() }}</div>
          }
        </div>
        <div class="hq-dueq-actions">
          <ng-content select="[heroActions]" />
        </div>
      </div>
      <ng-content select="[heroDrawer]" />
    </section>
  `,
})
export class TuttiStatHeroComponent {
  readonly variant = input<'metric' | 'compact'>('metric');
  readonly value = input.required<string>();
  readonly breakdown = input('');
  readonly ariaLabel = input('');
}
