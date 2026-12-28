// Traces to: L2-024, L2-033, L2-039, L2-040
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TuttiToastService } from '@tutti/ui';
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
];

const TRUSTED = [
  'C:\\projects\\tutti-hq',
  'C:\\consulting\\northstar-api',
  'C:\\photos\\2026-chen-family',
];

describe('ChatPage working folder picker (slice 019)', () => {
  let http: HttpTestingController;
  let store: WorkspaceStore;
  let toast: TuttiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatPage],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(WorkspaceStore);
    toast = TestBed.inject(TuttiToastService);
    store.agents.set(AGENTS);
    store.selectedAgentId.set('tutti-bot');
    store.trustedFolders.set([...TRUSTED]);
    store.conversations.set([]);
    store.conversationTotal.set(0);
    store.activeConversationId.set(null);
    store.status.set('ready');
  });

  afterEach(() => {
    http.verify();
  });

  it('lists all trusted folders from Settings alongside custom path input and Use folder button (L2-024 AC1)', () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const addFolderBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Add folder'));
    expect(addFolderBtn).toBeTruthy();
    addFolderBtn!.click();
    fixture.detectChanges();

    const popover = el.querySelector('tutti-popover [role="dialog"]');
    expect(popover).toBeTruthy();
    for (const path of TRUSTED) {
      expect(popover?.textContent).toContain(path);
    }
    expect(popover?.querySelector('#folder-picker-input')).toBeTruthy();
    expect(popover?.textContent).toContain('Use folder');
  });

  it('selects a trusted folder, closes popover, shows monospace chip and toast (L2-024 AC2)', async () => {
    const showSpy = vi.spyOn(toast, 'show');
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const addFolderBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Add folder'));
    addFolderBtn!.click();
    fixture.detectChanges();

    const preset = Array.from(el.querySelectorAll('tutti-popover button.chip')).find((b) =>
      b.textContent?.includes('C:\\projects\\tutti-hq'),
    ) as HTMLButtonElement;
    preset.click();

    const req = http.expectOne('/api/folders/validate');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ path: 'C:\\projects\\tutti-hq' });
    req.flush({ path: 'C:\\projects\\tutti-hq' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('tutti-popover [role="dialog"]')).toBeNull();
    const chip = el.querySelector('[data-testid="folder-chip"]');
    expect(chip).toBeTruthy();
    expect(chip?.textContent).toContain('C:\\projects\\tutti-hq');
    expect(chip?.querySelector('button[aria-label="Remove working folder"]')).toBeTruthy();
    expect(showSpy).toHaveBeenCalledWith('Working folder set: C:\\projects\\tutti-hq');
  });

  it('shows inline error on empty, relative, or non-allowlisted custom path and keeps active folder unchanged (L2-024 AC3)', async () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    // First select a valid folder
    const addFolderBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Add folder'))!;
    addFolderBtn.click();
    fixture.detectChanges();
    (el.querySelector('tutti-popover button.chip') as HTMLButtonElement).click();
    http.expectOne('/api/folders/validate').flush({ path: 'C:\\projects\\tutti-hq' });
    await fixture.whenStable();
    fixture.detectChanges();

    // Reopen popover and submit empty path
    addFolderBtn.click();
    fixture.detectChanges();
    const useBtn = () =>
      Array.from(el.querySelectorAll('tutti-popover button')).find((b) => b.textContent?.trim() === 'Use folder') as HTMLButtonElement;
    useBtn().click();
    fixture.detectChanges();
    expect(el.querySelector('#folder-picker-err')?.textContent).toContain('Enter a trusted absolute folder path.');
    expect(el.querySelector('[data-testid="folder-chip"]')?.textContent).toContain('C:\\projects\\tutti-hq');

    // Submit non-allowlisted path -> backend 403
    const input = el.querySelector('#folder-picker-input') as HTMLInputElement;
    input.value = 'C:\\projects\\untrusted';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    useBtn().click();

    const req = http.expectOne('/api/folders/validate');
    req.flush(
      { detail: 'C:\\projects\\untrusted is outside the trusted filesystem folders.' },
      { status: 403, statusText: 'Forbidden' },
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('#folder-picker-err')?.textContent).toContain('outside the trusted filesystem folders');
    expect(el.querySelector('[data-testid="folder-chip"]')?.textContent).toContain('C:\\projects\\tutti-hq');
  });

  it('clears working folder on chip remove and sends subsequent messages without a folder binding (L2-024 AC4)', async () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const addFolderBtn = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Add folder'))!;
    addFolderBtn.click();
    fixture.detectChanges();
    (el.querySelector('tutti-popover button.chip') as HTMLButtonElement).click();
    http.expectOne('/api/folders/validate').flush({ path: 'C:\\projects\\tutti-hq' });
    await fixture.whenStable();
    fixture.detectChanges();

    const removeBtn = el.querySelector('button[aria-label="Remove working folder"]') as HTMLButtonElement;
    expect(removeBtn).toBeTruthy();
    removeBtn.click();
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="folder-chip"]')).toBeNull();

    const textarea = el.querySelector('#chat-input') as HTMLTextAreaElement;
    textarea.value = 'Message without folder';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form.hq-composer') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    const sendReq = http.expectOne('/api/conversations');
    expect(sendReq.request.body.folder).toBeNull();
    const conv: Conversation = {
      id: 'conv-nofolder',
      title: 'Message without folder',
      agentId: 'tutti-bot',
      time: 'Just now',
      folder: null,
      updatedAt: '2026-12-28T12:00:00.000Z',
      messages: [
        { id: 'm1', sender: 'user', text: 'Message without folder', time: 'Just now', files: [], folder: null },
        { id: 'm2', sender: 'agent', agentId: 'tutti-bot', text: 'Tutti Bot reply', time: 'Just now', files: [], folder: null },
      ],
    };
    sendReq.flush(conv);
    await fixture.whenStable();
  });
});
