import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuttiHqLockupComponent } from '../brand/brand';
import { TuttiIconComponent, TuttiIconName } from '../icon/icon';
import { TuttiTheme } from '../theme/theme.service';

/** Initials from an operator name: "Quinntyne Brown" → "QB" (L2-004). */
export function tuttiInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Accessible skip-to-content link using `.skip-link` (L2-038). */
@Component({
  selector: 'tutti-skip-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a class="skip-link" [attr.href]="'#' + targetId()" (click)="jump($event)">{{ label() }}</a>`,
})
export class TuttiSkipLinkComponent {
  readonly targetId = input('main');
  readonly label = input('Skip to content');

  protected jump(event: Event): void {
    event.preventDefault();
    document.getElementById(this.targetId())?.focus();
  }
}

/** Sticky 56px top bar: drawer trigger, lockup home, theme toggle, operator avatar (L2-004). */
@Component({
  selector: 'tutti-top-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiHqLockupComponent, TuttiIconComponent],
  template: `
    <header class="hq-topbar">
      <div class="hq-topbar__left">
        <button class="btn btn--ghost btn--icon hq-topbar__menu" type="button" aria-label="Toggle navigation"
                [attr.aria-expanded]="menuOpen()" aria-controls="hq-rail" (click)="menuToggle.emit()">
          <tutti-icon name="menu" />
        </button>
        <button class="hq-brand" type="button" aria-label="Tutti HQ home" (click)="home.emit()">
          <tutti-hq-lockup />
        </button>
      </div>
      <div class="hq-topbar__right">
        <button class="hq-theme-btn" type="button" [attr.aria-label]="theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
                [attr.aria-pressed]="theme() === 'dark'" (click)="themeToggle.emit()">
          <tutti-icon [name]="theme() === 'dark' ? 'sun' : 'moon'" size="sm" />
        </button>
        <span class="hq-user-avatar" role="img" [attr.title]="operatorName()" [attr.aria-label]="operatorName()">{{ initials() }}</span>
      </div>
    </header>
  `,
  styles: `.hq-brand { background: none; border: 0; padding: 0; cursor: pointer; }`,
})
export class TuttiTopBarComponent {
  readonly operatorName = input.required<string>();
  readonly theme = input<TuttiTheme>('light');
  readonly menuOpen = input(false);
  readonly home = output<void>();
  readonly themeToggle = output<void>();
  readonly menuToggle = output<void>();
  protected readonly initials = computed(() => tuttiInitials(this.operatorName()));
}

export interface TuttiNavItem {
  id: string;
  label: string;
  link: string;
  icon?: TuttiIconName;
  /** Short trailing monospace indicator (e.g. "Wife", "10"). */
  meta?: string;
  /** Member dot modifier (e.g. "vanessa") for nested leaf items. */
  dot?: string;
  children?: TuttiNavItem[];
}

export interface TuttiRecentItem {
  id: string;
  title: string;
  time: string;
}

/**
 * 256px left navigation rail / off-canvas drawer (< 992px) with nested, collapsible
 * groups and a collapsible Recents list (L2-005, L2-006, L2-030).
 * Exactly one destination is current: the item whose id equals `activeId`.
 */
