// ADR-0101 / ADR-0107 Library tab (UI_SPEC §3.17a, poster look): a card whose picture is a shelf of solid books, one per word topic (and one per grammar level),
// each filled as far as its words are known. The tapped book comes forward; below it its words as chips (learned solid,
// new dashed); a tapped word is said in a real sentence with the word marked, one link to its page. One search over
// words AND grammar. The old list (levels, quiz, tests, can-do) is one row away. Read-only; nothing here writes evidence.
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildShelfIndex, grammarBooks, grammarChip, grammarShort, isLearned, searchShelf, topicName, wordBooks, wordSpan } from '@lw/core';
import type { PackLibrary, ShelfBook, ShelfEntry, UnitMasteryState } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { InfoButton } from '../../ui/components/InfoButton';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { useTShelf } from '../shelf/useTShelf';
import { loadCorner, learnerLevelIndex } from './corner/cornerData';
import { pickGloss, practiceContexts } from './useLibrary';
import '../../ui/worlds/poster.css';
import './shelf.css';

const STEP = 24;
const enc = encodeURIComponent;
/** the last book opened, kept while the app runs (a word's page and Back return to the same book) */
const last: { id?: string; kind?: 'words' | 'grammar' } = {};

interface Picked {
  kind: 'word' | 'grammar';
  id: string;
}
interface Said {
  text: string;
  span?: [number, number] | undefined;
  gloss?: { lang: string; text: string } | undefined;
  clip?: string | undefined;
}

export interface ShelfProps {
  entry: PackEntry;
  lib: PackLibrary;
  statuses: Map<string, UnitMasteryState>;
  order: string[];
}

