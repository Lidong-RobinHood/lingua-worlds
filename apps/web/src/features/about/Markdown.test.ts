import { describe, expect, it } from 'vitest';
import { mdBlocks } from './Markdown';

describe('credits text blocks (About shows formatted text, not raw Markdown)', () => {
  it('splits headings, paragraphs and lists; the page title can be dropped', () => {
    const md = '# Credits\n\n## Voices\n- **A** one\n- two\n  wrapped\n\nA paragraph\nover two lines.\n\n## Art\nText.';
    expect(mdBlocks(md, true)).toEqual([
      { kind: 'h', level: 2, text: 'Voices' },
      { kind: 'ul', items: ['**A** one', 'two wrapped'] },
      { kind: 'p', text: 'A paragraph over two lines.' },
      { kind: 'h', level: 2, text: 'Art' },
      { kind: 'p', text: 'Text.' },
    ]);
    expect(mdBlocks(md)[0]).toEqual({ kind: 'h', level: 1, text: 'Credits' });
  });
  it('a list directly after a paragraph starts its own block', () => {
    expect(mdBlocks('Intro line\n- a\n- b\nAfter')).toEqual([
      { kind: 'p', text: 'Intro line' },
      { kind: 'ul', items: ['a', 'b'] },
      { kind: 'p', text: 'After' },
    ]);
  });
});
