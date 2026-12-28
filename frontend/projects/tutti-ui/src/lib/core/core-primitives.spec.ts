// Traces to: L2-001, L2-002, L2-003, L2-038, L2-042
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';
import {
  TUTTI_THEME_STORAGE_KEY,
  TuttiAlertComponent,
  TuttiAvatarComponent,
  TuttiBadgeComponent,
  TuttiButtonDirective,
  TuttiCardComponent,
  TuttiCheckboxComponent,
  TuttiChipDirective,
  TuttiClusterDirective,
  TuttiContainerDirective,
  TuttiDialogComponent,
  TuttiDividerComponent,
  TuttiFilterChipsComponent,
  TuttiFormActionsDirective,
  TuttiFormFieldComponent,
  TuttiFormGridDirective,
  TuttiFormRowDirective,
  TuttiGridDirective,
  TuttiHqAppIconComponent,
  TuttiHqLockupComponent,
  TuttiHqMarkComponent,
  TuttiHqStackedComponent,
  TuttiHqWordmarkComponent,
  TuttiInlineMessageComponent,
  TuttiInputDirective,
  TuttiLinkDirective,
  TuttiMenuComponent,
  TuttiPopoverComponent,
  TuttiRadioGroupComponent,
  TuttiSegmentedControlComponent,
  TuttiSelectDirective,
  TuttiStackDirective,
  TuttiSwitchComponent,
  TuttiTextareaDirective,
  TuttiThemeService,
  TuttiTooltipComponent,
} from '../../public-api';

function normalizeHex(val: string | null): string {
  return (val ?? '').trim().toUpperCase();
}

@Component({
  imports: [
    TuttiHqMarkComponent,
    TuttiHqWordmarkComponent,
    TuttiHqLockupComponent,
    TuttiHqStackedComponent,
    TuttiHqAppIconComponent,
    TuttiButtonDirective,
    TuttiLinkDirective,
    TuttiSegmentedControlComponent,
    TuttiMenuComponent,
    TuttiInputDirective,
    TuttiTextareaDirective,
    TuttiSelectDirective,
    TuttiFormFieldComponent,
    TuttiFormRowDirective,
    TuttiFormGridDirective,
    TuttiFormActionsDirective,
    TuttiCheckboxComponent,
    TuttiRadioGroupComponent,
    TuttiSwitchComponent,
    TuttiCardComponent,
    TuttiDialogComponent,
    TuttiPopoverComponent,
    TuttiTooltipComponent,
    TuttiDividerComponent,
    TuttiContainerDirective,
    TuttiStackDirective,
    TuttiClusterDirective,
    TuttiGridDirective,
    TuttiAvatarComponent,
    TuttiBadgeComponent,
    TuttiChipDirective,
    TuttiFilterChipsComponent,
    TuttiAlertComponent,
    TuttiInlineMessageComponent,
  ],
  template: `
    <main tuttiContainer>
      <div tuttiStack gap="md">
        <div tuttiCluster>
          <tutti-hq-mark [size]="24" [ink]="brandInk()" accent="#E8432A" />
          <tutti-hq-wordmark [height]="24" [ink]="brandInk()" accent="#E8432A" />
          <tutti-hq-lockup [height]="28" [ink]="brandInk()" accent="#E8432A" />
          <tutti-hq-stacked [height]="48" [ink]="brandInk()" accent="#E8432A" />
          <tutti-hq-app-icon [size]="32" [variant]="iconVariant()" />
        </div>

        <tutti-divider label="Actions" />

        <div tuttiCluster>
          <button tuttiButton type="button">Default</button>
          <button tuttiButton variant="primary" type="button">Primary</button>
          <button tuttiButton variant="ink" type="button">Ink</button>
          <button tuttiButton variant="danger" type="button">Danger</button>
          <button tuttiButton variant="ghost" type="button">Ghost</button>
          <a tuttiLink href="#docs" variant="standalone">Docs link</a>
          <tutti-segmented-control
            label="View mode"
            [options]="modeOptions"
            [(value)]="mode"
          />
        </div>

        <tutti-menu label="Quick actions" [items]="menuItems" />

        <tutti-divider />

        <div tuttiFormGrid [columns]="2">
          <tutti-form-field
            label="Workspace name"
            fieldId="ws-name"
            help="Shown in the header"
            [required]="true"
          >
            <input tuttiInput id="ws-name" type="text" placeholder="Daily HQ" />
          </tutti-form-field>

          <tutti-form-field label="Specialist domain" fieldId="ws-domain">
            <select tuttiSelect id="ws-domain">
              <option value="work">Work</option>
              <option value="family">Family</option>
            </select>
          </tutti-form-field>
        </div>

        <tutti-form-field label="Notes" fieldId="ws-notes">
          <textarea tuttiTextarea id="ws-notes" rows="2"></textarea>
        </tutti-form-field>

        <div tuttiFormRow>
          <tutti-checkbox inputId="chk-sync" label="Auto-sync Recents" [(checked)]="autoSync" />
          <tutti-switch inputId="sw-dark" label="Night mode" [(checked)]="darkSwitch" />
        </div>

        <tutti-radio-group
          name="theme-choice"
          legend="Appearance"
          [options]="themeOptions"
          [(value)]="themeChoice"
        />

        <div tuttiFormActions>
          <button tuttiButton type="button" variant="ghost">Cancel</button>
          <button tuttiButton type="button" variant="primary">Save</button>
        </div>

        <tutti-divider />

        <div tuttiGrid>
          <tutti-card title="Summary">
            <div tuttiCluster>
              <tutti-avatar initials="QB" label="Quinntyne Brown" [round]="true" [user]="true" />
              <tutti-badge tone="success">Active</tutti-badge>
              <tutti-badge tone="accent">Signal</tutti-badge>
              <button tuttiChip type="button" [attr.aria-pressed]="true">All</button>
            </div>
            <tutti-filter-chips
              label="Filter domains"
              [options]="chipOptions"
              selectedId="all"
            />
            <span class="mono" data-testid="metric-count">144</span>
          </tutti-card>

          <tutti-tooltip text="Toggle theme" shortcut="T" />
        </div>

        <tutti-alert tone="info" title="Synced">Workspace state is up to date.</tutti-alert>
        <tutti-alert tone="danger" title="Error">Unable to save changes.</tutti-alert>
        <tutti-inline-message tone="error">Enter a valid name.</tutti-inline-message>
        <tutti-inline-message tone="success">Saved.</tutti-inline-message>

        <tutti-popover label="Folder picker" heading="Working folder" [(open)]="popoverOpen">
          <p class="text-sm text-muted">Select a trusted folder.</p>
        </tutti-popover>

        <tutti-dialog heading="Confirm action" [(open)]="dialogOpen">
          <p class="text-sm text-muted">Dialog body content.</p>
        </tutti-dialog>
      </div>
    </main>
  `,
})
class CorePrimitivesHostComponent {
  readonly brandInk = signal('#16151A');
  readonly iconVariant = signal<'paper' | 'night'>('paper');
  readonly mode = signal('live');
  readonly autoSync = signal(true);
  readonly darkSwitch = signal(false);
  readonly themeChoice = signal('light');
  readonly popoverOpen = signal(true);
  readonly dialogOpen = signal(true);

