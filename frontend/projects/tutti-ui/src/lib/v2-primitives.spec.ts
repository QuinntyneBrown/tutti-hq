// Traces to: L2-007, L2-047, L2-049
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import {
  TuttiChatComposerComponent,
  TuttiConfirmDialogComponent,
  TuttiDialogComponent,
  TuttiDisclosureListComponent,
  TuttiStateFrameComponent,
  TuttiStatHeroComponent,
  TuttiToastHostComponent,
  TuttiToastService,
  TuttiVideoCardComponent,
} from '../public-api';

describe('@tutti/ui v2 primitives, dialogs, and Undo toasts (L2-007, L2-047, L2-049)', () => {
  it('renders TuttiStatHeroComponent in metric and compact variants with projected actions', async () => {
    @Component({
      imports: [TuttiStatHeroComponent],
      template: `
        <tutti-stat-hero value="$3,850.00" breakdown="$1,575.00 balance due · 4 shoots">
          <button heroActions type="button">+ Book shoot</button>
          <div heroDrawer data-testid="hero-drawer">Drawer content</div>
        </tutti-stat-hero>
        <tutti-stat-hero variant="compact" value="Tue Swim · Thu Volleyball" breakdown="Grade 5 · Shoe Y4" />
      `,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.hq-dueq-hero .hq-dueq-balance')?.textContent?.trim()).toBe('$3,850.00');
    expect(el.querySelector('.hq-dueq-hero .hq-dueq-breakdown')?.textContent).toContain('$1,575.00 balance due');
    expect(el.querySelector('.hq-dueq-hero button')?.textContent?.trim()).toBe('+ Book shoot');
    expect(el.querySelector('[data-testid="hero-drawer"]')?.textContent?.trim()).toBe('Drawer content');
    expect(el.querySelector('.hq-hero-compact .hq-hero-compact__title')?.textContent?.trim()).toBe('Tue Swim · Thu Volleyball');
  });

  it('renders TuttiDisclosureListComponent filter pills, range label, and emits filter/page changes', async () => {
    @Component({
      imports: [TuttiDisclosureListComponent],
      template: `
        <tutti-disclosure-list
          ariaLabel="Shoots"
          filterLabel="Filter shoots"
          [filters]="[{ id: 'all', label: 'All' }, { id: 'booked', label: 'Booked' }]"
          [selectedFilter]="filter()"
          [totalItems]="6"
          [page]="page()"
          [pageSize]="5"
          (filterChange)="filter.set($event)"
          (pageChange)="page.set($event)"
        >
          <div class="hq-dueq-item">Row 1</div>
        </tutti-disclosure-list>
      `,
    })
    class Host {
      filter = signal('all');
      page = signal(1);
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const pills = Array.from(el.querySelectorAll<HTMLButtonElement>('.hq-dueq-filter'));
    expect(pills.map((p) => p.textContent?.trim())).toEqual(['All', 'Booked']);
    expect(pills[0].getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.hq-dueq-pager')?.textContent).toContain('1–5 of 6');

    pills[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.filter()).toBe('booked');

    const page2 = el.querySelector<HTMLButtonElement>('button[aria-label="Page 2"]');
    page2?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.page()).toBe(2);
    expect(el.querySelector('.hq-dueq-pager')?.textContent).toContain('6–6 of 6');
  });

  it('renders TuttiVideoCardComponent with play/pause toggle, progress bar, and clickable chapters', async () => {
    const togglePlay = vi.fn();
    const chapterSeek = vi.fn();
    @Component({
      imports: [TuttiVideoCardComponent],
      template: `
        <tutti-video-card
          title="Dead-Letter Queue Cutover Walkthrough"
          format="1080p · Captioned"
          created="Today 08:05"
          domain="Consulting"
          duration="04:18"
          elapsed="01:42"
          [playing]="playing()"
          [progress]="40"
          [chapters]="chapters"
          (togglePlay)="onPlay()"
          (chapterSeek)="onSeek($event)"
        />
      `,
    })
    class Host {
      playing = signal(false);
      chapters = [
        { id: 'ch-1', title: 'Retry storm baseline', timeLabel: '00:00', seconds: 0 },
        { id: 'ch-2', title: 'Jittered backoff diff', timeLabel: '01:42', seconds: 102 },
      ];
      onPlay = togglePlay;
      onSeek = chapterSeek;
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.hq-video-pill')?.textContent?.trim()).toBe('1080p · Captioned');
    expect(el.querySelector('.hq-video-progress')).toBeNull();

    const playBtn = el.querySelector<HTMLButtonElement>('.hq-video-play');
    expect(playBtn?.getAttribute('aria-label')).toBe('Play Dead-Letter Queue Cutover Walkthrough');
    playBtn?.click();
    expect(togglePlay).toHaveBeenCalledTimes(1);

    fixture.componentInstance.playing.set(true);
    fixture.detectChanges();
    expect(el.querySelector('.hq-video-play')?.getAttribute('aria-label')).toBe('Pause Dead-Letter Queue Cutover Walkthrough');
    expect(el.querySelector('.hq-video-progress__bar')?.getAttribute('style')).toContain('40%');
    expect(el.querySelector('.hq-video-stage__foot')?.textContent).toContain('01:42');

    // Expand chapters and seek
    el.querySelector<HTMLButtonElement>('[data-testid="toggle-chapters"]')?.click();
    fixture.detectChanges();
    const chButtons = el.querySelectorAll<HTMLButtonElement>('.hq-video-chapter');
    expect(chButtons.length).toBe(2);
    chButtons[1].click();
    expect(chapterSeek).toHaveBeenCalledWith(expect.objectContaining({ id: 'ch-2', timeLabel: '01:42' }));
  });

  it('renders TuttiChatComposerComponent, disables Send when empty, and submits on Ctrl+Enter', async () => {
    const submitted = vi.fn();
    @Component({
      imports: [TuttiChatComposerComponent],
      template: `
        <tutti-chat-composer
          placeholder="Message Atlas…"
          inputLabel="Message Atlas"
          [value]="draft()"
          [canSend]="draft().trim().length > 0"
          (valueChange)="draft.set($event)"
          (submitted)="onSubmit()"
        />
      `,
    })
    class Host {
      draft = signal('');
      onSubmit = submitted;
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const sendBtn = el.querySelector<HTMLButtonElement>('[data-testid="chat-send"]');
    expect(sendBtn?.disabled).toBe(true);

    fixture.componentInstance.draft.set('Check PR #418');
    fixture.detectChanges();
    expect(sendBtn?.disabled).toBe(false);

    const textarea = el.querySelector<HTMLTextAreaElement>('textarea')!;
    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it('supports Undo action in TuttiToastService without stealing focus', async () => {
    const fixture = TestBed.createComponent(TuttiToastHostComponent);
    const service = TestBed.inject(TuttiToastService);
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();

    const undo = vi.fn();
    service.show('Cleared 2 bought items', 'success', undefined, { label: 'Undo', handler: undo });
    fixture.detectChanges();

    expect(document.activeElement).toBe(opener);
    const undoBtn = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.hq-toast-sample__action');
    expect(undoBtn?.textContent?.trim()).toBe('Undo');
    undoBtn?.click();
    fixture.detectChanges();

    expect(undo).toHaveBeenCalledTimes(1);
    expect(service.toasts().length).toBe(0);
    opener.remove();
  });

  it('traps focus inside TuttiDialogComponent and restores opener focus on Escape', async () => {
    @Component({
      imports: [TuttiDialogComponent],
      template: `
        <button id="opener" type="button" (click)="dlg.show()">Open</button>
        <tutti-dialog #dlg heading="New specialist agent">
          <input id="first-field" type="text" />
          <div dialogFooter class="dialog__footer">
            <button id="cancel-btn" type="button" (click)="dlg.close()">Cancel</button>
            <button id="save-btn" type="button">Save</button>
          </div>
        </tutti-dialog>
      `,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const opener = el.querySelector<HTMLButtonElement>('#opener')!;
    opener.focus();
    opener.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 10));

    const dialog = el.querySelector<HTMLElement>('.dialog')!;
    expect(dialog).toBeTruthy();
    const saveBtn = el.querySelector<HTMLButtonElement>('#save-btn')!;
    saveBtn.focus();
    saveBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(opener);

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(el.querySelector('.dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('traps focus inside TuttiConfirmDialogComponent and emits confirmed only on confirm click', async () => {
    const confirmed = vi.fn();
    @Component({
      imports: [TuttiConfirmDialogComponent],
      template: `
        <button id="del-opener" type="button" (click)="dlg.show()">Delete item</button>
        <tutti-confirm-dialog #dlg heading="Delete shoot?" text="Removes this entry." (confirmed)="onConfirm()" />
      `,
    })
    class Host {
      onConfirm = confirmed;
    }

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const opener = el.querySelector<HTMLButtonElement>('#del-opener')!;
    opener.focus();
    opener.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 10));

    const dialog = el.querySelector<HTMLElement>('.dialog')!;
    const buttons = dialog.querySelectorAll<HTMLButtonElement>('button');
    buttons[buttons.length - 1].focus();
    buttons[buttons.length - 1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(dialog.contains(document.activeElement)).toBe(true);

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(confirmed).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(opener);
  });

  it('renders TuttiStateFrameComponent no-results variant with .hq-page-state-card', () => {
    @Component({
      imports: [TuttiStateFrameComponent],
      template: `<tutti-state-frame state="no-results" heading="No matching items" text="Clear filters." actionLabel="Clear filters" />`,
    })
    class Host {}

    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const card = (fixture.nativeElement as HTMLElement).querySelector('.hq-page-state-card');
    expect(card).toBeTruthy();
    expect(card?.textContent).toContain('No matching items');
    expect(card?.querySelector('button')?.textContent?.trim()).toBe('Clear filters');
  });
});
