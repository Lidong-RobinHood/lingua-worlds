// A tiny renderer for the project's own CREDITS.md (headings, lists, paragraphs, **bold**, *emphasis*, `code`), so the
// About screen shows formatted text instead of raw Markdown. Not a general Markdown parser: no HTML, links or tables;
// unknown syntax stays as plain text. No dependency (CLAUDE.md "prefer none").
import type { ReactNode } from 'react';

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, k) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={k}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={k}>{part.slice(1, -1)}</code>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={k}>{part.slice(1, -1)}</em>;
    return part;
  });
}

export interface MdBlock {
  kind: 'h' | 'p' | 'ul';
  level?: number;
  text?: string;
  items?: string[];
}

/** Blocks of the text; a top-level `# title` is dropped when `skipTitle` is set (the screen has its own heading). */
export function mdBlocks(md: string, skipTitle = false): MdBlock[] {
  const out: MdBlock[] = [];
  let para: string[] = [];
  let list: string[] | undefined;
  const flush = () => {
    if (para.length) out.push({ kind: 'p', text: para.join(' ') });
    para = [];
    if (list) out.push({ kind: 'ul', items: list });
    list = undefined;
  };
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      if (!(skipTitle && h[1]!.length === 1)) out.push({ kind: 'h', level: h[1]!.length, text: h[2]! });
    } else if (/^\s*[-*]\s+/.test(line)) {
      if (para.length) flush();
      (list ??= []).push(line.replace(/^\s*[-*]\s+/, ''));
    } else if (!line.trim()) flush();
    else if (list && /^\s+/.test(raw)) list[list.length - 1] += ` ${line.trim()}`;
    else {
      if (list) flush();
      para.push(line.trim());
    }
  }
  flush();
  return out;
}

export function Markdown({ text, skipTitle }: { text: string; skipTitle?: boolean }) {
  return (
    <div className="prose">
      {mdBlocks(text, skipTitle).map((b, k) =>
        b.kind === 'h' ? (
          <h3 key={k}>{inline(b.text!)}</h3>
        ) : b.kind === 'ul' ? (
          <ul key={k}>
            {b.items!.map((it, j) => (
              <li key={j}>{inline(it)}</li>
            ))}
          </ul>
        ) : (
          <p key={k}>{inline(b.text!)}</p>
        ),
      )}
    </div>
  );
}