@Component({
  selector: 'tutti-nav-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TuttiIconComponent],
  template: `
    @if (open()) {
      <div class="hq-rail-scrim" aria-hidden="true" (click)="closed.emit()"></div>
    }
    <nav class="hq-rail" id="hq-rail" aria-label="Primary navigation" [attr.data-open]="open()">
      @for (item of items(); track item.id) {
        @if (item.children?.length) {
          <div>
            <div class="hq-rail__group-row">
              <a class="hq-rail__link" [routerLink]="item.link" [attr.aria-current]="item.id === activeId() ? 'page' : null"
                 [attr.data-ancestor]="isAncestor(item) ? 'true' : null" (click)="navigated.emit(item)">
                @if (item.icon) {<tutti-icon [name]="item.icon" />}<span>{{ item.label }}</span>
              </a>
              <button class="hq-rail__chevron" type="button" [attr.aria-expanded]="isOpen(item.id)"
                      [attr.aria-controls]="'rail-' + item.id" [attr.aria-label]="(isOpen(item.id) ? 'Collapse ' : 'Expand ') + item.label"
                      (click)="toggle(item.id)">
                <tutti-icon [name]="isOpen(item.id) ? 'chevron-down' : 'chevron-right'" size="sm" />
              </button>
            </div>
            <div class="hq-rail__sublist" [id]="'rail-' + item.id" [hidden]="!isOpen(item.id)">
              @for (sub of item.children; track sub.id) {
                @if (sub.children?.length) {
                  <div>
                    <div class="hq-rail__subrow">
                      <a class="hq-rail__sublink" [routerLink]="sub.link" [attr.aria-current]="sub.id === activeId() ? 'page' : null"
                         [attr.data-ancestor]="isAncestor(sub) ? 'true' : null" (click)="navigated.emit(sub)">
                        @if (sub.icon) {<tutti-icon [name]="sub.icon" size="sm" />}<span class="truncate">{{ sub.label }}</span>
                      </a>
                      <button class="hq-rail__subchevron" type="button" [attr.aria-expanded]="isOpen(sub.id)"
                              [attr.aria-controls]="'rail-' + sub.id" [attr.aria-label]="(isOpen(sub.id) ? 'Collapse ' : 'Expand ') + sub.label"
                              (click)="toggle(sub.id)">
                        <tutti-icon [name]="isOpen(sub.id) ? 'chevron-down' : 'chevron-right'" size="sm" />
                      </button>
                    </div>
                    <div class="hq-rail__nested" [id]="'rail-' + sub.id" [hidden]="!isOpen(sub.id)">
                      @for (leaf of sub.children; track leaf.id) {
                        <a class="hq-rail__member" [routerLink]="leaf.link" [attr.aria-current]="leaf.id === activeId() ? 'page' : null"
                           (click)="navigated.emit(leaf)">
                          <span class="hq-rail__member-left">
                            <span class="hq-rail__member-dot" [class]="'hq-rail__member-dot hq-rail__member-dot--' + leaf.dot" aria-hidden="true"></span>
                            <span class="truncate">{{ leaf.label }}</span>
                          </span>
                          @if (leaf.meta) {<span class="hq-rail__member-meta">{{ leaf.meta }}</span>}
                        </a>
                      }
                    </div>
                  </div>
                } @else {
                  <a class="hq-rail__sublink" [routerLink]="sub.link" [attr.aria-current]="sub.id === activeId() ? 'page' : null"
                     (click)="navigated.emit(sub)">
                    @if (sub.icon) {<tutti-icon [name]="sub.icon" size="sm" />}<span class="truncate">{{ sub.label }}</span>
                  </a>
                }
              }
            </div>
          </div>
        } @else {
          <a class="hq-rail__link" [routerLink]="item.link" [attr.aria-current]="item.id === activeId() ? 'page' : null"
             (click)="navigated.emit(item)">
            @if (item.icon) {<tutti-icon [name]="item.icon" />}<span>{{ item.label }}</span>
          </a>
        }
      }

      <div class="hq-rail__recents">
        <button class="hq-rail__recents-toggle" type="button" [attr.aria-expanded]="recentsOpen()" aria-controls="rail-recents"
                (click)="recentsOpen.set(!recentsOpen())">
          <tutti-icon [name]="recentsOpen() ? 'chevron-down' : 'chevron-right'" size="sm" /><span>Recents</span>
        </button>
        <div class="stack stack--xs hq-rail__recents-list" id="rail-recents" [hidden]="!recentsOpen()">
          @for (recent of recents(); track recent.id) {
            <a class="hq-rail__recent-item" [routerLink]="recentLink()" [queryParams]="{ c: recent.id }"
               [attr.aria-current]="recent.id === activeRecentId() ? 'page' : null" (click)="recentSelected.emit(recent)">
              <span class="truncate">{{ recent.title }}</span><span class="hq-rail__recent-time">{{ recent.time }}</span>
            </a>
          }
          @if (hasMoreRecents()) {
            <button class="btn btn--ghost btn--sm" type="button" (click)="moreRecents.emit()">Show more</button>
          }
        </div>
      </div>
    </nav>
  `,
  styles: `
    :host { display: contents; }
    .hq-rail__recents-list { margin-top: var(--space-1); }
    .hq-rail-scrim { position: fixed; inset: var(--layout-topbar-height) 0 0 0; z-index: var(--z-overlay); background: var(--color-bg-backdrop); }
    @media (min-width: 62rem) { .hq-rail-scrim { display: none; } }
  `,
})
export class TuttiNavRailComponent {
  readonly items = input.required<TuttiNavItem[]>();
  readonly activeId = input<string | null>(null);
  readonly recents = input<TuttiRecentItem[]>([]);
  readonly activeRecentId = input<string | null>(null);
  readonly recentLink = input('/chat');
  readonly hasMoreRecents = input(false);
  readonly open = input(false);
  readonly navigated = output<TuttiNavItem>();
  readonly recentSelected = output<TuttiRecentItem>();
  readonly moreRecents = output<void>();
  readonly closed = output<void>();

  protected readonly recentsOpen = signal(true);
  private readonly collapsed = signal<ReadonlySet<string>>(new Set());

  protected isOpen(id: string): boolean {
    return !this.collapsed().has(id);
  }

  /** Expand a group programmatically (e.g. when navigating into it). */
  expand(id: string): void {
    this.collapsed.update((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });
  }

  protected toggle(id: string): void {
    this.collapsed.update((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected isAncestor(item: TuttiNavItem): boolean {
    const active = this.activeId();
    if (!active || item.id === active) return false;
    const walk = (n: TuttiNavItem): boolean => (n.children ?? []).some((c) => c.id === active || walk(c));
    return walk(item);
  }
}
