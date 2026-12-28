// Traces to: L2-023, L2-032
import { TestBed } from '@angular/core/testing';
import {
  TuttiFileUploadComponent,
  TuttiFileUploadItem,
  tuttiClassifyFile,
  tuttiFormatFileSize,
  tuttiValidateFiles,
} from '../../public-api';

describe('TuttiFileUploadComponent & file helpers (@tutti/ui)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TuttiFileUploadComponent],
    }).compileComponents();
  });

  it('classifies file extensions and formats sizes accurately (L2-023 AC2)', () => {
    expect(tuttiClassifyFile('architecture-notes.md')).toBe('code');
    expect(tuttiClassifyFile('studio-select.jpg')).toBe('image');
    expect(tuttiClassifyFile('metrics.csv')).toBe('data');
    expect(tuttiClassifyFile('brief.txt')).toBe('doc');

    expect(tuttiFormatFileSize(512)).toBe('512 B');
    expect(tuttiFormatFileSize(Math.round(14.2 * 1024))).toBe('14.2 KB');
    expect(tuttiFormatFileSize(Math.round(2.4 * 1024 * 1024))).toBe('2.4 MB');
  });

  it('renders no drop overlay at rest, shows "Drop files to attach" on dragover, and hides on dragleave/drop (L2-023 AC1)', () => {
    const fixture = TestBed.createComponent(TuttiFileUploadComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="chat-dropzone"]')).toBeNull();

    fixture.componentInstance.onExternalDragOver({
      dataTransfer: { types: ['Files'] },
      preventDefault: () => undefined,
    } as unknown as DragEvent);
    fixture.detectChanges();
    const overlay = el.querySelector('[data-testid="chat-dropzone"]');
    expect(overlay).toBeTruthy();
    expect(overlay?.textContent).toContain('Drop files to attach');

    fixture.componentInstance.onExternalDragLeave();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="chat-dropzone"]')).toBeNull();
  });

  it('renders removable attachment chips with icons, formatted sizes, and Remove <filename> labels (L2-023 AC2, AC3)', () => {
    const files: TuttiFileUploadItem[] = [
      { id: 'f1', name: 'architecture-notes.md', sizeLabel: '14.2 KB', kind: 'code' },
      { id: 'f2', name: 'studio-select.jpg', sizeLabel: '2.4 MB', kind: 'image' },
    ];
    const fixture = TestBed.createComponent(TuttiFileUploadComponent);
    fixture.componentRef.setInput('files', files);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const chips = el.querySelectorAll('[data-testid="file-chip"]');
    expect(chips.length).toBe(2);
    expect(chips[0].getAttribute('data-kind')).toBe('code');
    expect(chips[0].textContent).toContain('architecture-notes.md');
    expect(chips[0].textContent).toContain('14.2 KB');
    expect(chips[1].getAttribute('data-kind')).toBe('image');
    expect(chips[1].textContent).toContain('studio-select.jpg');
    expect(chips[1].textContent).toContain('2.4 MB');

    let removedId = '';
    fixture.componentInstance.remove.subscribe((id) => (removedId = id));
    const removeBtn = el.querySelector('button[aria-label="Remove architecture-notes.md"]') as HTMLButtonElement;
    expect(removeBtn).toBeTruthy();
    removeBtn.click();
    expect(removedId).toBe('f1');
  });

  it('rejects executable extensions, files > 25 MB, and combined messages > 100 MB (L2-032 AC2)', () => {
    for (const ext of ['.exe', '.bat', '.ps1', '.cmd', '.sh', '.dll']) {
      const f = new File(['x'], `bad${ext}`, { type: 'application/octet-stream' });
      expect(tuttiValidateFiles([f], 0)).toContain(ext);
    }

    const oversized = { name: 'big.txt', size: 25 * 1024 * 1024 + 1 } as File;
    expect(tuttiValidateFiles([oversized], 0)).toContain('25 MB');

    const okFile = { name: 'part.txt', size: 20 * 1024 * 1024 } as File;
    expect(tuttiValidateFiles([okFile], 85 * 1024 * 1024)).toContain('100 MB');

    const valid = { name: 'retry.ts', size: 1024 } as File;
    expect(tuttiValidateFiles([valid], 0)).toBeNull();
  });
});
