// Traces to: L2-051
import { parseMarkdownBlocks } from './markdown-renderer';

describe('markdown-renderer (XSS-safe block parser)', () => {
  it('parses headings, checklists, tables, code fences, and relative doc links', () => {
    const md = [
      '# 001 — Sample Title',
      '',
      'See [L2](../specs/L2.md) and [GitHub](https://github.com/QuinntyneBrown/tutti-hq).',
      '',
      '- [x] Completed step',
      '- [ ] Pending step',
      '',
      '| Key | Value |',
      '| --- | --- |',
      '| Status | `Open` |',
      '',
      '```ts',
      'const x = 1;',
      '```',
    ].join('\n');

    const blocks = parseMarkdownBlocks(md);
    expect(blocks[0].kind).toBe('heading');
    expect(blocks[1].kind).toBe('paragraph');
    if (blocks[1].kind === 'paragraph') {
      const links = blocks[1].spans.filter((s) => s.kind === 'link');
      expect(links.length).toBe(2);
      expect(links[0]).toEqual({ kind: 'link', text: 'L2', href: '../specs/L2.md', isRelativeDoc: true, isExternal: false });
      expect(links[1]).toEqual({ kind: 'link', text: 'GitHub', href: 'https://github.com/QuinntyneBrown/tutti-hq', isRelativeDoc: false, isExternal: true });
    }
    expect(blocks[2].kind).toBe('checklist');
    if (blocks[2].kind === 'checklist') {
      expect(blocks[2].items.length).toBe(2);
      expect(blocks[2].items[0].checked).toBe(true);
      expect(blocks[2].items[1].checked).toBe(false);
    }
    expect(blocks[3].kind).toBe('table');
    expect(blocks[4].kind).toBe('code');
  });

  it('neutralizes javascript: links and leaves raw HTML as plain text', () => {
    const md = '<script>alert(1)</script> [click](javascript:alert(1))';
    const blocks = parseMarkdownBlocks(md);
    expect(blocks.length).toBe(1);
    expect(blocks[0].kind).toBe('paragraph');
    if (blocks[0].kind === 'paragraph') {
      expect(blocks[0].spans.some((s) => s.kind === 'link')).toBe(false);
      expect(blocks[0].spans.map((s) => s.text).join('')).toContain('<script>alert(1)</script>');
    }
  });
});
