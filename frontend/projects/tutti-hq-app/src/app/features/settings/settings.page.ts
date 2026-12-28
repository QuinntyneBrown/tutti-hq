import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { TuttiDialogComponent, TuttiIconComponent, TuttiStateFrameComponent, TuttiThemeService } from '@tutti/ui';
import { fieldErrors, problemMessage } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

/** Settings v2: Paper/Night Appearance radiogroup and trusted filesystem folders allowlist modal (L2-002, L2-029, L2-033, L2-049). */
@Component({
  selector: 'hq-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiDialogComponent, TuttiIconComponent, TuttiStateFrameComponent],
  template: `
    <div class="hq-stage-sm stack stack--lg">
      <h1 class="hq-screen-title">Settings</h1>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading settings" [rows]="2" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load settings" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          <section class="hq-appearance-row" aria-labelledby="appearance-heading">
            <h2 class="hq-card__title" id="appearance-heading">Appearance</h2>
            <div class="hq-dueq-filters" role="radiogroup" aria-label="Theme">
              <button
                class="hq-dueq-filter"
                type="button"
                role="radio"
                [attr.aria-checked]="theme.theme() === 'light'"
                (click)="store.setTheme('light')"
                data-testid="theme-light-btn"
              >
                <tutti-icon name="sun" size="sm" /><span>Paper Light</span>
              </button>
              <button
                class="hq-dueq-filter"
                type="button"
                role="radio"
                [attr.aria-checked]="theme.theme() === 'dark'"
                (click)="store.setTheme('dark')"
                data-testid="theme-dark-btn"
              >
                <tutti-icon name="moon" size="sm" /><span>Night Dark</span>
              </button>
            </div>
          </section>

          <section class="hq-dueq-card" aria-labelledby="trusted-folders-heading">
            <div class="hq-dueq-card__head">
              <div class="cluster">
                <h2 id="trusted-folders-heading" class="hq-card__title">Trusted folders</h2>
                <span class="mono text-caption text-muted" data-testid="trusted-folders-count">{{ store.trustedFolders().length }} allowed</span>
              </div>
              <button class="btn btn--sm" type="button" (click)="openAllowModal()" data-testid="allow-folder-btn">
                <tutti-icon name="plus" size="sm" /><span>Allow folder</span>
              </button>
            </div>

            <div data-testid="trusted-folders-list">
              @for (folder of store.trustedFolders(); track folder) {
                <div class="hq-folder-row" data-testid="trusted-folder-row">
                  <div class="hq-agent-inline min-w-0">
                    <span class="hq-folder-icon" aria-hidden="true"><tutti-icon name="folder" size="sm" /></span>
                    <span class="mono text-body-sm truncate">{{ folder }}</span>
                  </div>
                  <button
                    class="btn btn--ghost btn--sm hq-revoke-btn"
                    type="button"
                    [attr.aria-label]="'Revoke ' + folder"
                    (click)="store.removeTrustedFolder(folder)"
                  >
                    Revoke
                  </button>
                </div>
              } @empty {
                <div class="hq-dueq-detail text-sm text-muted">No trusted folders configured yet.</div>
              }
            </div>
          </section>
        }
      }
    </div>

    <tutti-dialog #allowDialog heading="Allow trusted folder" size="sm" [(open)]="allowOpen">
      <form id="allow-folder-form" class="stack stack--sm" novalidate (submit)="addFolder($event)" data-testid="allow-folder-form">
        <div class="field">
          <label class="field__label" for="trusted-folder-input">Folder path</label>
          <input
            class="input mono"
            id="trusted-folder-input"
            type="text"
            placeholder="C:\\projects\\client-app"
            data-autofocus
            [value]="newFolder()"
            (input)="newFolder.set($any($event.target).value); error.set('')"
            [attr.aria-invalid]="error() ? 'true' : null"
            [attr.aria-describedby]="error() ? 'trusted-folder-err' : null"
          />
          @if (error()) {<span class="field__error" id="trusted-folder-err" role="alert">{{ error() }}</span>}
        </div>
      </form>
      <div dialogFooter class="dialog__footer">
        <button class="btn" type="button" (click)="closeAllowModal()">Cancel</button>
        <button class="btn btn--primary" type="submit" form="allow-folder-form" [disabled]="submitting()">Allow folder</button>
      </div>
    </tutti-dialog>
  `,
  styles: `
    .hq-folder-icon { color: var(--color-fg-accent); }
    .hq-revoke-btn { color: var(--color-danger-fg); }
  `,
})
export class SettingsPage {
  protected readonly store = inject(WorkspaceStore);
  protected readonly theme = inject(TuttiThemeService);

  private readonly allowDialog = viewChild<TuttiDialogComponent>('allowDialog');
  protected readonly allowOpen = signal(false);
  protected readonly newFolder = signal('');
  protected readonly error = signal('');
  protected readonly submitting = signal(false);

  protected openAllowModal(): void {
    this.error.set('');
    this.newFolder.set('');
    this.allowDialog()?.show();
  }

  protected closeAllowModal(): void {
    this.allowDialog()?.close();
  }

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
    if (/^[a-zA-Z]:[\\/]?$/.test(path) || path === '/') {
      this.error.set('Drive root paths cannot be trusted.');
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
      this.closeAllowModal();
    } catch (err) {
      this.error.set(fieldErrors(err)['path'] ?? problemMessage(err, 'Could not add folder.'));
    } finally {
      this.submitting.set(false);
    }
  }
}