export function Shelf({ entry, lib, statuses, order }: ShelfProps) {
  const s = useServices();
  const nav = useNav();
  const ts = useTShelf();
  const { t, lang: ui } = useI18n();
  const { langs } = useProfile();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const bcp = pack.manifest.bcp47;
  const display = (x: string) => pack.text.typography.display(x);
  const [kind, setKind] = useState<'words' | 'grammar'>(last.kind ?? 'words');
  const books = useMemo(() => (kind === 'words' ? wordBooks(lib, statuses) : grammarBooks(lib, statuses)), [lib, statuses, kind]);
  const [sel, setSel] = useState<string | undefined>(last.id);
  const book = books.find((b) => b.id === sel) ?? books[0];
  const [shown, setShown] = useState(STEP);
  const [picked, setPicked] = useState<Picked>();
  const [said, setSaid] = useState<Said | undefined | null>();
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const [index, setIndex] = useState<ShelfEntry[]>();
  const [more, setMore] = useState(STEP);
  const [readable, setReadable] = useState<number>();
  const searchRef = useRef<HTMLInputElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);
  const words = useMemo(() => new Map(lib.words.map((w) => [w.id, w])), [lib]);
  const gram = useMemo(() => new Map(lib.grammar.map((g) => [g.id, g])), [lib]);
  const maxTotal = Math.max(1, ...books.map((b) => b.total));

  // the number of texts that fit the learner: the corner's articles at their level or the easiest one (loaded after the shelf is up)
  useEffect(() => {
    let live = true;
    void loadCorner(entry)?.then(
      (c) => {
        if (!live) return;
        const ix = pack.manifest.levels.map((l) => l.label);
        const own = learnerLevelIndex(pack.manifest.levels, langs.find((l) => l.lang === lang)?.selfRatedLevel);
        const at = c.articles.map((a) => ix.indexOf(a.level)).filter((i) => i >= 0);
        const cap = Math.max(own ?? 0, Math.min(...at));
        setReadable(at.filter((i) => i <= cap).length);
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [entry, pack, lang, langs]);

  // the search index is built on the first search (the romaniser, when the pack has one, loads with it)
  useEffect(() => {
    if (!searching || index) return;
    let live = true;
    void (async () => {
      let rom: ((r: string) => string | undefined) | undefined;
      try {
        const r = await pack.romanisation?.load();
        if (r) rom = (x) => r.romanise(x);
      } catch {
        rom = undefined;
      }
      if (live) setIndex(buildShelfIndex(lib, display, rom));
    })();
    return () => {
      live = false;
    };
  }, [searching, index, lib, pack]);
  useEffect(() => {
    if (searching) searchRef.current?.focus();
  }, [searching]);
  const hits = useMemo(() => (index && q.trim() ? searchShelf(index, q) : []), [index, q]);

  // two entries with the same spelling (an interjection and its noun) carry their meaning, so that no chip looks doubled
  const twins = useMemo(() => {
    const seen = new Map<string, number>();
    const ids = searching ? hits.map((h) => h.id) : (book?.ids ?? []);
    for (const id of ids) {
      const l = words.get(id)?.lemma;
      if (l) seen.set(l, (seen.get(l) ?? 0) + 1);
    }
    return new Set([...seen].filter(([, n]) => n > 1).map(([l]) => l));
  }, [searching, hits, book, words]);

  const pickBook = (b: ShelfBook) => {
    last.id = b.id;
    last.kind = b.kind;
    setSel(b.id);
    setShown(STEP);
    setPicked(undefined);
    setSaid(undefined);
  };
  const switchKind = (k: 'words' | 'grammar') => {
    last.kind = k;
    last.id = undefined;
    setKind(k);
    setSel(undefined);
    setShown(STEP);
    setPicked(undefined);
    setSaid(undefined);
  };
  // a tapped word or pattern: said in a real sentence of the course (its recording), the word marked, with its meaning
  const pick = async (p: Picked) => {
    setPicked(p);
    setSaid(undefined);
    s.clips.stop();
    const g = p.kind === 'grammar' ? gram.get(p.id) : undefined;
    const w = p.kind === 'word' ? words.get(p.id) : undefined;
    try {
      const ctx = await practiceContexts(s, lang, p.id, 6);
      const c = ctx.find((x) => x.audio && s.clips.has(lang, x.audio.clipHash)) ?? ctx[0];
      if (c) {
        const hash = c.audio && s.clips.has(lang, c.audio.clipHash) ? c.audio.clipHash : undefined;
        setSaid({ text: c.text, span: w ? wordSpan(c.text, w.lemma, c.json) : undefined, gloss: pickGloss(c.gloss, order), clip: hash });
        if (hash) void s.clips.play(lang, hash);
      } else if (g?.example) setSaid({ text: g.example, gloss: pickGloss(g.exampleGloss, order) });
      else setSaid(null);
    } catch {
      setSaid(null);
    }
  };
  // the sentence panel comes into view once it has its content (it sits under the chips, above the tab bar)
  useEffect(() => {
    if (said !== undefined) sayRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [said]);
  const replay = () => said?.clip && void s.clips.play(lang, said.clip);

  const chip = (e: { kind: 'word' | 'grammar'; id: string }, key?: string) => {
    const w = e.kind === 'word' ? words.get(e.id) : undefined;
    const g = e.kind === 'grammar' ? gram.get(e.id) : undefined;
    if (!w && !g) return null;
    const learned = isLearned(statuses.get(e.id));
    return (
      <button key={key ?? e.id} type="button" className={`sh-chip${learned ? '' : ' sh-chip--new'}`} aria-pressed={picked?.id === e.id} data-testid="shelf-chip" data-id={e.id} data-learned={learned ? '1' : '0'} onClick={() => void pick(e)}>
        {w ? (
          <span lang={bcp}>
            {display(w.lemma)}
            {w.reading && <span className="sh-rd">{w.reading}</span>}
            {twins.has(w.lemma) && <span className="sh-rd" lang={order[0]}>{pickGloss(w.gloss, order)?.text}</span>}
          </span>
        ) : (
          <span lang={bcp}>{grammarChip(g!.form, g!.example)}</span>
        )}
      </button>
    );
  };

  const detail = (p: Picked) => nav.go(`/library/${enc(lang)}/${p.kind}/${enc(p.id)}`);
  const sayPanel = (
    <div className="poster-card sh-say" ref={sayRef} aria-live="polite" data-testid="shelf-say">
      {!picked || said === undefined ? (
        <p className="poster-quiet">{ts('shelf.tap')}</p>
      ) : (
        <>
          {picked.kind === 'word' && words.get(picked.id) && (
            <p className="sh-mean">
              <strong lang={bcp}>{display(words.get(picked.id)!.lemma)}</strong>
              {(() => {
                const m = pickGloss(words.get(picked.id)!.gloss, order);
                return m ? <span lang={m.lang}> · {m.text}</span> : null;
              })()}
            </p>
          )}
          {picked.kind === 'grammar' && gram.get(picked.id) && (
            <p className="sh-mean">
              <strong lang={bcp}>{grammarChip(gram.get(picked.id)!.form, gram.get(picked.id)!.example)}</strong>
              {(() => {
                const m = grammarShort(gram.get(picked.id)!, lib, order);
                return m.lang ? <span lang={m.lang}> · {m.text}</span> : null;
              })()}
            </p>
          )}
          {said ? (
            <>
              <p className="tl sh-sentence" lang={bcp}>
                {said.span ? (
                  <>
                    {display(said.text.slice(0, said.span[0]))}
                    <mark className="mark">{display(said.text.slice(said.span[0], said.span[1]))}</mark>
                    {display(said.text.slice(said.span[1]))}
                  </>
                ) : (
                  display(said.text)
                )}
              </p>
              {said.gloss && (
                <p className="poster-quiet" lang={said.gloss.lang}>
                  {said.gloss.text}
                </p>
              )}
            </>
          ) : (
            <p className="poster-quiet">{ts('shelf.noSentence')}</p>
          )}
          <div className="row">
            {said?.clip && (
              <button type="button" className="btn" onClick={replay} aria-label={`${ts('shelf.listen')}`}>
                ▶ {ts('shelf.listen')}
              </button>
            )}
            <button type="button" className="linkbtn" onClick={() => detail(picked)} data-testid="shelf-detail">
              {ts('shelf.details')} ›
            </button>
          </div>
        </>
      )}
    </div>
  );

  const nameOf = (b: ShelfBook) => (b.kind === 'words' ? topicName(b.label, lib, order) : { text: ts('shelf.level', { level: b.label }), lang: ui });
  const list = `/library/${enc(lang)}?view=list`;
  const search = (
    <div className="stack">
      {q.trim() && index && hits.length === 0 && <p className="poster-quiet">{ts('shelf.noResults', { q: q.trim() })}</p>}
      <div className="sh-chips" data-testid="shelf-hits">
        {hits.slice(0, more).map((h) => chip(h, `${h.kind}:${h.id}`))}
      </div>
      {hits.length > more && (
        <button type="button" className="btn" onClick={() => setMore((n) => n + STEP)}>
          {ts('shelf.showMore', { n: hits.length - more })}
        </button>
      )}
      {picked && sayPanel}
    </div>
  );

  return (
    <Screen title={ts('shelf.libTitle')} skin={pack.world?.id} hub>
      <div className="poster-page sh-page" data-testid="library-shelf">
        <div className="sh-bar">
          {!searching && (
            <div role="group" aria-label={ts('shelf.books')} className="sh-kinds">
              {(['words', 'grammar'] as const).map((k) => (
                <button key={k} type="button" className="sh-kind" aria-pressed={kind === k} data-testid={`shelf-kind-${k}`} onClick={() => switchKind(k)}>
                  {ts(k === 'words' ? 'shelf.words' : 'shelf.grammar')}
                </button>
              ))}
            </div>
          )}
          {searching && (
            <label className="sh-search">
              <span className="sr-only">{ts('shelf.search')}</span>
              <input ref={searchRef} type="search" value={q} placeholder={ts('shelf.searchHint')} autoComplete="off" spellCheck={false} data-testid="shelf-search" onChange={(e) => (setQ(e.target.value), setMore(STEP))} />
            </label>
          )}
          <button type="button" className="btn sh-searchbtn" aria-pressed={searching} data-testid="shelf-search-btn" onClick={() => (setSearching((x) => !x), setQ(''), setPicked(undefined), setSaid(undefined))}>
            {searching ? ts('shelf.searchClose') : ts('shelf.search')}
          </button>
        </div>
        {searching ? (
          search
        ) : (
          <>
            <div className="poster-card sh-card">
              <div className="poster-window sh-shelf" role="group" aria-label={ts('shelf.books')} data-testid="shelf" data-depth="3d">
                {books.map((b) => {
                  const nm = nameOf(b);
                  return (
                    <button key={b.id} type="button" className="sh-book" style={{ height: `${150 + Math.round((20 * b.total) / maxTotal)}px` }} aria-pressed={b === book} aria-label={ts('shelf.book', { name: nm.text, n: b.learned, total: b.total })} data-testid="shelf-book" data-id={b.id} onClick={() => pickBook(b)}>
                      <i style={{ height: `${(100 * b.learned) / b.total}%` }} />
                      <b lang={nm.lang}>{nm.text}</b>
                    </button>
                  );
                })}
              </div>
              {book && (
                <div className="poster-head sh-head">
                  <h2 className="poster-title" lang={nameOf(book).lang}>{nameOf(book).text}</h2>
                  <div className="poster-count">
                    <span data-testid="shelf-count">{ts('shelf.learned', { n: book.learned, total: book.total })}</span>
                    <InfoButton about={ts('shelf.info')} testId="shelf-info">
                      <p>{ts('shelf.infoBody')}</p>
                    </InfoButton>
                  </div>
                </div>
              )}
            </div>
            {book && (
              <section className="sh-panel stack" aria-label={nameOf(book).text}>
                <div className="sh-chips" data-testid="shelf-chips">
                  {book.ids.slice(0, shown).map((id) => chip({ kind: book.kind === 'words' ? 'word' : 'grammar', id }))}
                </div>
                {book.ids.length > shown && (
                  <button type="button" className="btn" data-testid="shelf-more" onClick={() => setShown((n) => n + STEP)}>
                    {ts('shelf.showMore', { n: book.ids.length - shown })}
                  </button>
                )}
                {sayPanel}
              </section>
            )}
          </>
        )}
        <div className="sh-rows">
          {pack.corner && (
            <button type="button" className="poster-row" data-testid="shelf-read" onClick={() => nav.go(`/library/${enc(lang)}/corner`)}>
              {ts('shelf.read')}
              {readable !== undefined && readable > 0 && <span>{ts('shelf.readSub', { n: readable })}</span>}
            </button>
          )}
          <button type="button" className="poster-row" data-testid="shelf-levels" onClick={() => nav.go(list)}>
            {ts('shelf.rowLevels')}
            <span>{ts('shelf.rowLevelsSub')}</span>
          </button>
          <button type="button" className="poster-row" onClick={() => nav.go(`${list}&tab=cando`)}>
            {ts('shelf.rowCando')}
          </button>
          <button type="button" className="poster-row" onClick={() => nav.go(`/mistakes/${enc(lang)}`)}>
            {t('tile.mistakes')}
          </button>
          {pack.scriptCourse && (
            <button type="button" className="poster-row" data-testid="lib-script-link" onClick={() => nav.go(`/script/${enc(lang)}`)}>
              {t('script.libraryLink')}
            </button>
          )}
        </div>
      </div>
    </Screen>
  );
}
