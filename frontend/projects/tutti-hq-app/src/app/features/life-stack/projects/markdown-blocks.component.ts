import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MarkdownBlock } from './markdown-renderer';

/** Renders parsed MarkdownBlock[] safely via Angular template interpolation (zero innerHTML). */
@Component({
  selector: 'hq-markdown-blocks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hq-md-blocks">
      @for (b of blocks(); track $index) {
        @switch (b.kind) {
          @case ('heading') {
            @if (b.level === 1) {
              <h2 class="hq-md-h1">
                @for (s of b.spans; track $index) {
                  @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                  @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                  @else if (s.kind === 'link') {
                    @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                    @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                  } @else {{{ s.text }}}
                }
              </h2>
            } @else {
              <h3 class="hq-md-h2">
                @for (s of b.spans; track $index) {
                  @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                  @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                  @else if (s.kind === 'link') {
                    @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                    @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                  } @else {{{ s.text }}}
                }
              </h3>
            }
          }
          @case ('paragraph') {
            <p class="hq-md-p">
              @for (s of b.spans; track $index) {
                @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                @else if (s.kind === 'link') {
                  @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                  @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                } @else {{{ s.text }}}
              }
            </p>
          }
          @case ('code') {
            <pre class="hq-md-pre" tabindex="0"><code>{{ b.text }}</code></pre>
          }
          @case ('list') {
            @if (b.ordered) {
              <ol class="hq-md-list">
                @for (item of b.items; track $index) {
                  <li>
                    @for (s of item; track $index) {
                      @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                      @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                      @else if (s.kind === 'link') {
                        @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                        @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                      } @else {{{ s.text }}}
                    }
                  </li>
                }
              </ol>
            } @else {
              <ul class="hq-md-list">
                @for (item of b.items; track $index) {
                  <li>
                    @for (s of item; track $index) {
                      @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                      @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                      @else if (s.kind === 'link') {
                        @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                        @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                      } @else {{{ s.text }}}
                    }
                  </li>
                }
              </ul>
            }
          }
          @case ('checklist') {
            <ul class="hq-md-checks">
              @for (item of b.items; track $index) {
                <li [class.is-checked]="item.checked">
                  <span class="mono">{{ item.checked ? '[x]' : '[ ]' }}</span>
                  <span>
                    @for (s of item.spans; track $index) {
                      @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                      @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                      @else if (s.kind === 'link') {
                        @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                        @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                      } @else {{{ s.text }}}
                    }
                  </span>
                </li>
              }
            </ul>
          }
          @case ('table') {
            <div class="hq-md-table-wrap">
              <table class="hq-md-table">
                <thead>
                  <tr>
                    @for (h of b.headers; track $index) {
                      <th>@for (s of h; track $index) {{{ s.text }}}</th>
                    }
                  </tr>
                </thead>
                <tbody>
                  @for (row of b.rows; track $index) {
                    <tr>
                      @for (cell of row; track $index) {
                        <td>
                          @for (s of cell; track $index) {
                            @if (s.kind === 'code') {<code>{{ s.text }}</code>}
                            @else if (s.kind === 'bold') {<strong>{{ s.text }}</strong>}
                            @else if (s.kind === 'link') {
                              @if (s.isRelativeDoc) {<button type="button" class="hq-md-link" (click)="docOpen.emit(s.href)">{{ s.text }}</button>}
                              @else {<a class="hq-md-link" [href]="s.href" target="_blank" rel="noopener noreferrer">{{ s.text }}</a>}
                            } @else {{{ s.text }}}
                          }
                        </td>
                      }
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
          @case ('blockquote') {
            <blockquote class="hq-md-quote">@for (s of b.spans; track $index) {{{ s.text }}}</blockquote>
          }
          @case ('hr') {
            <hr class="hq-md-hr" />
          }
        }
      }
    </div>
  `,
  styles: `
    .hq-md-blocks { display: flex; flex-direction: column; gap: var(--space-3); font: var(--text-body); line-height: 1.55; }
    .hq-md-h1 { font: var(--text-heading-2); margin: 0; }
    .hq-md-h2 { font: var(--text-heading-3); margin: var(--space-2) 0 0; }
    .hq-md-p { margin: 0; word-break: break-word; }
    .hq-md-pre { margin: 0; padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-bg-canvas); border: var(--border-width-hairline) solid var(--color-border-default); overflow-x: auto; font: var(--text-code); }
    .hq-md-list, .hq-md-checks { margin: 0; padding-left: var(--space-5); display: flex; flex-direction: column; gap: var(--space-1); }
    .hq-md-checks { list-style: none; padding-left: 0; }
    .hq-md-checks li { display: flex; gap: var(--space-2); align-items: baseline; }
    .hq-md-checks li.is-checked { color: var(--color-fg-muted); }
    .hq-md-table-wrap { overflow-x: auto; }
    .hq-md-table { width: 100%; border-collapse: collapse; font: var(--text-caption); }
    .hq-md-table th, .hq-md-table td { padding: var(--space-2); border: var(--border-width-hairline) solid var(--color-border-default); text-align: left; }
    .hq-md-quote { margin: 0; padding: var(--space-2) var(--space-3); border-left: 2px solid var(--color-border-strong); color: var(--color-fg-muted); }
    .hq-md-hr { border: 0; border-top: var(--border-width-hairline) solid var(--color-border-default); margin: var(--space-2) 0; }
    .hq-md-link {
      background: none; border: 0; padding: 0; font: inherit; color: var(--color-accent);
      text-decoration: underline; cursor: pointer;
    }
  `,
})
export class MarkdownBlocksComponent {
  readonly blocks = input.required<MarkdownBlock[]>();
  readonly docOpen = output<string>();
}
