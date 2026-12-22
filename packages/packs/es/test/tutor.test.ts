// ADR-0093: the built-in partner's dialogues for this pack: schema, graph check, content rules and a learner-line table.
import { describe, expect, it } from 'vitest';
import journey from '../content/journey/journey.json';
import { DialogueRunner, IntentMatcher, checkDialogue } from '@lw/core/tutor';
import { packDialoguesSchema } from '@lw/core/tutor-schema';
import { pack } from '../src/index';

const matcher = new IntentMatcher(pack.text);
const load = async () => (await pack.dialogues!.load()).dialogues;
const placeIds = new Set(JSON.stringify(journey).match(/"id":\s*"([^"]+\.place\.[^"]+)"/g)?.map((s) => s.replace(/.*"([^"]+)"$/, '$1')) ?? []);

describe('dialogues (es)', () => {
  it('validates against the schema, has six dialogues and honest provenance', async () => {
    const raw = await pack.dialogues!.load();
    expect(packDialoguesSchema.safeParse(raw).success).toBe(true);
    expect(raw.dialogues).toHaveLength(6);
    for (const d of raw.dialogues) {
      expect(d.review).toBe('unreviewed');
      expect(d.provenance.generator).toBe('claude-code');
      expect(d.id.startsWith('es.dlg.')).toBe(true);
      expect(placeIds.size === 0 || placeIds.has(d.placeId)).toBe(true);
    }
  });

  it('every dialogue passes the graph check (reachable, can finish, forms match their own intent only)', async () => {
    const bad = (await load()).flatMap((d) => checkDialogue(d, matcher, ['en', 'de', 'zh']));
    expect(bad).toEqual([]);
  });

  it('learner-line table', async () => {
    const ds = await load();
    const run = (id: string, line: string) => new DialogueRunner(ds.find((d) => d.id === id)!, matcher).submit(line);
    for (const [id, line, kind, intent] of TABLE) {
      const r = run(id, line) as { kind: string; intentId?: string };
      expect(r.kind, `${id}: ${line}`).toBe(kind);
      if (intent) expect(r.intentId, `${id}: ${line}`).toBe(intent);
    }
  });

  it('plays a whole dialogue with a mistake and an off-topic line, no help needed afterwards', async () => {
    const ds = await load();
    const d = ds.find((x) => x.id === PLAY.id)!;
    const r = new DialogueRunner(d, matcher);
    for (const line of PLAY.lines) expect(['again', 'hint', 'confirm', 'advance']).toContain(r.submit(line).kind);
    for (let guard = 0; !r.ended && guard < 40; guard += 1) r.submit(r.node.intents[0]!.accepts[0]!);
    expect(r.ended).toBe(true);
    const rep = r.report();
    expect(rep.goalReached).toBe(true);
    expect(rep.notes.length).toBeLessThanOrEqual(3);
  });
});

// [dialogue, learner line, reply kind, intent]: good, typo, wrong word order, off-topic, other variety / register
const TABLE: [string, string, string, string?][] = [["es.dlg.mercado-fruta", "Un kilo de naranjas, por favor.", "advance", "oranges"], ["es.dlg.mercado-fruta", "Un kilo de narnajas por favor", "advance", "oranges"], ["es.dlg.mercado-fruta", "Un kilo naranjas de por favor", "advance", "oranges"], ["es.dlg.mercado-fruta", "Me gusta el fútbol", "again"], ["es.dlg.tarragona-entradas", "Dos entradas, por favor.", "advance", "tickets"], ["es.dlg.tarragona-entradas", "Dos boletos, por favor", "advance", "tickets"], ["es.dlg.tarragona-entradas", "Dos billetes por favor", "advance", "tickets"], ["es.dlg.tarragona-entradas", "Me llamo Ana", "again"], ["es.dlg.cancun-excursion", "Buenas tardes, queremos informacion sobre la excursion a Chichen Itza", "advance", "ask-tour"], ["es.dlg.cancun-excursion", "Buenas tardes, quiero informes de la excursión a Chichén Itzá", "advance", "ask-tour"]];
const PLAY = {"id": "es.dlg.mercado-fruta", "lines": ["Me gusta el fútbol", "Un kilo de narnajas por favor"]};
