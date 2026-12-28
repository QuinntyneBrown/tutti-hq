import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import {
  TuttiNavRailComponent,
  TuttiSkipLinkComponent,
  TuttiThemeService,
  TuttiToastHostComponent,
  TuttiTopBarComponent,
} from '@tutti/ui';
import { filter, map } from 'rxjs';
import { activeNavId, buildNav } from './core/nav';
import { WorkspaceStore } from './core/workspace-store';

/**
 * Workspace shell (L2-004..L2-007, L2-030, L2-038, L2-043): skip link, sticky top bar,
 * primary navigation rail / mobile drawer with Recents, main stage, toast host.
 */
@Component({
  selector: 'hq-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, TuttiSkipLinkComponent, TuttiTopBarComponent, TuttiNavRailComponent, TuttiToastHostComponent],
  template: `
    <tutti-skip-link targetId="main" label="Skip to content" />
    <div class="hq-app">
      <tutti-top-bar [operatorName]="store.operatorName()" [theme]="theme.theme()" [menuOpen]="drawerOpen()"
                     (home)="goHome()" (themeToggle)="store.toggleTheme()" (menuToggle)="drawerOpen.set(!drawerOpen())" />
      <div class="hq-body">
        <tutti-nav-rail [items]="nav()" [activeId]="activeId()" [recents]="recents()" [activeRecentId]="activeRecentId()"
                        [hasMoreRecents]="store.hasMoreRecents()" [open]="drawerOpen()"
                        (navigated)="drawerOpen.set(false)" (recentSelected)="openRecent($event.id)"
                        (moreRecents)="store.loadMoreRecents()" (closed)="drawerOpen.set(false)" />
        <main id="main" class="hq-main" tabindex="-1">
          <router-outlet />
        </main>
      </div>
    </div>
    <tutti-toast-host />
  `,
  styles: `main:focus { outline: none; }`,
})
export class App {
  protected readonly store = inject(WorkspaceStore);
  protected readonly theme = inject(TuttiThemeService);
  private readonly router = inject(Router);
  protected readonly drawerOpen = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly nav = computed(() => buildNav(this.store.lifeAreas(), this.store.familyMembers(), this.store.projects()));
  protected readonly activeId = computed(() => activeNavId(this.url()));
  protected readonly recents = computed(() => this.store.conversations().map((c) => ({ id: c.id, title: c.title, time: c.time })));
  protected readonly activeRecentId = computed(() => (this.activeId() === 'chat' ? this.store.activeConversationId() : null));

  constructor() {
    void this.store.load();
  }

  protected goHome(): void {
    this.store.goHome();
    this.drawerOpen.set(false);
    void this.router.navigate(['/dashboard']);
  }

  protected openRecent(id: string): void {
    this.drawerOpen.set(false);
    this.store.openConversation(id);
  }
}
