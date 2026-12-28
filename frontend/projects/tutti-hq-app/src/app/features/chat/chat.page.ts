import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  TuttiAgentAvatarComponent,
  TuttiFileChipComponent,
  TuttiFileUploadComponent,
  TuttiFolderChipComponent,
  TuttiHqMarkComponent,
  TuttiIconComponent,
  TuttiPopoverComponent,
  TuttiStateFrameComponent,
  TuttiToastService,
  tuttiValidateFiles,
} from '@tutti/ui';
import { firstValueFrom } from 'rxjs';
import { FileRef } from '../../core/models';
import { WorkspaceApi, problemMessage } from '../../core/workspace-api';
import { WorkspaceStore } from '../../core/workspace-store';

/** Simulated agent chat with multi-file picker/dropzone and trusted local folder picker (L2-022..L2-024, L2-032, L2-033, L2-040). */
@Component({
  selector: 'hq-chat-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TuttiAgentAvatarComponent,
    TuttiFileChipComponent,
    TuttiFileUploadComponent,
    TuttiFolderChipComponent,
    TuttiHqMarkComponent,
    TuttiIconComponent,
    TuttiPopoverComponent,
    TuttiStateFrameComponent,
  ],
  template: `
    <div class="hq-chat" (dragover)="fileUpload()?.onExternalDragOver($event)" (dragleave)="fileUpload()?.onExternalDragLeave($event)" (drop)="fileUpload()?.onExternalDrop($event)">
      <div class="hq-chat__head">
        <div class="cluster">
          @if (activeAgent(); as ag) {
            <tutti-agent-avatar [agentId]="ag.id" [initials]="ag.initials" [tint]="ag.tint" />
          }
          <div>
            <select class="hq-agent-select" aria-label="Choose agent" [value]="store.selectedAgentId()" (change)="store.selectedAgentId.set($any($event.target).value)">
              @for (ag of store.agents(); track ag.id) {
                <option [value]="ag.id" [selected]="ag.id === store.selectedAgentId()">{{ ag.name }} — {{ ag.specialty }}</option>
              }
            </select>
            <h1 class="hq-chat__conv-title">{{ conv()?.title ?? 'New conversation' }}</h1>
          </div>
        </div>
        <button class="btn btn--sm" type="button" (click)="newChat()">New chat</button>
      </div>

      @switch (store.status()) {
        @case ('loading') {
          <tutti-state-frame state="loading" loadingLabel="Loading chat" [rows]="3" />
        }
        @case ('error') {
          <tutti-state-frame state="error" heading="Could not load chat" [text]="store.loadError()" actionLabel="Try again" (action)="store.load()" />
        }
        @default {
          @if (conv(); as active) {
            <div class="hq-chat__messages" data-testid="chat-messages">
              @for (m of active.messages; track m.id) {
                <div [class]="m.sender === 'user' ? 'hq-msg hq-msg--user' : 'hq-msg hq-msg--agent'" [attr.data-sender]="m.sender" data-testid="chat-message">
                  @if (m.sender === 'agent') {
                    <div class="hq-msg__meta"><strong>{{ senderName(m.agentId, active.agentId) }}</strong><span class="mono">{{ m.time }}</span></div>
                  }
                  <div class="hq-msg__bubble">
                    @if (m.folder) {<div class="mono text-caption hq-msg-folder">{{ m.folder }}</div>}
                    @if (m.files.length > 0) {
                      <div class="cluster hq-msg-files">
                        @for (f of m.files; track f.id) {
                          <tutti-file-chip [name]="f.name" [size]="f.sizeLabel" [kind]="f.kind" [removable]="false" />
                        }
                      </div>
                    }
                    <span>{{ m.text }}</span>
                  </div>
                  @if (m.sender === 'user') {
                    <div class="hq-msg__meta"><span class="mono">{{ m.time }}</span></div>
                  }
                </div>
              }
            </div>
          } @else {
            <section class="empty hq-chat-welcome" data-testid="chat-welcome">
              <tutti-hq-mark [size]="44" />
              <h2 class="empty__title">What are we working on?</h2>
            </section>
          }

          <form class="hq-composer" novalidate (submit)="send($event)">
            @if (folder() || pendingFiles().length > 0) {
              <div class="hq-composer__chips">
                @if (folder(); as fp) {
                  <tutti-folder-chip [path]="fp" (remove)="folder.set(null)" />
                }
                @for (f of pendingFiles(); track f.id) {
                  <tutti-file-chip [name]="f.name" [size]="f.sizeLabel" [kind]="f.kind" (remove)="removeFile(f.id)" />
                }
              </div>
            }
            @if (uploadError()) {
              <div class="field__error hq-upload-err" role="alert">{{ uploadError() }}</div>
            }
            <label class="visually-hidden" for="chat-input">Message {{ activeAgent()?.name ?? 'agent' }}</label>
            <textarea class="hq-composer__textarea" id="chat-input" rows="4"
                      [placeholder]="'Message ' + (activeAgent()?.name ?? 'Tutti Bot') + '… Drop files here or attach a folder to run in.'"
                      [value]="draft()" (input)="draft.set($any($event.target).value)" (keydown)="onKeyDown($event)"></textarea>
            <div class="hq-composer__bar">
              <div class="cluster">
                <tutti-file-upload
                  #fileUpload
                  [showChips]="false"
                  [existingBytes]="pendingBytes()"
                  (filesSelected)="attachFiles($event)"
                  (validationError)="uploadError.set($event)" />
                <div class="hq-folder-anchor">
                  <button class="btn btn--sm" type="button" [attr.aria-expanded]="folderOpen()" (click)="toggleFolderPicker($event)">
                    <tutti-icon name="folder" size="sm" /><span>Add folder</span>
                  </button>
                  <tutti-popover label="Add filesystem folder" heading="Add filesystem folder" placement="top" [(open)]="folderOpen">
                    <div class="cluster">
                      @for (p of store.trustedFolders(); track p) {
                        <button class="chip mono" type="button" (click)="pickFolder(p)"><tutti-icon name="folder" size="sm" /><span>{{ p }}</span></button>
                      }
                    </div>
                    <div class="field">
                      <label class="field__label" for="folder-picker-input">Folder path</label>
                      <input class="input mono" id="folder-picker-input" type="text" placeholder="C:\\projects\\my-app"
                             [value]="customFolder()" (input)="customFolder.set($any($event.target).value); folderError.set('')"
                             [attr.aria-invalid]="folderError() ? 'true' : null" [attr.aria-describedby]="folderError() ? 'folder-picker-err' : null" />
                      @if (folderError()) {<span class="field__error" id="folder-picker-err" role="alert">{{ folderError() }}</span>}
                    </div>
                    <div class="cluster cluster--end">
                      <button class="btn btn--sm" type="button" (click)="folderOpen.set(false)">Cancel</button>
                      <button class="btn btn--primary btn--sm" type="button" (click)="useCustomFolder()">Use folder</button>
                    </div>
                  </tutti-popover>
                </div>
                <span class="text-caption text-muted">Drag &amp; drop files anywhere · Ctrl+Enter to send</span>
              </div>
              <button class="btn btn--primary" type="submit" [disabled]="!canSend()" data-testid="chat-send">
                <span>Send</span><tutti-icon name="send" size="sm" />
              </button>
            </div>
          </form>
        }
      }
    </div>
  `,
  styles: `
    .hq-chat-welcome { margin-block: var(--space-10); }
    .hq-folder-anchor { position: relative; }
    .hq-msg-folder { opacity: 0.8; margin-bottom: var(--space-1); }
    .hq-msg-files { margin-bottom: var(--space-2); }
    .hq-upload-err { padding: 0 var(--space-3); }
  `,
})
export class ChatPage {
  /** Optional query param `?c=<conversationId>` bound by router. */
  readonly c = input<string | undefined>(undefined);
  protected readonly store = inject(WorkspaceStore);
  private readonly api = inject(WorkspaceApi);
  private readonly toast = inject(TuttiToastService);
  private readonly router = inject(Router);
  protected readonly fileUpload = viewChild<TuttiFileUploadComponent>('fileUpload');

