// Traces to: L2-017, L2-039, L2-040
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TuttiToastService } from '@tutti/ui';
import { ScheduledJob } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { ScheduledCardComponent } from './cards';

const SEED_JOBS: ScheduledJob[] = [
  { id: 'j1', title: 'Morning standup brief', agentName: 'Tutti Bot', cadence: 'Weekdays 08:30', paused: false, running: false },
  { id: 'j2', title: 'Dependency & security audit', agentName: 'Atlas', cadence: 'Every 6h', paused: false, running: false },
  { id: 'j3', title: 'NAS photo backup verify', agentName: 'Milo', cadence: 'Daily 22:00', paused: false, running: false },
];

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('ScheduledCardComponent — run, pause and resume (slice 013)', () => {
  let httpMock: HttpTestingController;
  let store: WorkspaceStore;
  let toast: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduledCardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toast = TestBed.inject(TuttiToastService);

    store.jobs.set(structuredClone(SEED_JOBS));
    toast.toasts().forEach((t) => toast.dismiss(t.id));
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders seeded recurring jobs with monospace cadence, Run button, and Pause icon button (L2-017 AC1)', () => {
    const fixture = TestBed.createComponent(ScheduledCardComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const rows = Array.from(el.querySelectorAll('.hq-sched-row'));
    expect(rows.length).toBe(3);
    expect(rows[0].textContent).toContain('Morning standup brief');
    expect(rows[0].textContent).toContain('Tutti Bot');
    expect(rows[0].querySelector('.mono')?.textContent?.trim()).toBe('Weekdays 08:30');
    expect(rows[0].querySelector('button[aria-label="Run Morning standup brief"]')).toBeTruthy();
    expect(rows[0].querySelector('button[aria-label="Pause"]')).toBeTruthy();
  });

  it('starts a simulated run on click, shows Forest Running badge, and displays Started toast (L2-017 AC1, L2-040)', async () => {
    const fixture = TestBed.createComponent(ScheduledCardComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const runBtn = el.querySelector('button[aria-label="Run Morning standup brief"]') as HTMLButtonElement;
    runBtn.click();
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/scheduled-jobs/j1/run');
    expect(req.request.method).toBe('POST');
    req.flush({ ...SEED_JOBS[0], running: true });
    await flushMicrotasks();
    fixture.detectChanges();

    const runningBadge = el.querySelector('.badge--success [role="status"]') as HTMLElement;
    expect(runningBadge).toBeTruthy();
    expect(runningBadge.textContent?.trim()).toBe('Running');
    expect(toast.toasts().some((t) => t.title === 'Started Morning standup brief')).toBe(true);
  });

  it('pauses and resumes a job with strikethrough styling, aria-label toggle, and clears running when paused (L2-017 AC1)', async () => {
    store.jobs.set([{ ...SEED_JOBS[0], running: true }, SEED_JOBS[1], SEED_JOBS[2]]);
    const fixture = TestBed.createComponent(ScheduledCardComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const pauseBtn = el.querySelectorAll('.hq-sched-row')[0].querySelector('button[aria-label="Pause"]') as HTMLButtonElement;
    pauseBtn.click();
    fixture.detectChanges();

    const pauseReq = httpMock.expectOne('/api/scheduled-jobs/j1/paused');
    expect(pauseReq.request.method).toBe('PUT');
    expect(pauseReq.request.body).toEqual({ paused: true });
    pauseReq.flush({ ...SEED_JOBS[0], paused: true, running: false });
    await flushMicrotasks();
    fixture.detectChanges();

    const row = el.querySelectorAll('.hq-sched-row')[0] as HTMLElement;
    expect(row.getAttribute('data-paused')).toBe('true');
    expect(row.querySelector('.hq-sched-row__title')?.classList.contains('hq-paused')).toBe(true);
    expect(row.querySelector('[role="status"]')).toBeNull();
    const resumeBtn = row.querySelector('button[aria-label="Resume"]') as HTMLButtonElement;
    expect(resumeBtn).toBeTruthy();
    expect(toast.toasts().some((t) => t.title === 'Paused Morning standup brief')).toBe(true);

    resumeBtn.click();
    fixture.detectChanges();

    const resumeReq = httpMock.expectOne('/api/scheduled-jobs/j1/paused');
    expect(resumeReq.request.method).toBe('PUT');
    expect(resumeReq.request.body).toEqual({ paused: false });
    resumeReq.flush({ ...SEED_JOBS[0], paused: false, running: false });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(row.getAttribute('data-paused')).toBe('false');
    expect(row.querySelector('.hq-sched-row__title')?.classList.contains('hq-paused')).toBe(false);
    expect(row.querySelector('button[aria-label="Pause"]')).toBeTruthy();
    expect(toast.toasts().some((t) => t.title === 'Resumed Morning standup brief')).toBe(true);
  });

  it('rolls back optimistic state and shows danger toast when run fails (L2-017 AC1)', async () => {
    const fixture = TestBed.createComponent(ScheduledCardComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    (el.querySelector('button[aria-label="Run Morning standup brief"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/scheduled-jobs/j1/run');
    req.flush({ detail: 'Simulated failure' }, { status: 500, statusText: 'Server Error' });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(store.jobs()[0].running).toBe(false);
    expect(el.querySelector('[role="status"]')).toBeNull();
    expect(toast.toasts().some((t) => t.tone === 'danger' && t.title === 'Could not start Morning standup brief')).toBe(true);
  });
});
