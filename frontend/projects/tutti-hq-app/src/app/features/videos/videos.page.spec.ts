// Traces to: L2-028, L2-030, L2-037, L2-047
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiToastService } from '@tutti/ui';
import { routes } from '../../app.routes';
import { Video } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { VideosPage } from './videos.page';

const SEEDED_VIDEOS: Video[] = [
  {
    id: 'vid-1',
    title: 'Dead-Letter Queue Cutover Walkthrough',
    duration: '04:18',
    domain: 'Consulting',
    created: 'Today 08:05',
    status: '1080p · Captioned',
    summary: 'Narrated walkthrough.',
    chapters: [
      { id: 'ch-1', title: 'Retry storm baseline', timeLabel: '00:00', seconds: 0 },
      { id: 'ch-2', title: 'Jittered backoff diff', timeLabel: '01:42', seconds: 102 },
      { id: 'ch-3', title: 'Staging failover', timeLabel: '03:10', seconds: 190 },
    ],
  },
  {
    id: 'vid-2',
    title: 'Chen Family Golden-Hour Reel',
    duration: '01:12',
    domain: 'Photography',
    created: 'Yesterday',
    status: '4K · Graded',
    summary: 'Teaser cut.',
    chapters: [
      { id: 'ch-1', title: 'Opening', timeLabel: '00:00', seconds: 0 },
      { id: 'ch-2', title: 'Selects', timeLabel: '00:36', seconds: 36 },
    ],
  },
  {
    id: 'vid-3',
    title: 'Architecture Triage — Retry Cap Decision',
    duration: '02:44',
    domain: 'Consulting',
    created: 'Today 08:30',
    status: 'Clip',
    summary: 'Highlight clip.',
    chapters: [{ id: 'ch-1', title: 'Option A vs B', timeLabel: '00:00', seconds: 0 }],
  },
  {
    id: 'vid-4',
    title: 'Weekly HQ Digest — Dec 22–28',
    duration: '03:05',
    domain: 'Briefings',
    created: 'Dec 27',
    status: 'Narrated deck',
    summary: 'Weekly recap.',
    chapters: [{ id: 'ch-1', title: 'Highlights', timeLabel: '00:00', seconds: 0 }],
  },
];

describe('VideosPage v2 chapters playback (slice 045)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toast: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideosPage],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toast = TestBed.inject(TuttiToastService);
    store.videos.set(SEEDED_VIDEOS);
    store.status.set('ready');
    store.loadError.set('');
  });

  afterEach(() => http.verify());

  it('renders 4 canonical videos, filters by domain, and shows no-results reset', () => {
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[data-testid="video-grid"]')?.classList.contains('hq-video-grid-v2')).toBe(true);
    expect(el.querySelectorAll('[data-testid="video-card"]').length).toBe(4);

    const consultBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter')).find(
      (b) => b.textContent?.trim() === 'Consulting',
    )!;
    consultBtn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="video-card"]').length).toBe(2);

    store.videos.set(SEEDED_VIDEOS.filter((v) => v.domain !== 'Consulting'));
    fixture.detectChanges();
    expect(el.textContent).toContain('No videos in Consulting');
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === 'Show all videos')!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="video-card"]').length).toBe(2);
  });

  it('toggles inline playback with progress bar and seeks clickable chapters via API', async () => {
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const firstCard = el.querySelector('[data-testid="video-card"]')!;
    firstCard.querySelector<HTMLButtonElement>('.hq-video-play')!.click();
    const playReq = http.expectOne('/api/videos/vid-1/play');
    expect(playReq.request.method).toBe('POST');
    playReq.flush(null, { status: 204, statusText: 'No Content' });
    fixture.detectChanges();

    expect(firstCard.querySelector('[role="progressbar"]')).toBeTruthy();
    expect(firstCard.querySelector('.hq-video-play')?.getAttribute('aria-label')).toContain('Pause');

    // Expand chapters and seek to 01:42
    firstCard.querySelector<HTMLButtonElement>('[data-testid="toggle-chapters"]')!.click();
    fixture.detectChanges();
    const chapters = firstCard.querySelectorAll<HTMLButtonElement>('.hq-video-chapter');
    expect(chapters.length).toBe(3);

    chapters[1].click();
    const seekReq = http.expectOne('/api/videos/vid-1/chapters/ch-2/seek');
    expect(seekReq.request.method).toBe('POST');
    seekReq.flush({ ...SEEDED_VIDEOS[0], lastChapterId: 'ch-2' });
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();

    expect(firstCard.textContent).toContain('01:42');
    expect(toast.toasts().some((t) => t.title.includes('Jittered backoff diff'))).toBe(true);
  });

  it('renders loading, empty, and error states', () => {
    store.status.set('loading');
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[aria-busy="true"]')).toBeTruthy();

    store.status.set('error');
    store.loadError.set('Server unavailable');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Could not load videos');

    store.status.set('ready');
    store.videos.set([]);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No videos yet');
  });
});