  protected readonly draft = signal('');
  protected readonly pendingFiles = signal<FileRef[]>([]);
  protected readonly folder = signal<string | null>(null);
  protected readonly folderOpen = signal(false);
  protected readonly customFolder = signal('');
  protected readonly folderError = signal('');
  protected readonly uploadError = signal('');

  protected readonly conv = computed(() => this.store.activeConversation());
  protected readonly pendingBytes = computed(() => this.pendingFiles().reduce((sum, f) => sum + f.size, 0));

  constructor() {
    effect(() => {
      const qid = this.c();
      if (qid && this.store.conversations().some((x) => x.id === qid) && this.store.activeConversationId() !== qid) {
        this.store.openConversation(qid);
      }
    });
  }

  protected readonly activeAgent = computed(() => this.store.agent(this.store.selectedAgentId()) ?? this.store.agents()[0] ?? null);
  protected readonly canSend = computed(
    () => !this.store.sending() && (this.draft().trim().length > 0 || this.pendingFiles().length > 0),
  );

  protected senderName(messageAgentId: string | null | undefined, convAgentId: string): string {
    return this.store.agent(messageAgentId ?? convAgentId)?.name ?? 'Tutti Bot';
  }

  protected newChat(): void {
    this.store.newChat();
    this.draft.set('');
    this.pendingFiles.set([]);
    this.uploadError.set('');
    if (this.c()) {
      void this.router.navigate(['/chat'], { replaceUrl: true });
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && this.canSend()) {
      event.preventDefault();
      void this.send(event);
    }
  }

