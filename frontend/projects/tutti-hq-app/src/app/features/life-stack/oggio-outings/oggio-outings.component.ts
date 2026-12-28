import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TuttiIconComponent, TuttiOggioMarkComponent } from '@tutti/ui';
import { OggioForecastDay, OggioOuting } from '../../../core/models';

export type OutingTab = 'today' | 'ahead' | 'browse';

/**
 * Vanessa Brown Family outings (Oggio) section with Today, 7 days, and Search tabs
 * (Magic Patterns shared/OggioOutingsSection.tsx, L2-045).
 */
@Component({
  selector: 'hq-oggio-outings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, TuttiIconComponent, TuttiOggioMarkComponent],
  templateUrl: './oggio-outings.component.html',
  styleUrl: './oggio-outings.component.css',
})
export class OggioOutingsComponent {
  readonly todayOutings = input.required<OggioOuting[]>();
  readonly weekForecast = input.required<OggioForecastDay[]>();
  readonly browseOutings = input.required<OggioOuting[]>();
  readonly savedOutingIds = input.required<string[]>();

  readonly toggleSave = output<OggioOuting>();

  protected readonly TABS: { id: OutingTab; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'ahead', label: '7 days' },
    { id: 'browse', label: 'Search' },
  ];

  protected readonly activeTab = signal<OutingTab>('today');
  protected readonly expandedOutingId = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly onlyFree = signal(false);

  protected readonly filteredOutings = computed(() => {
    const q = this.query().trim().toLowerCase();
    const freeOnly = this.onlyFree();
    return this.browseOutings().filter((item) => {
      if (freeOnly && !item.isFree) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.venue.toLowerCase().includes(q) ||
        item.whyItFits.toLowerCase().includes(q)
      );
    });
  });

  protected selectTab(tab: OutingTab): void {
    this.activeTab.set(tab);
  }

  protected onTabKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const idx = this.TABS.findIndex((t) => t.id === this.activeTab());
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = this.TABS[(idx + delta + this.TABS.length) % this.TABS.length];
    if (!next) return;
    event.preventDefault();
    this.activeTab.set(next.id);
    const btn = (event.currentTarget as HTMLElement).querySelector<HTMLButtonElement>(
      `[data-testid="oggio-tab-${next.id}"]`,
    );
    setTimeout(() => btn?.focus());
  }

  protected toggleExpand(id: string): void {
    this.expandedOutingId.update((curr) => (curr === id ? null : id));
  }

  protected isSaved(id: string): boolean {
    return this.savedOutingIds().includes(id);
  }

  protected scoreTone(score: string): 'favourite' | 'good' | 'new' {
    if (score === 'New') return 'new';
    const num = Number(score);
    return Number.isFinite(num) && num >= 85 ? 'favourite' : 'good';
  }
}
