import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TuttiIconComponent } from '../icon/icon';

export interface TuttiVideoChapter {
  id: string;
  title: string;
  timeLabel: string;
  seconds: number;
}

/**
 * 16:9 dark media card with format pill, Signal play/pause button, 4px progress bar,
 * and expandable clickable chapter timeline (L2-028, L2-047).
 */
@Component({
  selector: 'tutti-video-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent],
  template: `
    <article class="hq-video-card-v2" data-testid="video-card">
      <div class="hq-video-stage">
        <div class="hq-video-stage__top">
          <span class="hq-video-pill">{{ format() }}</span>
          <span class="hq-video-created">{{ created() }}</span>
        </div>
        <button
          class="hq-video-play"
          type="button"
          [attr.aria-label]="(playing() ? 'Pause ' : 'Play ') + title()"
          (click)="togglePlay.emit()"
        >
          <tutti-icon [name]="playing() ? 'pause' : 'play'" size="sm" />
        </button>
        <div>
          @if (playing()) {
            <div class="hq-video-progress" role="progressbar" [attr.aria-valuenow]="progress()" aria-valuemin="0" aria-valuemax="100">
              <div class="hq-video-progress__bar" [style.width.%]="progress()"></div>
            </div>
            <div class="hq-video-stage__foot">
              <span class="mono">{{ elapsed() }}</span>
              <span class="mono">{{ duration() }}</span>
            </div>
          } @else {
            <div class="hq-video-stage__foot">
              <span>{{ domain() }}</span>
              <span class="mono">{{ duration() }}</span>
            </div>
          }
        </div>
      </div>

      <div class="hq-screen-bar hq-video-card-v2__foot">
        <h2 class="hq-dueq-row__title truncate">{{ title() }}</h2>
        @if (chapters().length > 0) {
          <button
            class="btn btn--ghost btn--sm mono hq-video-ch-btn"
            type="button"
            data-testid="toggle-chapters"
            [attr.aria-expanded]="chaptersExpanded()"
            (click)="chaptersExpanded.set(!chaptersExpanded())"
          >
            {{ chapters().length }} chapters
          </button>
        }
      </div>

      @if (chaptersExpanded() && chapters().length > 0) {
        <div class="hq-video-chapters">
          @for (ch of chapters(); track ch.id) {
            <button
              class="hq-video-chapter"
              type="button"
              [attr.aria-current]="activeChapterId() === ch.id ? 'true' : null"
              (click)="chapterSeek.emit(ch)"
            >
              <span>{{ ch.title }}</span>
              <span class="mono text-muted">{{ ch.timeLabel }}</span>
            </button>
          }
        </div>
      }
    </article>
  `,
  styles: `
    .hq-video-created { opacity: 0.75; }
    .hq-video-card-v2__foot { padding: 0.75rem 1rem; }
    .hq-video-ch-btn { flex: none; padding-inline: var(--space-2); }
    .hq-video-chapter[aria-current='true'] { color: var(--color-fg-accent); font-weight: var(--font-weight-medium); }
  `,
})
export class TuttiVideoCardComponent {
  readonly title = input.required<string>();
  readonly format = input.required<string>();
  readonly created = input.required<string>();
  readonly domain = input.required<string>();
  readonly duration = input.required<string>();
  readonly elapsed = input('00:00');
  readonly playing = input(false);
  readonly progress = input(0);
  readonly chapters = input<TuttiVideoChapter[]>([]);
  readonly activeChapterId = input<string | null>(null);
  readonly defaultExpanded = input(false);

  readonly togglePlay = output<void>();
  readonly chapterSeek = output<TuttiVideoChapter>();

  protected readonly chaptersExpanded = signal(false);
}