  protected async send(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.canSend()) return;
    const text = this.draft().trim();
    const files = this.pendingFiles();
    const folder = this.folder();
    this.draft.set('');
    this.pendingFiles.set([]);
    this.uploadError.set('');
    const ok = await this.store.send({ text, files, folder });
    if (!ok) {
      this.draft.set(text);
      this.pendingFiles.set(files);
    }
  }

  // ---------------------------------------------------------------- file attachments
  protected removeFile(id: string): void {
    this.pendingFiles.update((list) => list.filter((f) => f.id !== id));
  }

  protected async attachFiles(files: File[]): Promise<void> {
    this.uploadError.set('');
    const err = tuttiValidateFiles(files, this.pendingBytes());
    if (err) {
      this.uploadError.set(err);
      return;
    }
    try {
      const uploaded = await firstValueFrom(this.api.upload(files));
      this.pendingFiles.update((list) => [...list, ...uploaded]);
    } catch (uploadErr) {
      this.uploadError.set(problemMessage(uploadErr, 'Could not attach files.'));
    }
  }

  // ---------------------------------------------------------------- folder picker
  protected toggleFolderPicker(event: MouseEvent): void {
    event.stopPropagation();
    this.folderError.set('');
    this.folderOpen.update((v) => !v);
  }

  protected async pickFolder(path: string): Promise<void> {
    this.folderError.set('');
    try {
      const res = await firstValueFrom(this.api.validateFolder(path));
      this.folder.set(res.path);
      this.folderOpen.set(false);
      this.toast.show(`Working folder set: ${res.path}`);
    } catch (err) {
      this.folderError.set(problemMessage(err, 'Folder is not in your trusted list.'));
    }
  }

  protected async useCustomFolder(): Promise<void> {
    const raw = this.customFolder().trim();
    if (!raw) {
      this.folderError.set('Enter a trusted absolute folder path.');
      return;
    }
    await this.pickFolder(raw);
    if (!this.folderError()) this.customFolder.set('');
  }
}
