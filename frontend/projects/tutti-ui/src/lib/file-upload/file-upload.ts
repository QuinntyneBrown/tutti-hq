// Traces to: L2-023, L2-032
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, input, output, signal, viewChild } from '@angular/core';
import { TuttiIconComponent } from '../icon/icon';
import { TuttiFileChipComponent } from '../primitives/primitives';

export type TuttiFileKind = 'doc' | 'image' | 'code' | 'data';

export interface TuttiFileUploadItem {
  id: string;
  name: string;
  sizeLabel: string;
  kind: TuttiFileKind;
  size?: number;
}

export const TUTTI_BLOCKED_EXTENSIONS = new Set([
  '.exe',
  '.bat',
  '.cmd',
  '.ps1',
  '.sh',
  '.dll',
  '.msi',
  '.com',
  '.scr',
]);

export const TUTTI_MAX_FILE_BYTES = 25 * 1024 * 1024;
export const TUTTI_MAX_MESSAGE_BYTES = 100 * 1024 * 1024;

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.raw', '.cr3', '.arw']);
const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.py', '.cs', '.json', '.md']);
const DATA_EXTENSIONS = new Set(['.csv', '.xlsx', '.pdf']);

/** Classifies a filename by extension into image, code, data, or doc (L2-023). */
export function tuttiClassifyFile(filename: string): TuttiFileKind {
  const dot = filename.lastIndexOf('.');
  const ext = dot >= 0 ? filename.slice(dot).toLowerCase() : '';
  if (IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (CODE_EXTENSIONS.has(ext)) return 'code';
  if (DATA_EXTENSIONS.has(ext)) return 'data';
  return 'doc';
}

/** Formats a byte count into B, KB, or MB (L2-023). */
export function tuttiFormatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validates candidate files against executable blocklist, 25 MB per-file limit,
 * and 100 MB combined per-message limit (L2-032 AC2). Returns an error string or null.
 */
export function tuttiValidateFiles(
  files: ReadonlyArray<Pick<File, 'name' | 'size'>>,
  existingBytes = 0,
): string | null {
  let incomingTotal = 0;
  for (const f of files) {
    const dot = f.name.lastIndexOf('.');
    const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : '';
    if (TUTTI_BLOCKED_EXTENSIONS.has(ext)) {
      return `Blocked file type "${ext}" (${f.name}). Executable files cannot be attached.`;
    }
    if (f.size > TUTTI_MAX_FILE_BYTES) {
      return `${f.name} exceeds the 25 MB per-file limit.`;
    }
    incomingTotal += f.size;
  }
  if (existingBytes + incomingTotal > TUTTI_MAX_MESSAGE_BYTES) {
    return 'Attachments must total 100 MB or less per message.';
  }
  return null;
}

/**
 * Multi-file upload control combining a hidden file picker, removable attachment chips,
 * and a full-canvas drag-and-drop overlay that appears only while dragging files (L2-023, L2-032).
 */
@Component({
  selector: 'tutti-file-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TuttiFileChipComponent, TuttiIconComponent],
  host: { style: 'display: contents' },
  template: `
    @if (showChips() && files().length > 0) {
      <div class="cluster" data-testid="file-upload-chips">
        @for (f of files(); track f.id) {
          <tutti-file-chip [name]="f.name" [size]="f.sizeLabel" [kind]="f.kind" (remove)="remove.emit(f.id)" />
        }
      </div>
    }

    @if (showTrigger()) {
      <input #fileInput type="file" multiple class="visually-hidden" [attr.aria-label]="buttonLabel()" [disabled]="disabled()" (change)="onPicked($event)" />
      <button class="btn btn--sm" type="button" [disabled]="disabled()" (click)="openPicker()">
        <tutti-icon name="paperclip" size="sm" /><span>{{ buttonLabel() }}</span>
      </button>
    }

    @if (dragging()) {
      <div
        class="hq-dropzone"
        role="region"
        [attr.aria-label]="dropTitle()"
        data-testid="chat-dropzone"
        (dragover)="onExternalDragOver($event)"
        (dragleave)="onExternalDragLeave($event)"
        (drop)="onExternalDrop($event)">
        <div class="hq-dropzone__box" data-state="dragging">
          <tutti-icon name="upload" />
          <h2>{{ dropTitle() }}</h2>
          <p class="text-sm text-muted">Documents, code, screenshots, or spreadsheets attach directly to your prompt.</p>
        </div>
      </div>
    }
  `,
  styles: `
    .hq-dropzone tutti-icon { color: var(--color-brand-signal); }
  `,
})
export class TuttiFileUploadComponent {
  readonly files = input<TuttiFileUploadItem[]>([]);
  readonly buttonLabel = input('Attach files');
  readonly dropTitle = input('Drop files to attach');
  readonly showTrigger = input(true);
  readonly showChips = input(true);
  readonly disabled = input(false);
  readonly existingBytes = input(0);

  readonly filesSelected = output<File[]>();
  readonly remove = output<string>();
  readonly validationError = output<string>();

  protected readonly dragging = signal(false);
  private dragDepth = 0;
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  openPicker(): void {
    this.fileInput()?.nativeElement.click();
  }

  onExternalDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types?.includes('Files')) return;
    event.preventDefault();
    if (!this.dragging()) this.dragging.set(true);
  }

  onExternalDragLeave(event?: DragEvent): void {
    if (event?.relatedTarget && event.currentTarget instanceof HTMLElement && event.currentTarget.contains(event.relatedTarget as Node)) {
      return;
    }
    this.dragDepth = 0;
    this.dragging.set(false);
  }

  onExternalDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = 0;
    this.dragging.set(false);
    const list = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
    if (list.length > 0) this.handleFiles(list);
  }

  @HostListener('window:dragenter', ['$event'])
  protected onWindowDragEnter(event: DragEvent): void {
    if (!event.dataTransfer?.types?.includes('Files')) return;
    this.dragDepth++;
    this.dragging.set(true);
  }

  @HostListener('window:dragleave')
  protected onWindowDragLeave(): void {
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) this.dragging.set(false);
  }

  protected onPicked(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const list = inputEl.files ? Array.from(inputEl.files) : [];
    inputEl.value = '';
    if (list.length > 0) this.handleFiles(list);
  }

  private handleFiles(list: File[]): void {
    const error = tuttiValidateFiles(list, this.existingBytes());
    if (error) {
      this.validationError.emit(error);
      return;
    }
    this.filesSelected.emit(list);
  }
}
