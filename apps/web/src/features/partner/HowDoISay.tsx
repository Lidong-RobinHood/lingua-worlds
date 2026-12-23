// ADR-0093 PhraseFinder, "How do I say…?": the learner writes what they want to say in their own language and gets up to three
// real sentences of the course that say it, with sound and tap-a-word. Nothing is made up (the engine only ever shows sentences
// that exist in the pack). The index builds lazily in short slices the first time (measured on the full Spanish pack in
// docs/progress.md), with progress shown, so the screen never freezes; later visits reuse it while the app stays open.
import { useEffect, useRef, useState } from 'react';
import { isContentUnavailable, unitOfContextId } from '@lw/core';
import type { SentenceIndex, SentenceRow } from '@lw/core/tutor';
import { NeedsInternet } from '../../ui/components/NeedsInternet';
import { Screen } from '../../ui/components/Screen';
import { ListenButtons } from '../../ui/components/Kit';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { supportLangFor } from '../ai/context';
import { TapText } from '../session/TapText';
import { useTPartner } from './useTPartner';
import './partner.css';

// ADR-0097: the index lives only while the screen is open (the hosted search file is read into memory, indexed in slices and
// dropped; the index keeps compact numbers only), so a phone never holds all sentences for this screen.
const indexes = new Map<string, Promise<SentenceIndex>>();

export function HowDoISay() {
  const s = useServices();
  const nav = useNav();
  const tp = useTPartner();
  const { lang: uiLang } = useI18n();
  const { currentLang } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === currentLang);
  if (!entry) {
    return (
      <Screen title={tp('partner.find.title')} back={{ label: tp('partner.title'), onClick: () => nav.go('/talk') }}>
        <p>{tp('partner.none')}</p>
      </Screen>
    );
  }
  return <Finder key={entry.pack.manifest.lang + uiLang} entry={entry} uiLang={uiLang} />;
}

function Finder({ entry, uiLang }: { entry: PackEntry; uiLang: string }) {
  const s = useServices();
  const nav = useNav();
  const tp = useTPartner();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const sl = supportLangFor(pack, uiLang);
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState(0);
  const [index, setIndex] = useState<SentenceIndex | undefined>();
  const [hits, setHits] = useState<SentenceRow[] | undefined>();
  const [needsNet, setNeedsNet] = useState(false);
  const abort = useRef({ aborted: false });

  useEffect(() => {
    const flag = { aborted: false };
    abort.current = flag;
    void (async () => {
      await s.clips.prepare?.(lang);
      const key = `${lang}/${sl}`;
      let p = indexes.get(key);
      if (!p) {
        p = (async () => {
          const m = await import('@lw/core/tutor');
          const repo = await s.repos.lang(lang);
          // ADR-0097: the hosted search file of the app language (ids, text and gloss only); without one (a pack bundled
          // whole, tests) the sentences on the device are paged as before
          const cols = await repo.searchColumns(sl);
          const ix = new m.SentenceIndex(pack.text, sl, {
            page: cols
              ? async (after, limit) => {
                  const at = after === undefined ? 0 : cols.ids.lastIndexOf(after) + 1;
                  return cols.ids.slice(at, at + limit).map((id, k) => ({ id, text: cols.text[at + k]!, gloss: { [sl]: cols.gloss[at + k]! }, unitIds: [unitOfContextId(id)], register: '' }));
                }
              : async (after, limit) => (await repo.contextsPage(after, limit)).filter((c) => !c.heldOut).map(toRow),
            byIds: async (ids) => (await repo.contextsByIds(ids)).map(toRow),
          });
          await ix.build({ now: () => s.clock.now().getTime(), yieldNow: () => new Promise<void>((r) => setTimeout(r, 0)), signal: flag, onProgress: (n) => !flag.aborted && setRows(n) });
          return ix;
        })();
        indexes.set(key, p);
        p.catch(() => indexes.delete(key));
      }
      const ix = await p;
      if (!flag.aborted) setIndex(ix);
    })().catch((e) => {
      if (!flag.aborted && isContentUnavailable(e)) setNeedsNet(true);
    });
    return () => {
      flag.aborted = true;
      indexes.delete(`${lang}/${sl}`); // dropped when the screen closes
    };
  }, [s, lang, sl, pack]);

  async function find() {
    if (!index || !query.trim()) return;
    try {
      setHits((await index.find(query.trim())).map((h) => h.row));
    } catch (e) {
      if (!isContentUnavailable(e)) throw e;
      setNeedsNet(true);
    }
  }

  const tl = pack.input?.inputAttrs.lang ?? pack.manifest.bcp47;
  return (
    <Screen title={tp('partner.find.title')} back={{ label: tp('partner.title'), onClick: () => nav.go('/talk') }}>
      <form
        className="partner-find"
        onSubmit={(e) => {
          e.preventDefault();
          void find();
        }}
      >
        <label className="stack">
          <span>{tp('partner.find.label')}</span>
          <input data-testid="find-input" type="text" value={query} onChange={(e) => setQuery(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        </label>
        <button type="submit" className="btn btn-primary btn-study" data-testid="find-go" disabled={!index || !query.trim()}>
          {tp('partner.find.go')}
        </button>
      </form>
      {needsNet && <NeedsInternet />}
      {!index && !needsNet && (
        <p role="status" className="muted small" data-testid="find-preparing">
          {tp('partner.find.preparing', { n: rows })}
        </p>
      )}
      {hits && hits.length === 0 && <p>{tp('partner.find.none')}</p>}
      {hits && hits.length > 0 && (
        <ul className="stack" style={{ listStyle: 'none', padding: 0 }} data-testid="find-results">
          {hits.map((h) => (
            <li key={h.id} className="card stack">
              <TapText entry={entry} id={h.id} text={h.text} gloss={h.gloss} />
              <p className="small muted" lang={sl}>
                {h.gloss[sl] ?? ''}
              </p>
              <ListenButtons clips={s.clips} lang={lang} clipHash={h.audio?.clipHash} />
            </li>
          ))}
          <li className="muted small">{tp('partner.find.note')}</li>
        </ul>
      )}
      <span hidden lang={tl} />
    </Screen>
  );
}

function toRow(c: { id: string; text: string; gloss: Record<string, string>; audio?: { clipHash: string; durMs: number }; unitIds: string[]; register: string }): SentenceRow {
  return { id: c.id, text: c.text, gloss: c.gloss, ...(c.audio ? { audio: { clipHash: c.audio.clipHash, durMs: c.audio.durMs } } : {}), unitIds: c.unitIds, register: c.register };
}
