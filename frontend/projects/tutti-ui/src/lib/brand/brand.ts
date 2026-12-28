import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Brand geometry lifted verbatim from Magic Patterns `shared/Brand.tsx` (L2-001). */
const MARK_PATH =
  'M 35 52.5 H 21.5 A 10 10 0 0 1 11.5 42.5 V 21.5 A 10 10 0 0 1 21.5 11.5 H 42.5 A 10 10 0 0 1 52.5 21.5 V 35';

let uid = 0;

/** Architectural chamber mark with corner dispatch pin and central Signal core. */
@Component({
  selector: 'tutti-hq-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <svg viewBox="0 0 64 64" [attr.width]="size()" [attr.height]="size()" role="img" [attr.aria-label]="label()"
         [attr.aria-hidden]="decorative() ? 'true' : null" class="tutti-hq-mark">
      <path data-part="chamber" d="${MARK_PATH}" fill="none" [attr.stroke]="ink()" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle data-part="pin" cx="51.75" cy="51.75" r="6.25" [attr.fill]="ink()" />
      <circle data-part="core" cx="32" cy="32" r="9.5" [attr.fill]="accent()" />
    </svg>
  `,
})
export class TuttiHqMarkComponent {
  readonly size = input<number | null>(null);
  readonly ink = input('currentColor');
  readonly accent = input('var(--color-brand-signal)');
  readonly label = input('tutti hq mark');
  readonly decorative = input(false);
}

const WORDMARK = `
  <g fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 10 22 V 64 A 16 16 0 0 0 26 80" /><path d="M 2 40 H 26" />
    <path d="M 44 40 V 60 A 18 18 0 0 0 80 60" /><path d="M 80 40 V 80" />
    <path d="M 102 22 V 64 A 16 16 0 0 0 118 80" /><path d="M 136 22 V 64 A 16 16 0 0 0 152 80" /><path d="M 94 40 H 152" />
    <path d="M 172 40 V 80" />
    <path d="M 212 22 V 80" /><path d="M 212 58 A 18 18 0 0 1 248 58 V 80" />
    <circle cx="288" cy="60" r="20" /><path d="M 308 40 V 96" />
  </g>`;

/** Geometric lowercase `tutti hq` wordmark with unified tt crossbar and Signal i-dot. */
@Component({
  selector: 'tutti-hq-wordmark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <svg viewBox="-4 12 324 94" role="img" aria-label="tutti hq" [attr.height]="height()">
      <g [attr.stroke]="ink()">${WORDMARK}</g>
      <circle cx="172" cy="23" r="7" [attr.fill]="accent()" />
    </svg>
  `,
})
export class TuttiHqWordmarkComponent {
  readonly height = input<number | null>(null);
  readonly ink = input('currentColor');
  readonly accent = input('var(--color-brand-signal)');
}

/** Primary horizontal lockup (mark + wordmark). */
@Component({
  selector: 'tutti-hq-lockup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <svg viewBox="0 0 422 94" role="img" aria-label="tutti hq" [attr.height]="height()">
      <svg x="0" y="6" width="76" height="76" viewBox="0 0 64 64">
        <path d="${MARK_PATH}" fill="none" [attr.stroke]="ink()" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="51.75" cy="51.75" r="6.25" [attr.fill]="ink()" />
        <circle cx="32" cy="32" r="9.5" [attr.fill]="accent()" />
      </svg>
      <svg x="94" y="0" width="324" height="94" viewBox="-4 12 324 94">
        <g [attr.stroke]="ink()">${WORDMARK}</g>
        <circle cx="172" cy="23" r="7" [attr.fill]="accent()" />
      </svg>
    </svg>
  `,
})
export class TuttiHqLockupComponent {
  readonly height = input<number | null>(null);
  readonly ink = input('currentColor');
  readonly accent = input('var(--color-brand-signal)');
}

/** Stacked lockup for square containers and splash screens. */
@Component({
  selector: 'tutti-hq-stacked',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <svg viewBox="0 0 324 236" role="img" aria-label="tutti hq stacked lockup" [attr.height]="height()">
      <svg x="104" y="0" width="116" height="116" viewBox="0 0 64 64">
        <path d="${MARK_PATH}" fill="none" [attr.stroke]="ink()" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="51.75" cy="51.75" r="6.25" [attr.fill]="ink()" />
        <circle cx="32" cy="32" r="9.5" [attr.fill]="accent()" />
      </svg>
      <svg x="0" y="138" width="324" height="94" viewBox="-4 12 324 94">
        <g [attr.stroke]="ink()">${WORDMARK}</g>
        <circle cx="172" cy="23" r="7" [attr.fill]="accent()" />
      </svg>
    </svg>
  `,
})
export class TuttiHqStackedComponent {
  readonly height = input<number | null>(null);
  readonly ink = input('currentColor');
  readonly accent = input('var(--color-brand-signal)');
}

