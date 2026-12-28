import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TuttiIconComponent, TuttiStateFrameComponent, TuttiThemeService } from '@tutti/ui';
import { fieldErrors, problemMessage } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

/** Settings: Paper/Night appearance switch and trusted filesystem folders allowlist (L2-002, L2-029, L2-033). */
@Component({
  selector: 'hq-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="stack stack--lg hq-settings">
      <h1>Settings</h1>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading settings" [rows]="2" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load settings" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          <section class="hq-card stack stack--md" aria-labelledby="appearance-heading">
            <div class="cluster cluster--between">
              <div class="stack stack--xs">
                <h2 class="hq-card__title" id="appearance-heading">Appearance</h2>
                <p class="text-caption text-muted">
                  {{ theme.theme() === 'dark' ? 'Night Dark theme' : 'Paper Light theme' }}
                </p>
              </div>
              <button class="btn" type="button" [attr.aria-pressed]="theme.theme() === 'dark'" (click)="store.toggleTheme()" data-testid="appearance-toggle">
                <tutti-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" size="sm" />
                <span>{{ theme.theme() === 'dark' ? 'Switch to Paper Light' : 'Switch to Night Dark' }}</span>
              </button>
            </div>
          </section>

          <section class="hq-card stack stack--md" aria-labelledby="folders-heading">
            <div class="stack stack--xs">
              <h2 class="hq-card__title" id="folders-heading">Trusted filesystem folders</h2>
              <p class="text-caption text-muted">Only folders listed here can be attached as working directories in Chat.</p>
            </div>

            <div class="stack stack--sm" data-testid="trusted-folders-list">
              @for (folder of store.trustedFolders(); track folder) {
                <div class="hq-sched-row" data-testid="trusted-folder-row">
                  <span class="cluster min-w-0">
                    <tutti-icon name="folder" size="sm" />
                    <span class="mono text-sm truncate">{{ folder }}</span>
                  </span>
                  <button class="btn btn--sm" type="button" [attr.aria-label]="'Remove ' + folder" (click)="store.removeTrustedFolder(folder)">Remove</button>
                </div>
              } @empty {
                <p class="text-caption text-muted">No trusted folders configured yet.</p>
              }
            </div>

            <form class="form-row hq-folder-form" novalidate (submit)="addFolder($event)">
              <div class="field hq-folder-field">
                <label class="visually-hidden" for="trusted-folder-input">Folder path</label>
                <input class="input mono" id="trusted-folder-input" type="text" placeholder="C:\\projects\\client-app"
                       [value]="newFolder()" (input)="newFolder.set($any($event.target).value); error.set('')"
                       [attr.aria-invalid]="error() ? 'true' : null" [attr.aria-describedby]="error() ? 'trusted-folder-err' : null" />
                @if (error()) {<span class="field__error" id="trusted-folder-err" role="alert">{{ error() }}</span>}
              </div>
              <button class="btn btn--primary" type="submit" [disabled]="submitting()">Add folder</button>
            </form>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .hq-settings { max-width: 48rem; }
    .hq-folder-form { align-items: flex-start; }
    .hq-folder-field { flex: 1; min-width: 0; }
  `,
})
export class SettingsPage {
  protected readonly store = inject(WorkspaceStore);
  protected readonly theme = inject(TuttiThemeService);

  protected readonly newFolder = signal('');
  protected readonly error = signal('');
  protected readonly submitting = signal(false);

  protected async addFolder(event: Event): Promise<void> {
    event.preventDefault();
    const path = this.newFolder().trim();
    if (!path) {
      this.error.set('Enter an absolute folder path.');
      return;
    }
    if (/(^|[\\/])\.\.([\\/]|$)/.test(path)) {
      this.error.set('Folder path cannot contain path traversal segments (..).');
      return;
    }
    if (!/^[a-zA-Z]:[\\/]/.test(path) && !path.startsWith('/') && !path.startsWith('\\\\')) {
      this.error.set('Enter an absolute folder path.');
      return;
    }
    if (this.store.trustedFolders().some((f) => f.toLowerCase() === path.toLowerCase())) {
      this.error.set('That folder is already in your trusted list.');
      return;
    }

    this.submitting.set(true);
    try {
      await this.store.addTrustedFolder(path);
      this.newFolder.set('');
      this.error.set('');
    } catch (err) {
      this.error.set(fieldErrors(err)['path'] ?? problemMessage(err, 'Could not add folder.'));
    } finally {
      this.submitting.set(false);
    }
  }
}