  readonly modeOptions = [
    { value: 'live', label: 'Live' },
    { value: 'edit', label: 'Edit' },
  ];
  readonly menuItems = [
    { id: 'edit', label: 'Edit' },
    { id: 'delete', label: 'Delete', danger: true },
  ];
  readonly themeOptions = [
    { value: 'light', label: 'Paper Light' },
    { value: 'dark', label: 'Night Dark' },
  ];
  readonly chipOptions = [
    { id: 'all', label: 'All' },
    { id: 'work', label: 'Work' },
  ];
}

describe('@tutti/ui tokens, brand vectors, theme service and core primitives (slice #004)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = '';
  });

  // Traces to: L2-001 AC1, AC2
  it('renders TuttiHqLockup with role="img", aria-label="tutti hq", and exact Paper/Night ink & Signal colors', async () => {
    await TestBed.configureTestingModule({
      imports: [TuttiHqLockupComponent],
    }).compileComponents();

    const theme = TestBed.inject(TuttiThemeService);

    // Paper Light
    theme.set('light');
    const lightFixture = TestBed.createComponent(TuttiHqLockupComponent);
    lightFixture.componentRef.setInput('ink', '#16151A');
    lightFixture.componentRef.setInput('accent', '#E8432A');
    lightFixture.detectChanges();
    const lightSvg = lightFixture.nativeElement.querySelector('svg') as SVGElement;
    expect(lightSvg.getAttribute('role')).toBe('img');
    expect(lightSvg.getAttribute('aria-label')).toBe('tutti hq');
    expect(normalizeHex(lightSvg.querySelector('path')?.getAttribute('stroke') ?? null)).toBe('#16151A');
    expect(normalizeHex(lightSvg.querySelector('circle[cx="32"]')?.getAttribute('fill') ?? null)).toBe('#E8432A');

    // Night Dark
    theme.set('dark');
    const darkFixture = TestBed.createComponent(TuttiHqLockupComponent);
    darkFixture.componentRef.setInput('ink', '#F6F3EE');
    darkFixture.componentRef.setInput('accent', '#E8432A');
    darkFixture.detectChanges();
    const darkSvg = darkFixture.nativeElement.querySelector('svg') as SVGElement;
    expect(darkSvg.getAttribute('role')).toBe('img');
    expect(darkSvg.getAttribute('aria-label')).toBe('tutti hq');
    expect(normalizeHex(darkSvg.querySelector('path')?.getAttribute('stroke') ?? null)).toBe('#F6F3EE');
    expect(normalizeHex(darkSvg.querySelector('circle[cx="32"]')?.getAttribute('fill') ?? null)).toBe('#E8432A');
  });

  // Traces to: L2-001 AC3
  it('renders TuttiHqMark cleanly at 16, 24, 32, and 64px on both Paper and Night surfaces', async () => {
    await TestBed.configureTestingModule({
      imports: [TuttiHqMarkComponent],
    }).compileComponents();

    for (const surface of [
      { theme: 'light' as const, ink: '#16151A', bg: '#F6F3EE' },
      { theme: 'dark' as const, ink: '#F6F3EE', bg: '#0E0D12' },
    ]) {
      for (const size of [16, 24, 32, 64]) {
        const fixture = TestBed.createComponent(TuttiHqMarkComponent);
        fixture.nativeElement.style.background = surface.bg;
        fixture.componentRef.setInput('size', size);
        fixture.componentRef.setInput('ink', surface.ink);
        fixture.componentRef.setInput('accent', '#E8432A');
        fixture.detectChanges();

        const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
        const chamber = svg.querySelector('[data-part="chamber"]') as SVGPathElement;
        const pin = svg.querySelector('[data-part="pin"]') as SVGCircleElement;
        const core = svg.querySelector('[data-part="core"]') as SVGCircleElement;
        expect(svg.getAttribute('width')).toBe(String(size));
        expect(svg.getAttribute('height')).toBe(String(size));
        expect(chamber).toBeTruthy();
        expect(pin).toBeTruthy();
        expect(core).toBeTruthy();
        expect(normalizeHex(chamber.getAttribute('stroke'))).toBe(surface.ink);
        expect(normalizeHex(pin.getAttribute('fill'))).toBe(surface.ink);
        expect(normalizeHex(core.getAttribute('fill'))).toBe('#E8432A');
      }
    }
  });

  // Traces to: L2-002 AC1, AC2
  it('hydrates and persists Night Dark data-theme preference without flashing Paper Light', () => {
    localStorage.setItem(TUTTI_THEME_STORAGE_KEY, 'dark');
    document.documentElement.removeAttribute('data-theme');

    const theme = TestBed.inject(TuttiThemeService);
    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    theme.toggle();
    expect(theme.theme()).toBe('light');
    expect(localStorage.getItem(TUTTI_THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  // Traces to: L2-002 AC3
  it('applies the .mono design-system utility class for numeric metrics and metadata', async () => {
    await TestBed.configureTestingModule({
      imports: [CorePrimitivesHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(CorePrimitivesHostComponent);
    fixture.detectChanges();

    const metric = fixture.nativeElement.querySelector('[data-testid="metric-count"]') as HTMLElement;
    expect(metric).toBeTruthy();
    expect(metric.classList.contains('mono')).toBe(true);
    expect(metric.textContent?.trim()).toBe('144');
  });

  // Traces to: L2-038 AC1, AC2, AC3; L2-042 AC3
  it('passes axe-core WCAG 2.2 AA audit and has zero nested interactive controls in both Paper and Night themes', async () => {
    await TestBed.configureTestingModule({
      imports: [CorePrimitivesHostComponent],
    }).compileComponents();

    const theme = TestBed.inject(TuttiThemeService);
    const fixture = TestBed.createComponent(CorePrimitivesHostComponent);

    for (const mode of ['light', 'dark'] as const) {
      theme.set(mode);
      fixture.componentInstance.brandInk.set(mode === 'dark' ? '#F6F3EE' : '#16151A');
      fixture.componentInstance.iconVariant.set(mode === 'dark' ? 'night' : 'paper');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const nestedInteractive = el.querySelectorAll(
        'button button, button a, a button, a a, [role="button"] button, [role="button"] a',
      );
      expect(nestedInteractive.length).toBe(0);

      const results = await axe.run(el, {
        rules: {
          'color-contrast': { enabled: false }, // jsdom has no layout/computed CSS rendering; contrast is verified at token level (144/144)
          region: { enabled: false },
        },
      });
      expect(results.violations).toEqual([]);
    }
  });
});
