import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import {
  TuttiStateFrameComponent,
  TuttiToastService,
  TuttiVideoCardComponent,
  TuttiVideoChapter,
} from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import { Video } from '../../core/models';
import { WorkspaceApi } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

const DOMAIN_TABS = ['All', 'Consulting', 'Photography', 'Briefings'] as const;

function parseDurationSeconds(mmss: string): number {
  const parts = mmss.split(':').map((p) => Number(p));
  if (parts.length !== 2 || parts.some((n) => !Number.isFinite(n))) return 180;
  return Math.max(1, parts[0] * 60 + parts[1]);
}

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Videos gallery v2 with domain filter tabs, inline playback progress bar, and clickable chapters (L2-028, L2-030, L2-038, L2-047). */
@Component({
  selector: 'hq-videos-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiStateFrameComponent, TuttiVideoCardComponent],
  template: `
    <div class="hq-stage-md stack stack--lg">
      <div class="hq-screen-bar">
        <h1 class="hq-screen-title">Videos</h1>
        <div class="hq-dueq-filters" role="group" aria-label="Filter videos">
          @for (tab of tabs; track tab) {
            <button
              class="hq-dueq-filter"
              type="button"
              [attr.aria-pressed]="selectedDomain() === tab"
              (click)="selectedDomain.set(tab)"
            >
              {{ tab }}
            </button>
          }
        </div>
      </div>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading videos" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load videos" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          @if (filtered().length === 0) {
            <tutti-state-frame
              [state]="selectedDomain() === 'All' ? 'empty' : 'no-results'"
              icon="video"
              [heading]="selectedDomain() === 'All' ? 'No videos yet' : 'No videos in ' + selectedDomain()"
              [text]="selectedDomain() === 'All' ? 'Narrated walkthroughs, studio reels, and digest briefings will appear here.' : 'Switch back to All to browse every recording.'"
              [actionLabel]="selectedDomain() === 'All' ? '' : 'Show all videos'"
              (action)="selectedDomain.set('All')"
            />
          } @else {
            <div class="hq-video-grid-v2" data-testid="video-grid">
              @for (v of filtered(); track v.id) {
                <tutti-video-card
                  [title]="v.title"
                  [format]="v.status"
                  [created]="v.created"
                  [domain]="v.domain"
                  [duration]="v.duration"
                  [playing]="playingId() === v.id"
                  [elapsed]="elapsedLabel(v.id)"
                  [progress]="progressPercent(v)"
                  [chapters]="v.chapters ?? []"
                  [activeChapterId]="activeChapterFor(v)"
                  (togglePlay)="togglePlay(v)"
                  (chapterSeek)="seekChapter(v, $event)"
                />
              }
            </div>
          }
        }
      }
    </div>
  `,
})
export class VideosPage implements OnDestroy {
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);
  private readonly toast = inject(TuttiToastService);

  protected readonly tabs = DOMAIN_TABS;
  protected readonly selectedDomain = signal<string>('All');
  protected readonly playingId = signal<string | null>(null);
  protected readonly elapsedSecondsMap = signal<Record<string, number>>({});
  private timer: ReturnType<typeof setInterval> | null = null;

  protected readonly filtered = computed(() => {
    const dom = this.selectedDomain();
    const list = this.store.videos();
    if (dom === 'All') return list;
    return list.filter((v) => v.domain.toLowerCase() === dom.toLowerCase());
  });

  ngOnDestroy(): void {
    this.stopTimer();
  }

  protected elapsedLabel(videoId: string): string {
    return formatSeconds(this.elapsedSecondsMap()[videoId] ?? 0);
  }

  protected progressPercent(video: Video): number {
    const total = parseDurationSeconds(video.duration);
    const cur = this.elapsedSecondsMap()[video.id] ?? 0;
    return Math.min(100, Math.round((cur / total) * 100));
  }

  protected activeChapterFor(video: Video): string | null {
    return video.lastChapterId ?? null;
  }

  protected async togglePlay(video: Video): Promise<void> {
    if (this.playingId() === video.id) {
      this.playingId.set(null);
      this.stopTimer();
      return;
    }

    this.playingId.set(video.id);
    this.startTimer(video);
    this.toast.show(`Playing "${video.title}" (${video.duration})`);
    try {
      await firstValueFrom(this.api.playVideo(video.id));
    } catch {
      /* non-fatal audit ping */
    }
  }

  protected async seekChapter(video: Video, chapter: TuttiVideoChapter): Promise<void> {
    this.playingId.set(video.id);
    this.elapsedSecondsMap.update((m) => ({ ...m, [video.id]: chapter.seconds }));
    this.startTimer(video);
    await this.store.seekVideoChapter(video.id, chapter.id);
    this.toast.show(`Jumped to "${chapter.title}" (${chapter.timeLabel})`);
  }

  private startTimer(video: Video): void {
    this.stopTimer();
    const total = parseDurationSeconds(video.duration);
    this.timer = setInterval(() => {
      const id = this.playingId();
      if (!id) {
        this.stopTimer();
        return;
      }
      this.elapsedSecondsMap.update((m) => {
        const next = (m[id] ?? 0) + 1;
        return { ...m, [id]: next >= total ? 0 : next };
      });
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