/** Installed app icon tile (Night or Paper). */
@Component({
  selector: 'tutti-hq-app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex' },
  template: `
    <svg viewBox="0 0 512 512" role="img" aria-label="tutti hq app icon" [attr.width]="size()" [attr.height]="size()">
      <defs>
        <linearGradient [attr.id]="id + '-bg'" x1="0" y1="0" x2="0" y2="1">
          <stop [attr.stop-color]="night() ? '#24222C' : '#FFFFFF'" />
          <stop offset="1" [attr.stop-color]="night() ? '#111017' : '#EFEAE2'" />
        </linearGradient>
        <linearGradient [attr.id]="id + '-sig'" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#FF6142" /><stop offset="1" stop-color="#D9361E" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" [attr.rx]="rx()" [attr.fill]="'url(#' + id + '-bg)'"
            [attr.stroke]="night() ? 'rgba(255,255,255,0.08)' : '#DFD9CE'" stroke-width="4" />
      <g [attr.transform]="'translate(256 256) scale(' + scale() + ') translate(-32 -32)'">
        <path d="${MARK_PATH}" fill="none" [attr.stroke]="night() ? '#F6F3EE' : '#16151A'" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="51.75" cy="51.75" r="6.25" [attr.fill]="night() ? '#F6F3EE' : '#16151A'" />
        <circle cx="32" cy="32" r="9.5" [attr.fill]="'url(#' + id + '-sig)'" />
      </g>
    </svg>
  `,
})
export class TuttiHqAppIconComponent {
  readonly variant = input<'night' | 'paper'>('night');
  readonly shape = input<'rounded' | 'round' | 'full'>('rounded');
  readonly size = input<number | null>(null);
  protected readonly id = `tutti-app-icon-${++uid}`;
  protected readonly night = computed(() => this.variant() === 'night');
  protected readonly rx = computed(() => ({ rounded: 116, round: 256, full: 0 })[this.shape()]);
  protected readonly scale = computed(() => (this.shape() === 'rounded' ? 5.6 : 5.0));
}

/** Oggio family-outings ring-and-dot mark (Magic Patterns shared/OggioOutingsSection.tsx, L2-045). */
@Component({
  selector: 'tutti-oggio-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex; flex-shrink: 0' },
  template: `
    <svg viewBox="0 0 100 100" [attr.width]="size()" [attr.height]="size()" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="none" [attr.stroke]="ringColor()" stroke-width="13" />
      <circle cx="50" cy="50" r="17" [attr.fill]="dotColor()" />
    </svg>
  `,
})
export class TuttiOggioMarkComponent {
  readonly size = input(12);
  readonly tone = input<'brand' | 'favourite' | 'good' | 'new'>('brand');

  protected readonly ringColor = computed(() => {
    switch (this.tone()) {
      case 'favourite':
        return 'var(--color-success-icon)';
      case 'good':
        return 'var(--color-warning-icon)';
      case 'new':
        return 'var(--color-fg-muted)';
      default:
        return 'var(--color-fg-default)';
    }
  });

  protected readonly dotColor = computed(() => {
    switch (this.tone()) {
      case 'favourite':
        return 'var(--color-success-icon)';
      case 'good':
        return 'var(--color-warning-icon)';
      case 'new':
        return 'transparent';
      default:
        return 'var(--color-brand-signal)';
    }
  });
}
