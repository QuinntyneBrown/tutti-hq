// Traces to: L2-015, L2-016, L2-039, L2-040
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TuttiToastService } from '@tutti/ui';
import { Component } from '@angular/core';
import { ApprovalsCardComponent, MeetingsCardComponent, QuickChatCardComponent } from './cards';
import { MORNING_BRIEFING, WorkspaceStore } from '../../core/workspace-store';
import { Approval, Conversation, Meeting } from '../../core/models';

@Component({ selector: 'hq-dummy-chat', template: '' })
class DummyChatPage {}

const SEED_MEETINGS: Meeting[] = [
  {
    id: 'm1',
    title: 'Morning architecture triage',
    time: '12:40',
    participants: ['Atlas', 'Vera'],
    leadAgentId: 'atlas',
    live: true,
    joinPrompt: 'Joining Morning architecture triage — summarize the retry cap decision.',
  },
  {
    id: 'm2',
    title: 'Release readiness check',
    time: '14:00',
    participants: ['Tutti Bot', 'Milo'],
    leadAgentId: 'tutti-bot',
    live: false,
  },
];

const SEED_APPROVALS: Approval[] = [
  {
    id: 'ap-1',
    agentName: 'Atlas',
    meta: 'PR #418',
    title: 'Merge PR #418 into main',
    detail: 'Retry backoff for dead-letter queue · 42/42 checks green.',
  },
  {
    id: 'ap-2',
    agentName: 'Penn',
    meta: 'Dec 31',
    title: 'Transfer $4,620 to Q4 tax reserve',
    detail: '28% set-aside from Dec consulting and photography invoices.',
  },
];

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('Operational dashboard cards (slice 012)', () => {
  let httpMock: HttpTestingController;
  let store: WorkspaceStore;
  let toast: TuttiToastService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuickChatCardComponent, MeetingsCardComponent, ApprovalsCardComponent, DummyChatPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'chat', component: DummyChatPage }]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toast = TestBed.inject(TuttiToastService);
    router = TestBed.inject(Router);

    store.meetings.set(structuredClone(SEED_MEETINGS));
    store.approvals.set(structuredClone(SEED_APPROVALS));
    store.conversations.set([]);
    store.conversationTotal.set(0);
    toast.toasts().forEach((t) => toast.dismiss(t.id));
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('submits custom Ask Tutti Bot prompt, clears input, opens Chat with Tutti Bot, and prepends to Recents (L2-015 AC1, L2-040 AC1)', async () => {
    const fixture = TestBed.createComponent(QuickChatCardComponent);
    fixture.componentRef.setInput('cardId', 'c-quick');
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    input.value = "Review today's consulting milestones";
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit'));
    await flushMicrotasks();
    fixture.detectChanges();

    expect(input.value).toBe('');
    expect(router.url).toBe('/chat');
    expect(store.selectedAgentId()).toBe('tutti-bot');

    const req = httpMock.expectOne('/api/conversations');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      agentId: 'tutti-bot',
      text: "Review today's consulting milestones",
      folder: null,
      fileIds: [],
      lifeArea: null,
    });

    const created: Conversation = {
      id: 'conv-101',
      title: "Review today's consulting milestones",
      agentId: 'tutti-bot',
      time: 'Just now',
      updatedAt: new Date().toISOString(),
      messages: [
        { id: 'u1', sender: 'user', text: "Review today's consulting milestones", time: 'Just now', files: [] },
        { id: 'a1', sender: 'agent', agentId: 'tutti-bot', text: 'Tutti Bot · Chief Coordinator: deterministic reply.', time: 'Just now', files: [] },
      ],
    };
    req.flush(created);
    await flushMicrotasks();

    expect(store.conversations()[0].id).toBe('conv-101');
    expect(store.conversations()[0].messages[1].text).toContain('Tutti Bot');
    expect(store.activeConversationId()).toBe('conv-101');
  });

  it('submits default morning briefing when Ask Tutti Bot input is empty (L2-015 AC2)', async () => {
    const fixture = TestBed.createComponent(QuickChatCardComponent);
    fixture.componentRef.setInput('cardId', 'c-quick');
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await flushMicrotasks();

    expect(router.url).toBe('/chat');
    expect(store.selectedAgentId()).toBe('tutti-bot');

    const req = httpMock.expectOne('/api/conversations');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.text).toBe(MORNING_BRIEFING);
    req.flush({
      id: 'conv-102',
      title: MORNING_BRIEFING.slice(0, 44),
      agentId: 'tutti-bot',
      time: 'Just now',
      updatedAt: new Date().toISOString(),
      messages: [],
    });
    await flushMicrotasks();
  });

  it('joins active meeting in Chat with Atlas and submits contextualized prompt (L2-016 AC1)', async () => {
    const fixture = TestBed.createComponent(MeetingsCardComponent);
    fixture.detectChanges();

    const liveRow = fixture.nativeElement.querySelector('.hq-meeting--live') as HTMLElement;
    expect(liveRow).toBeTruthy();
    expect(liveRow.querySelector('.dot')).toBeTruthy();

    const joinBtn = liveRow.querySelector('button') as HTMLButtonElement;
    joinBtn.click();
    await flushMicrotasks();

    expect(router.url).toBe('/chat');
    expect(store.selectedAgentId()).toBe('atlas');

    const req = httpMock.expectOne('/api/conversations');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.agentId).toBe('atlas');
    expect(req.request.body.text).toBe('Joining Morning architecture triage — summarize the retry cap decision.');
    req.flush({
      id: 'conv-103',
      title: 'Joining Morning architecture triage',
      agentId: 'atlas',
      time: 'Just now',
      updatedAt: new Date().toISOString(),
      messages: [],
    });
    await flushMicrotasks();
  });

  it('records agenda brief for upcoming meeting and shows confirmation toast (L2-016 AC2)', async () => {
    const fixture = TestBed.createComponent(MeetingsCardComponent);
    fixture.detectChanges();

    const briefBtn = fixture.nativeElement.querySelector('button[aria-label="Brief Release readiness check"]') as HTMLButtonElement;
    briefBtn.click();

    const req = httpMock.expectOne('/api/meetings/m2/brief');
    expect(req.request.method).toBe('POST');
    req.flush({ ...SEED_MEETINGS[1], briefedAt: '2026-12-28T17:35:00Z' });
    await flushMicrotasks();

    expect(store.meetings().find((m) => m.id === 'm2')?.briefedAt).toBe('2026-12-28T17:35:00Z');
    expect(toast.toasts().some((t) => t.title === 'Prepared agenda brief')).toBe(true);
  });

  it('approves and holds seeded approvals, shows toasts, and renders All clear empty state (L2-016 AC3, L2-039 AC1)', async () => {
    const fixture = TestBed.createComponent(ApprovalsCardComponent);
    fixture.detectChanges();

    const approveBtn = fixture.nativeElement.querySelector('button[aria-label="Approve Merge PR #418 into main"]') as HTMLButtonElement;
    approveBtn.click();
    const approveReq = httpMock.expectOne('/api/approvals/ap-1/decision');
    expect(approveReq.request.method).toBe('POST');
    expect(approveReq.request.body).toEqual({ decision: 'approve' });
    approveReq.flush(null, { status: 204, statusText: 'No Content' });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(toast.toasts().some((t) => t.title === 'Approved: Merge PR #418 into main')).toBe(true);

    const holdBtn = fixture.nativeElement.querySelector('button[aria-label="Hold Transfer $4,620 to Q4 tax reserve"]') as HTMLButtonElement;
    holdBtn.click();
    const holdReq = httpMock.expectOne('/api/approvals/ap-2/decision');
    expect(holdReq.request.method).toBe('POST');
    expect(holdReq.request.body).toEqual({ decision: 'hold' });
    holdReq.flush(null, { status: 204, statusText: 'No Content' });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(toast.toasts().some((t) => t.title === 'Held: Transfer $4,620 to Q4 tax reserve')).toBe(true);

    const empty = fixture.nativeElement.querySelector('[data-testid="all-clear"]') as HTMLElement;
    expect(empty).toBeTruthy();
    expect(empty.textContent).toContain('All clear');
    expect(empty.querySelector('tutti-icon')).toBeTruthy();
  });

  it('rolls back approval and emits danger toast on API failure (L2-037)', async () => {
    const fixture = TestBed.createComponent(ApprovalsCardComponent);
    fixture.detectChanges();

    const approveBtn = fixture.nativeElement.querySelector('button[aria-label="Approve Merge PR #418 into main"]') as HTMLButtonElement;
    approveBtn.click();
    const req = httpMock.expectOne('/api/approvals/ap-1/decision');
    req.flush({ title: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    await flushMicrotasks();
    fixture.detectChanges();

    expect(store.approvals().length).toBe(2);
    expect(toast.toasts().some((t) => t.tone === 'danger' && t.title === 'Could not record decision')).toBe(true);
  });
});
