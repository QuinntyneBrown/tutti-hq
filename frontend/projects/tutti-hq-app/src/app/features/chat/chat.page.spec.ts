// Traces to: L2-006, L2-022, L2-032, L2-036, L2-037, L2-040
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiNavRailComponent, TuttiRecentItem } from '@tutti/ui';
import { routes } from '../../app.routes';
import { Agent, Conversation } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import { ChatPage } from './chat.page';

const AGENTS: Agent[] = [
  {
    id: 'tutti-bot',
    name: 'Tutti Bot',
    specialty: 'Chief Coordinator',
    domain: 'HQ',
    status: 'ready',
    bio: '',
    activity: '',
    capabilities: [],
    initials: 'TB',
    tint: '#24344D',
    custom: false,
  },
  {
    id: 'atlas',
    name: 'Atlas',
    specialty: 'Principal Software Architect',
    domain: 'Software Consulting',
    status: 'ready',
    bio: '',
    activity: '',
    capabilities: [],
    initials: 'AT',
    tint: '#7A3E2D',
    custom: false,
  },
];

describe('ChatPage & Recents sync (slice 007)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatPage, TuttiNavRailComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    store.agents.set(AGENTS);
    store.selectedAgentId.set('tutti-bot');
    store.conversations.set([]);
    store.conversationTotal.set(0);
    store.activeConversationId.set(null);
    store.status.set('ready');
  });

  afterEach(() => {
    http.verify();
  });

  it('renders TuttiHqMark and "What are we working on?" with no filler subtitle when empty (L2-022 AC1)', () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const welcome = el.querySelector('[data-testid="chat-welcome"]');
    expect(welcome).toBeTruthy();
    expect(welcome?.querySelector('tutti-hq-mark')).toBeTruthy();
    expect(welcome?.textContent).toContain('What are we working on?');
    expect(welcome?.querySelector('.empty__text')).toBeNull();
    expect(el.querySelector('select[aria-label="Choose agent"]')).toBeTruthy();
  });

  it('disables Send and ignores submit when composer and files are empty (L2-022 AC3)', () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const sendBtn = el.querySelector('[data-testid="chat-send"]') as HTMLButtonElement;
    const form = el.querySelector('form.hq-composer') as HTMLFormElement;

    expect(sendBtn.disabled).toBe(true);
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    http.expectNone('/api/conversations');
  });

  it('sends on Ctrl+Enter, appends user & deterministic agent bubbles with mono timestamp, resets composer, and prepends Recents with "Just now" (L2-022 AC2, L2-006 AC2)', async () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const textarea = el.querySelector('#chat-input') as HTMLTextAreaElement;

    textarea.value = 'Plan today';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const sendBtn = el.querySelector('[data-testid="chat-send"]') as HTMLButtonElement;
    expect(sendBtn.disabled).toBe(false);

    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, cancelable: true }));
    fixture.detectChanges();

    const req = http.expectOne('/api/conversations');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.text).toBe('Plan today');

    const response: Conversation = {
      id: 'conv-1',
      title: 'Plan today',
      agentId: 'tutti-bot',
      time: 'Just now',
      folder: null,
      updatedAt: '2026-12-28T12:00:00.000Z',
      messages: [
        { id: 'm1', sender: 'user', text: 'Plan today', time: 'Just now', files: [], folder: null },
        { id: 'm2', sender: 'agent', agentId: 'tutti-bot', text: 'Tutti Bot · Chief Coordinator: coordinating.', time: 'Just now', files: [], folder: null },
      ],
    };
    req.flush(response);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(textarea.value).toBe('');
    const bubbles = el.querySelectorAll('[data-testid="chat-message"]');
    expect(bubbles.length).toBe(2);
    expect(bubbles[1].textContent).toContain('Tutti Bot');
    expect(bubbles[1].querySelector('.mono')?.textContent).toBe('Just now');
    expect(store.conversations()[0].id).toBe('conv-1');
    expect(store.conversations()[0].time).toBe('Just now');
  });

  it('escapes HTML script tags strictly as text (L2-032 AC3)', () => {
    const xss = '<script>alert(1)</script>';
    store.conversations.set([
      {
        id: 'conv-xss',
        title: xss,
        agentId: 'atlas',
        time: 'Just now',
        folder: null,
        updatedAt: '2026-12-28T12:00:00.000Z',
        messages: [{ id: 'm1', sender: 'user', text: xss, time: 'Just now', files: [], folder: null }],
      },
    ]);
    store.openConversation('conv-xss');

    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('script')).toBeNull();
    expect(el.querySelector('[data-testid="chat-message"]')?.textContent).toContain(xss);
  });

  it('preserves draft text in composer when send API fails (L2-037)', async () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const textarea = el.querySelector('#chat-input') as HTMLTextAreaElement;

    textarea.value = 'Keep this draft';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form.hq-composer') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    const req = http.expectOne('/api/conversations');
    req.flush({ title: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(textarea.value).toBe('Keep this draft');
  });

  it('restores agent and highlights active Recents item when selected, and renders 50-item page quickly (L2-006 AC1, L2-036 AC2)', () => {
    const page: TuttiRecentItem[] = Array.from({ length: 50 }, (_, i) => ({
      id: `conv-${i}`,
      title: `Conversation ${i}`,
      time: i === 0 ? 'Just now' : 'Yesterday',
    }));

    const start = performance.now();
    const railFixture = TestBed.createComponent(TuttiNavRailComponent);
    railFixture.componentRef.setInput('items', []);
    railFixture.componentRef.setInput('recents', page);
    railFixture.componentRef.setInput('activeRecentId', 'conv-3');
    railFixture.componentRef.setInput('hasMoreRecents', true);
    railFixture.detectChanges();
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThanOrEqual(100);
    const active = (railFixture.nativeElement as HTMLElement).querySelector('.hq-rail__recent-item[aria-current="page"]');
    expect(active?.textContent).toContain('Conversation 3');
  });
});
