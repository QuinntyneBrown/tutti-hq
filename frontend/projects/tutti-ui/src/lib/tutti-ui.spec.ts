// Traces to: L2-001, L2-002, L2-007, L2-014, L2-038, L2-042
import { TestBed } from '@angular/core/testing';
import {
  TuttiHqAppIconComponent,
  TuttiHqLockupComponent,
  TuttiHqMarkComponent,
  TuttiHqStackedComponent,
  TuttiHqWordmarkComponent,
  TuttiOggioMarkComponent,
  TuttiPriorityListComponent,
  TuttiThemeService,
  TuttiToastService,
  clampColSpan,
  tuttiInitials,
} from '../public-api';

describe('@tutti/ui library', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TuttiHqMarkComponent,
        TuttiHqWordmarkComponent,
        TuttiHqLockupComponent,
        TuttiHqStackedComponent,
        TuttiHqAppIconComponent,
        TuttiOggioMarkComponent,
        TuttiPriorityListComponent,
      ],
    }).compileComponents();
  });

  it('renders TuttiHqMark with chamber, pin, and core at 16/24/32/64px (L2-001 AC3)', () => {
    for (const size of [16, 24, 32, 64]) {
      const fixture = TestBed.createComponent(TuttiHqMarkComponent);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
      expect(svg.getAttribute('width')).toBe(String(size));
      expect(svg.querySelector('[data-part="chamber"]')).toBeTruthy();
      expect(svg.querySelector('[data-part="pin"]')).toBeTruthy();
      expect(svg.querySelector('[data-part="core"]')).toBeTruthy();
    }
  });

  it('renders TuttiHqLockup with role="img" and label "tutti hq" (L2-001 AC1)', () => {
    const fixture = TestBed.createComponent(TuttiHqLockupComponent);
    fixture.detectChanges();
    const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('tutti hq');
  });

  it('derives operator initials and clamps colSpan to [3, 12] (L2-004, L2-014)', () => {
    expect(tuttiInitials('Quinntyne Brown')).toBe('QB');
    expect(clampColSpan(1)).toBe(3);
    expect(clampColSpan(15)).toBe(12);
    expect(clampColSpan(7)).toBe(7);
  });

  it('toggles Paper/Night data-theme attribute (L2-002)', () => {
    const theme = TestBed.inject(TuttiThemeService);
    theme.set('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    theme.toggle();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    theme.set('light');
  });

  it('manages routine confirmation and danger toasts (L2-007)', () => {
    const toasts = TestBed.inject(TuttiToastService);
    toasts.show('First');
    toasts.show('Second');
    expect(toasts.toasts().filter((t) => t.tone !== 'danger').length).toBe(1);
    expect(toasts.toasts()[0].title).toBe('Second');
    toasts.danger('Error occurred');
    expect(toasts.toasts().some((t) => t.tone === 'danger')).toBe(true);
    toasts.toasts().forEach((t) => toasts.dismiss(t.id));
  });

  it('renders TuttiOggioMark with ring and dot tones (L2-045)', () => {
    const fixture = TestBed.createComponent(TuttiOggioMarkComponent);
    fixture.componentRef.setInput('tone', 'favourite');
    fixture.detectChanges();
    const circles = fixture.nativeElement.querySelectorAll('circle');
    expect(circles.length).toBe(2);
    expect(circles[0].getAttribute('stroke')).toBe('var(--color-success-icon)');
  });

  // Traces to: L2-019, L2-037
  it('renders an empty state in TuttiPriorityListComponent when items is empty (L2-037)', () => {
    const fixture = TestBed.createComponent(TuttiPriorityListComponent);
    fixture.componentRef.setInput('items', []);
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('[data-testid="priority-empty"]');
    expect(empty?.textContent?.trim()).toContain('No priorities yet');
  });
});
