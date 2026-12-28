/**
 * Pure, XSS-safe Markdown parser returning structured blocks and inline spans
 * for rendering purely via Angular template interpolation (zero innerHTML).
 */
export type InlineSpan =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'link'; text: string; href: string; isRelativeDoc: boolean; isExternal: boolean };

export type MarkdownBlock =
  | { kind: 'heading'; level: number; spans: InlineSpan[] }
  | { kind: 'paragraph'; spans: InlineSpan[] }
  | { kind: 'code'; language: string; text: string }
  | { kind: 'list'; ordered: boolean; items: InlineSpan[][] }
  | { kind: 'checklist'; items: { checked: boolean; spans: InlineSpan[] }[] }
  | { kind: 'table'; headers: InlineSpan[][]; rows: InlineSpan[][][] }
  | { kind: 'blockquote'; spans: InlineSpan[] }
  | { kind: 'hr' };

export function parseInlineSpans(raw: string): InlineSpan[] {
  const spans: InlineSpan[] = [];
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ kind: 'text', text: raw.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      spans.push({ kind: 'code', text: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      spans.push({ kind: 'bold', text: token.slice(2, -2) });
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const text = linkMatch[1];
        const href = linkMatch[2].trim();
        const safeExternal = /^https?:\/\//i.test(href);
        const isDangerous = /^(javascript|data|vbscript):/i.test(href);
        const isRelativeDoc =
          !safeExternal
          && !isDangerous
          && !href.startsWith('#')
          && !href.startsWith('/')
          && /\.md(?:#[^#]*)?(?:\?[^?]*)?$/i.test(href);

        if (isDangerous) {
          spans.push({ kind: 'text', text });
        } else if (safeExternal || isRelativeDoc) {
          spans.push({ kind: 'link', text, href, isRelativeDoc, isExternal: safeExternal });
        } else {
          spans.push({ kind: 'text', text });
        }
      } else {
        spans.push({ kind: 'text', text: token });
      }
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < raw.length) {
    spans.push({ kind: 'text', text: raw.slice(lastIndex) });
  }

  return spans;
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = (markdown ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i++;
      continue;
    }

    // Fenced code block
    const fence = /^(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      const marker = fence[1][0];
      const minLen = fence[1].length;
      const language = fence[2].trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length) {
        const endMatch = /^(`{3,}|~{3,})\s*$/.exec(lines[i].trim());
        if (endMatch && endMatch[1][0] === marker && endMatch[1].length >= minLen) {
          i++;
          break;
        }
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({ kind: 'code', language, text: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(?:---|\*\*\*|___)$/.test(line)) {
      blocks.push({ kind: 'hr' });
      i++;
      continue;
    }

    // Heading
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({ kind: 'heading', level: heading[1].length, spans: parseInlineSpans(heading[2].trim()) });
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ kind: 'blockquote', spans: parseInlineSpans(quoteLines.join(' ')) });
      continue;
    }

    // Table
    if (line.startsWith('|') && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())) {
      const headerCells = splitTableRow(line);
      i += 2; // skip separator
      const rows: InlineSpan[][][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i].trim()).map(parseInlineSpans));
        i++;
      }
      blocks.push({
        kind: 'table',
        headers: headerCells.map(parseInlineSpans),
        rows,
      });
      continue;
    }

    // Checklist
    if (/^[-*]\s+\[[ xX]\]\s+/.test(line)) {
      const items: { checked: boolean; spans: InlineSpan[] }[] = [];
      while (i < lines.length) {
        const cb = /^[-*]\s+\[([ xX])\]\s+(.*)$/.exec(lines[i].trim());
        if (!cb) break;
        items.push({ checked: cb[1].toLowerCase() === 'x', spans: parseInlineSpans(cb[2]) });
        i++;
      }
      blocks.push({ kind: 'checklist', items });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items: InlineSpan[][] = [];
      while (i < lines.length) {
        const li = /^[-*]\s+(.*)$/.exec(lines[i].trim());
        if (!li || /^\[[ xX]\]\s+/.test(li[1])) break;
        items.push(parseInlineSpans(li[1]));
        i++;
      }
      blocks.push({ kind: 'list', ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: InlineSpan[][] = [];
      while (i < lines.length) {
        const li = /^\d+\.\s+(.*)$/.exec(lines[i].trim());
        if (!li) break;
        items.push(parseInlineSpans(li[1]));
        i++;
      }
      blocks.push({ kind: 'list', ordered: true, items });
      continue;
    }

    // Paragraph (join consecutive non-special lines)
    const pLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur
        || /^(#{1,6})\s+/.test(cur)
        || /^(`{3,}|~{3,})/.test(cur)
        || cur.startsWith('>')
        || cur.startsWith('|')
        || /^[-*]\s+/.test(cur)
        || /^\d+\.\s+/.test(cur)
        || /^(?:---|\*\*\*|___)$/.test(cur)
      ) {
        break;
      }
      pLines.push(cur);
      i++;
    }
    blocks.push({ kind: 'paragraph', spans: parseInlineSpans(pLines.join(' ')) });
  }

  return blocks;
}

function splitTableRow(line: string): string[] {
  return line
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}
