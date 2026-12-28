import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TuttiBadgeComponent, TuttiIconComponent, TuttiStateFrameComponent, TuttiToastService } from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import { Video } from '../../core/models';
import { WorkspaceApi } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

/** Videos gallery with 16:9 preview frames, status and duration badges, and playback initiation (L2-028). */
@Component({
  selector: 'hq-videos-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiBadgeComponent, TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="stack stack--lg">
      <h1>Videos</h1>
      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading videos" [rows]="4" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load videos" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          @if (store.videos().length === 0) {
            <tutti-state-frame state="empty" icon="video" heading="No videos yet" text="Narrated walkthroughs, studio reels, and digest briefings will appear here." />
          } @else {
            <div class="hq-cards-2" data-testid="video-grid">
              @for (v of store.videos(); track v.id) {
                <article class="hq-video-card" data-testid="video-card">
                  <div class="hq-video-thumb">
                    <span class="hq-video-status">{{ v.status }}</span>
                    <button class="hq-video-play" type="button" [attr.aria-label]="'Play ' + v.title" (click)="play(v)">
                      <tutti-icon name="play" />
                    </button>
                    <span class="hq-video-dur">{{ v.duration }}</span>
                  </div>
                  <div class="hq-video-body stack stack--xs">
                    <h2 class="hq-card__title">{{ v.title }}</h2>
                    <p class="text-caption text-muted">{{ v.summary }}</p>
                    <div class="cluster cluster--between text-caption text-muted">
                      <tutti-badge>{{ v.domain }}</tutti-badge>
                      <span class="mono">{{ v.created }}</span>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        }
      }
    </div>
  `,
  styles: `.hq-video-body { padding: var(--space-4); }`,
})
export class VideosPage {
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);
  private readonly toast = inject(TuttiToastService);

  protected async play(video: Video): Promise<void> {
    this.toast.show(`Playing "${video.title}" (${video.duration})`);
    try {
      await firstValueFrom(this.api.playVideo(video.id));
    } catch {
      /* non-fatal audit ping */
    }
  }
}
