// ADR-0098 property tests of the built-in chat on the real es data: never repeats a line, never a dead end, always answers
// within bounds, never crashes on random Unicode.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { CHAT, seededRng } from '@lw/core';
import { ChatEngine, type PackChat } from '@lw/core/tutor';
import { pack } from '../src/index';

let data: PackChat;
const learnerLine = fc.oneof(
  fc.string({ maxLength: 120 }),
  fc.string({ unit: 'binary', maxLength: 80 }),
  fc.constantFrom('Hola', 'Me llamo Pedro', 'Vivo en Berlín', 'Me gusta la música', 'No me gusta el fútbol', '¿Y tú?', 'Mañana voy al mercado', 'Gracias', 'Estoy cansado', 'No sé', 'Sí', 'No', 'Tengo un perro', '¿Cómo te llamas?', 'Adiós', 'Ayer vi una película', ''),
);

describe('chat engine properties (es)', () => {
  it('holds on random learner lines', { timeout: 60_000 }, async () => {
    data = await pack.chat!.load();
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 9999 }), fc.array(learnerLine, { minLength: 1, maxLength: 45 }), (seed, lines) => {
        const e = new ChatEngine(data, pack.text, seededRng(seed));
        const said = new Set<string>();
        const start = e.say();
        expect(start.length).toBeGreaterThan(0);
        for (const l of start) said.add(l.text);
        for (const line of lines) {
          if (e.ended) break;
          const r = e.hear(line);
          if (r.kind !== 'said') continue; // an empty line is ignored
          const t = r.turn;
          expect(t.lines.length).toBeGreaterThan(0);
          expect(t.lines.length).toBeLessThanOrEqual(CHAT.maxPartnerLines);
          for (const x of t.lines) {
            expect(x.text.length).toBeLessThanOrEqual(CHAT.maxLineChars);
            expect(x.text).not.toMatch(/\{\w+\}/);
            // an honest "did not understand" that quotes the learner may repeat the quote, never the prepared line twice
            if (t.kind !== 'echo') expect(said.has(x.text), `repeat: ${x.text}`).toBe(false);
            said.add(x.text);
          }
          // no dead end: unless the chat ended, the partner closes the turn with a question
          // (the check-in of ADR-0105 round 2 ends with an invitation to tell more, not with a question mark)
          if (!t.ended && t.careId !== 'check') expect(t.lines.at(-1)!.text).toMatch(/[?？]\s*$/);
        }
      }),
      { numRuns: 150 },
    );
  });
  it('never crashes on a hostile line', () => {
    const e = new ChatEngine(data, pack.text, seededRng(1));
    e.say();
    for (const s of ['\u0000', '😀'.repeat(400), '\u202e\u200b', 'a'.repeat(5000), '<script>alert(1)</script>', '{name}{place}{word}', '$&$1$`']) expect(() => e.hear(s)).not.toThrow();
  });
});
