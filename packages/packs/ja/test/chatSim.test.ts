import { it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

it('sim', async () => {
  const data = await pack.chat!.load();
  const e = new ChatEngine(data, pack.text, seededRng(7));
  const out: string[] = [];
  out.push('P: ' + e.say().map((l) => l.text).join(' / '));
  for (const l of (process.env.LINES ?? '').split('|')) {
    if (!l) continue;
    const r = e.hear(l);
    out.push('L: ' + l);
    out.push('P: ' + (r.kind === 'said' ? `[${r.turn.kind}] ` + r.turn.lines.map((x) => x.text).join(' / ') : r.kind));
  }
  console.log(out.join('\n'));
});
