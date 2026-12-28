// Traces to: L2-028, L2-030, L2-037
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
    title: 'Tutti HQ — Agent Queue Cutover Walkthrough',
    duration: '04:18',
    domain: 'Software Consulting',
    created: 'Today · 08:05',
    status: 'Captioned 1080p',
    summary: 'Narrated slide & terminal walkthrough generated for Northstar engineering stakeholders.',
  },
  {
    id: 'vid-2',
    title: 'Chen Family Session — Behind-the-Scenes Reel',
    duration: '01:12',
    domain: 'Photography',
    created: 'Yesterday',
    status: 'Ready to post',
    summary: 'Vertical 9:16 teaser cut with color-graded stills and ambient golden-hour transitions.',
  },
  {
    id: 'vid-3',
    title: 'Morning Architecture Triage — Highlight Clip',
    duration: '02:44',
    domain: 'Meetings',
    created: 'Today · 08:30',
    status: 'Clipped',
    summary: 'Key 2-minute segment where Vera and Atlas walk through dead-letter latency benchmarks.',
  },
  {
    id: 'vid-4',
    title: 'Weekly Digest Briefing — Dec 22–28',
    duration: '03:05',
    domain: 'All of HQ',
    created: 'Dec 27',
    status: 'Narrated deck',
    summary: 'Automated Sunday evening recap covering consulting milestones, workouts, and savings rate.',
  },
];

describe('VideosPage gallery and playback (slice 024)', () => {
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

  afterEach(() => {
    http.verify();
  });

  // Traces to: L2-028, L2-030
  it('renders all 4 seeded videos with 16:9 frame, status badge, monospace duration, metadata and responsive 2-col grid (L2-028 AC1)', () => {
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const grid = el.querySelector('[data-testid="video-grid"]');
    expect(grid).not.toBeNull();
    expect(grid?.classList.contains('hq-cards-2')).toBe(true);

    const cards = Array.from(el.querySelectorAll('[data-testid="video-card"]'));
    expect(cards.length).toBe(4);

    for (let i = 0; i < SEEDED_VIDEOS.length; i++) {
      const video = SEEDED_VIDEOS[i];
      const card = cards[i];

      expect(card.querySelector('.hq-video-thumb')).not.toBeNull();
      expect(card.querySelector('.hq-video-status')?.textContent?.trim()).toBe(video.status);
      expect(card.querySelector('.hq-video-dur')?.textContent?.trim()).toBe(video.duration);

      const playBtn = card.querySelector<HTMLButtonElement>('.hq-video-play');
      expect(playBtn).not.toBeNull();
      expect(playBtn?.getAttribute('aria-label')).toBe(`Play ${video.title}`);

      expect(card.querySelector('h2')?.textContent?.trim()).toBe(video.title);
      expect(card.textContent).toContain(video.summary);
      expect(card.querySelector('tutti-badge')?.textContent?.trim()).toBe(video.domain);
      expect(card.querySelector('.mono')?.textContent?.trim()).toBe(video.created);
    }
  });

  // Traces to: L2-028
  it('initiates playback, displays confirmation toast and posts to /api/videos/{id}/play (L2-028 AC2)', async () => {
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const playBtn = el.querySelector<HTMLButtonElement>(
      'button[aria-label="Play Tutti HQ — Agent Queue Cutover Walkthrough"]',
    );
    expect(playBtn).not.toBeNull();
    playBtn!.click();

    const toasts = toast.toasts();
    expect(toasts.length).toBeGreaterThan(0);
    expect(toasts[toasts.length - 1].title).toBe(
      'Playing "Tutti HQ — Agent Queue Cutover Walkthrough" (04:18)',
    );

    const req = http.expectOne('/api/videos/vid-1/play');
    expect(req.request.method).toBe('POST');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();
  });

  // Traces to: L2-028, L2-037
  it('renders uncluttered empty state with zero video cards when zero videos exist (L2-028 AC3)', () => {
    store.videos.set([]);
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="video-grid"]')).toBeNull();
    expect(el.querySelectorAll('[data-testid="video-card"]').length).toBe(0);
    expect(el.querySelector('tutti-state-frame')).not.toBeNull();
    expect(el.textContent).toContain('No videos yet');
  });

  // Traces to: L2-037
  it('renders loading and error states with functional retry trigger (L2-037)', () => {
    store.status.set('loading');
    const fixture = TestBed.createComponent(VideosPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('tutti-state-frame')).not.toBeNull();
    expect(el.querySelector('[aria-busy="true"]')).not.toBeNull();

    store.status.set('error');
    store.loadError.set('Server unavailable');
    fixture.detectChanges();

    expect(el.textContent).toContain('Could not load videos');
    expect(el.textContent).toContain('Server unavailable');

    const retryBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Try again'),
    );
    expect(retryBtn).toBeDefined();
    retryBtn!.click();

    const req = http.expectOne('/api/workspace');
    expect(req.request.method).toBe('GET');
    req.flush({ error: 'still down' }, { status: 500, statusText: 'Server Error' });
  });
});
