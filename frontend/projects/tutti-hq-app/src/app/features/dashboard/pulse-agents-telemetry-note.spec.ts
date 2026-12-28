// Traces to: L2-002, L2-013, L2-017
import { Component } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Agent, Card, LifeArea } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace-store';
import {
  AgentsCardComponent,
  LifePulseCardComponent,
  MetricsCardComponent,
  NoteCardComponent,
} from './cards';

@Component({ selector: 'hq-dummy-route', template: '' })
class DummyRoutePage {}

const SEED_AREAS: LifeArea[] = [
  {
    id: 'wife-and-kids',
    name: 'Wife and Kids',
    tagline: 'Family planning',
    category: 'Family',
    agentId: 'milo',
    highlightLabel: 'Next',
    highlightValue: 'Skating Sat 10:00',
    nextMilestone: 'March Break cabin',
    quickPrompts: [],
    tasks: [],
  },
  {
    id: 'consulting',
    name: 'Consulting',
    tagline: 'Software architecture',
    category: 'Work',
    agentId: 'atlas',
    highlightLabel: 'This week',
    highlightValue: '32.5 hrs',
    nextMilestone: 'PR #418',
    quickPrompts: [],
    tasks: [],
  },
];

const SEED_AGENTS: Agent[] = [
  { id: 'tutti-bot', name: 'Tutti Bot', specialty: 'Cross-domain triage', domain: 'Core', status: 'active', bio: 'Coordinator', activity: 'Ready', capabilities: [], initials: 'TB', tint: '#B84A39', custom: false },
  { id: 'atlas', name: 'Atlas', specialty: 'Software Architecture', domain: 'Consulting', status: 'active', bio: 'Architect', activity: 'Ready', capabilities: [], initials: 'AT', tint: '#3D5A6C', custom: false },
  { id: 'luma', name: 'Luma', specialty: 'Photography', domain: 'Photography', status: 'active', bio: 'Producer', activity: 'Ready', capabilities: [], initials: 'LM', tint: '#7A3E2D', custom: false },
  { id: 'penn', name: 'Penn', specialty: 'Finance & Tax', domain: 'Finance', status: 'active', bio: 'Analyst', activity: 'Ready', capabilities: [], initials: 'PN', tint: '#1E7A56', custom: false },
];

describe('Life Stack pulse, Agents, Telemetry and Note cards (slice 014)', () => {
  let store: WorkspaceStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LifePulseCardComponent,
        AgentsCardComponent,
        MetricsCardComponent,
        NoteCardComponent,
        DummyRoutePage,
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'life-stack/:areaId', component: DummyRoutePage },
          { path: 'chat', component: DummyRoutePage },
        ]),
      ],
    }).compileComponents();

    store = TestBed.inject(WorkspaceStore);
    router = TestBed.inject(Router);
    store.lifeAreas.set(structuredClone(SEED_AREAS));
    store.agents.set(structuredClone(SEED_AGENTS));
    store.telemetry.set([
      { label: 'Consulting', value: '32.5 hrs' },
      { label: 'Photography', value: '3 shoots' },
      { label: 'Savings rate', value: '34.2%' },
    ]);
  });

  // Traces to: L2-017 AC2
  it('opens Life Stack at Wife and Kids with no family member pre-selected when clicked', async () => {
    const fixture = TestBed.createComponent(LifePulseCardComponent);
    fixture.detectChanges();

    const tiles = Array.from(fixture.nativeElement.querySelectorAll('button.hq-pulse-tile')) as HTMLButtonElement[];
    const familyTile = tiles.find((btn) => btn.textContent?.includes('Wife and Kids'));
    expect(familyTile).toBeTruthy();

    familyTile!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(router.url).toBe('/life-stack/wife-and-kids');
  });

  // Traces to: L2-017 AC3
  it('opens Chat with the clicked specialist pre-selected from Agents card', async () => {
    const fixture = TestBed.createComponent(AgentsCardComponent);
    fixture.detectChanges();

    const atlasBtn = fixture.nativeElement.querySelector('button[aria-label="Chat with Atlas"]') as HTMLButtonElement;
    expect(atlasBtn).toBeTruthy();

    atlasBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(router.url).toBe('/chat');
    expect(store.selectedAgentId()).toBe('atlas');
  });

  // Traces to: L2-017 AC4, L2-002 AC3
  it('renders Telemetry metrics in monospace tabular numerals', () => {
    const fixture = TestBed.createComponent(MetricsCardComponent);
    fixture.detectChanges();

    const items = Array.from(fixture.nativeElement.querySelectorAll('.hq-metric')) as HTMLElement[];
    expect(items.length).toBe(3);

    const pairs = items.map((el) => ({
      label: el.querySelector('dt')?.textContent?.trim(),
      value: el.querySelector('dd')?.textContent?.trim(),
      hasMonoClass: el.querySelector('dd')?.classList.contains('mono') ?? false,
      tabularNums: getComputedStyle(el.querySelector('dd')!).fontVariantNumeric,
    }));

    expect(pairs).toEqual([
      { label: 'Consulting', value: '32.5 hrs', hasMonoClass: true, tabularNums: 'tabular-nums' },
      { label: 'Photography', value: '3 shoots', hasMonoClass: true, tabularNums: 'tabular-nums' },
      { label: 'Savings rate', value: '34.2%', hasMonoClass: true, tabularNums: 'tabular-nums' },
    ]);
  });

  // Traces to: L2-013 AC2
  it('renders read-only body in Live mode and emits input and commit in Edit mode for Note card', () => {
    const card: Card = { id: 'cp-note', kind: 'note', title: 'Studio focus', colSpan: 6, noteBody: 'Initial note' };
    const fixture = TestBed.createComponent(NoteCardComponent);
    fixture.componentRef.setInput('card', card);
    fixture.componentRef.setInput('editing', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('textarea')).toBeNull();
    expect(fixture.nativeElement.querySelector('.hq-note')?.textContent?.trim()).toBe('Initial note');

    const inputs: string[] = [];
    let commits = 0;
    fixture.componentInstance.bodyInput.subscribe((v) => inputs.push(v));
    fixture.componentInstance.bodyCommit.subscribe(() => commits++);

    fixture.componentRef.setInput('editing', true);
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea).toBeTruthy();
    expect(textarea.value).toBe('Initial note');

    textarea.value = 'Updated studio focus';
    textarea.dispatchEvent(new Event('input'));
    textarea.dispatchEvent(new Event('blur'));

    expect(inputs).toEqual(['Updated studio focus']);
    expect(commits).toBe(1);
  });
});
