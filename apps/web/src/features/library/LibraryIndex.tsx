// UI_SPEC §3.17a Library home: Grammar | Vocabulary | Can-do, level chips with the pack's own labels, search, real
// per-level counts, and dictionary-style cards with the learner's status. Read-only; nothing here writes evidence.
import { useEffect, useMemo, useState } from 'react';
import { levelCounts, libraryLevelOf, libraryMatches, statusOf } from '@lw/core';
import type { LibraryCanDo, LibraryGrammar, LibraryWord, PackLibrary, UnitMasteryState } from '@lw/core';
import { useServices, type PackEntry } from '../../state/services';
import { useNav } from '../../state/router';
import { LevelBar, ListenButton, StatusBadge } from './parts';
import { languageName, useI18n } from '../../state/i18n';
import { LevelActions } from '../drill/Drill';
import { clusterTitle, grammarTitle, pickGloss, practiceContexts, queryString, useTLib } from './useLibrary';

const TABS = ['grammar', 'words', 'cando'] as const;
type Tab = (typeof TABS)[number];
const PAGE = 60;

export interface IndexProps {
  entry: PackEntry;
  lib: PackLibrary;
  statuses: Map<string, UnitMasteryState>;
  query: Record<string, string>;
  order: string[];
}

export function LibraryIndex({ entry, lib, statuses, query, order }: IndexProps) {
  const s = useServices();
  const nav = useNav();
  const tLib = useTLib();
  const { t } = useI18n();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const bcp = pack.manifest.bcp47;
  const tab: Tab = (TABS as readonly string[]).includes(query.tab ?? '') ? (query.tab as Tab) : 'grammar';
  const levelLabels = lib.levels.map((l) => l.label);
  const level = query.level && levelLabels.includes(query.level) ? query.level : 'all';
  const group = query.group === 'topic' ? 'topic' : 'band';
  const [q, setQ] = useState(query.q ?? '');
  const [limit, setLimit] = useState(PAGE);
  const [clips, setClips] = useState<Record<string, string>>({});
  const base = `/library/${encodeURIComponent(lang)}`;
  const current = { tab: tab === 'grammar' ? undefined : tab, level: level === 'all' ? undefined : level, q: q.trim() || undefined, group: group === 'band' ? undefined : group, view: 'list' as const };
  const go = (patch: Partial<typeof current>) => {
    setLimit(PAGE);
    nav.go(`${base}${queryString({ ...current, ...patch })}`, { replace: true });
  };
  const openEntry = (kind: 'grammar' | 'word', id: string) => nav.go(`${base}/${kind}/${encodeURIComponent(id)}${queryString(current)}`);
  const searching = q.trim().length > 0;
  const levelOf = (d: number) => libraryLevelOf(d, lib.levels);
  const inLevel = (d: number) => searching || level === 'all' || levelOf(d) === level;
  const display = (x: string) => pack.text.typography.display(x);
  const cefr = (label: string) => {
    const m = pack.manifest.levels.find((l) => l.label === label);
    return m && m.cefrApprox !== m.label ? m.cefrApprox : undefined;
  };

  // a sentence clip per course word for the list's play button (practice contexts only)
  useEffect(() => {
    if (tab !== 'words') return;
    let live = true;
    const ids = lib.words.filter((w) => statuses.has(w.id)).map((w) => w.id);
    void Promise.all(ids.map(async (id) => [id, (await practiceContexts(s, lang, id, 6, false)).find((c) => c.audio && s.clips.has(lang, c.audio.clipHash))?.audio?.clipHash] as const)).then((rows) => {
      if (live) setClips(Object.fromEntries(rows.filter((r): r is readonly [string, string] => !!r[1])));
    });
    return () => {
      live = false;
    };
  }, [s, lib, statuses, lang, tab]);

  const grammar = useMemo(
    () => lib.grammar.filter((g) => inLevel(g.d) && libraryMatches(q, [g.form, g.example, ...Object.values(g.gloss)])),
    [lib, q, level, searching], // inLevel follows level/searching
  );
  const words = useMemo(
    () => lib.words.filter((w) => inLevel(w.d) && libraryMatches(q, [w.lemma, display(w.lemma), w.reading, ...Object.values(w.gloss)])),
    [lib, q, level, searching],
  );
  const canDos = useMemo(() => lib.canDos.filter((c) => inLevel(c.d) && libraryMatches(q, Object.values(c.text))), [lib, q, level, searching]);
  const counts = useMemo(() => levelCounts(tab === 'words' ? lib.words : lib.grammar, lib.levels, statuses), [lib, statuses, tab]);

  const chip = (label: string, text: string, sub?: string) => (
    <button key={label} type="button" className="lib-chip" aria-pressed={level === label} onClick={() => go({ level: label === 'all' ? undefined : label })} data-testid={`lib-level-${label}`}>
      {text}
      {sub && <span className="lib-chip-sub">{tLib('library.levelApprox', { cefr: sub })}</span>}
    </button>
  );

  return (
    <div className="stack lib-view" data-testid="library">
      <div role="group" aria-label={tLib('library.sections')} className="lib-tabs" data-tab={tab}>
        {TABS.map((k) => (
          <button key={k} type="button" className="lib-tab" aria-pressed={tab === k} onClick={() => go({ tab: k === 'grammar' ? undefined : k })} data-testid={`lib-tab-${k}`}>
            {tLib(`library.tab.${k}`)}
          </button>
        ))}
        <span className="lib-tab-ink" aria-hidden="true" />
      </div>
      <label className="lib-search">
        <span className="sr-only">{tLib('library.search')}</span>
        <span aria-hidden="true" className="lib-search-icon">
          ⌕
        </span>
        <input
          type="search"
          value={q}
          placeholder={tLib('library.searchHint')}
          autoComplete="off"
          spellCheck={false}
          data-testid="lib-search"
          onChange={(e) => {
            setQ(e.target.value);
            setLimit(PAGE);
            nav.go(`${base}${queryString({ ...current, q: e.target.value.trim() || undefined })}`, { replace: true });
          }}
        />
        {searching && (
          <button type="button" className="lib-search-clear" aria-label={tLib('library.clear')} onClick={() => (setQ(''), go({ q: undefined }))}>
            ×
          </button>
        )}
      </label>
      <div role="group" aria-label={tLib('library.levels')} className="lib-chips">
        {chip('all', tLib('library.level.all'))}
        {lib.levels.map((l) => chip(l.label, l.label, cefr(l.label)))}
      </div>
      {searching && <p className="muted small">{tLib('library.searchAll')}</p>}

      {!searching && tab !== 'cando' && (
        <div className="card stack lib-levels">
          {/* levels with no items in this section are left out (e.g. a pack whose words start above the first level) */}
          {(level === 'all' ? lib.levels.filter((l) => (counts[l.label]?.total ?? 0) > 0) : lib.levels.filter((l) => l.label === level)).map((l) => (
            <LevelBar key={l.label} label={l.label} count={counts[l.label]!} kind={tab === 'words' ? 'words' : 'grammar'} {...(level === 'all' ? { onSelect: () => go({ level: l.label }) } : {})} />
          ))}
          {/* ADR-0064: practise and test the chosen level (rounds over met units, the level quiz, the level test) */}
          {level === 'all' ? <p className="sr-only">{t('level.pick')}</p> : <LevelActions entry={entry} label={level} levels={lib.levels} from={`/library/${encodeURIComponent(entry.pack.manifest.lang)}?level=${encodeURIComponent(level)}`} />}
        </div>
      )}

      {tab === 'grammar' && <GrammarList items={grammar} lib={lib} statuses={statuses} order={order} bcp={bcp} display={display} limit={limit} levelOf={levelOf} onOpen={(id) => openEntry('grammar', id)} />}
      {tab === 'words' && (
        <>
          <div role="group" aria-label={tLib('library.groupBy')} className="row lib-groupby">
            <span className="muted small">{tLib('library.groupBy')}</span>
            {(['band', 'topic'] as const).map((g) => (
              <button key={g} type="button" className="lib-chip lib-chip--small" aria-pressed={group === g} onClick={() => go({ group: g === 'band' ? undefined : g })}>
                {tLib(`library.group.${g}`)}
              </button>
            ))}
          </div>
          <WordList items={words} lib={lib} statuses={statuses} order={order} bcp={bcp} lang={lang} display={display} limit={limit} group={group} clips={clips} onOpen={(id) => openEntry('word', id)} />
        </>
      )}
      {tab === 'cando' && <CanDoList items={canDos} lib={lib} order={order} levelOf={levelOf} />}
      {(tab === 'grammar' ? grammar.length : tab === 'words' ? words.length : canDos.length) === 0 && (
        <p className="muted" data-testid="lib-empty">
          {tLib('library.noResults', { q: q.trim() })}
        </p>
      )}
      {tab !== 'cando' && (tab === 'grammar' ? grammar.length : words.length) > limit && (
        <button type="button" className="btn btn-wide" onClick={() => setLimit((n) => n + PAGE)}>
          {tLib('library.showMore', { n: (tab === 'grammar' ? grammar.length : words.length) - limit })}
        </button>
      )}
    </div>
  );
}

function groupBy<T>(items: readonly T[], key: (x: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const x of items) {
    const k = key(x);
    const arr = m.get(k);
    if (arr) arr.push(x);
    else m.set(k, [x]);
  }
  return [...m];
}

function GrammarList({ items, lib, statuses, order, bcp, display, limit, levelOf, onOpen }: { items: LibraryGrammar[]; lib: PackLibrary; statuses: Map<string, UnitMasteryState>; order: string[]; bcp: string; display(x: string): string; limit: number; levelOf(d: number): string | undefined; onOpen(id: string): void }) {
  const tLib = useTLib();
  const { lang: ui } = useI18n();
  const cluster = new Map(lib.clusters.map((c) => [c.id, c]));
  const shown = items.slice(0, limit);
  let i = 0;
  return (
    <>
      {groupBy(shown, (g) => levelOf(g.d) ?? '').map(([lvl, inLvl]) => (
        <section key={lvl} className="stack lib-group" aria-labelledby={`lib-lvl-${lvl}`}>
          <h2 id={`lib-lvl-${lvl}`} className="lib-level-heading">
            {lvl}
          </h2>
          {groupBy(inLvl, (g) => g.clusterId).map(([cl, list]) => (
            <div key={cl} className="stack">
              {(() => {
                const ct = clusterTitle(cluster.get(cl), lib.notesLang, order, cl);
                return (
                  <h3 className="lib-cluster" data-testid="lib-cluster">
                    {ct.onlyIn && <span className="small muted">{tLib('library.onlyIn', { lang: languageName(ct.onlyIn, ui) })} </span>}
                    <span lang={ct.lang}>{ct.text}</span>
                  </h3>
                );
              })()}
              <ul className="lib-list">
                {list.map((g) => (
                  <GrammarCard key={g.id} g={g} lib={lib} i={i++} status={statusOf(g.id, statuses)} order={order} bcp={bcp} display={display} onOpen={() => onOpen(g.id)} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

function GrammarCard({ g, lib, i, status, order, bcp, display, onOpen }: { g: LibraryGrammar; lib: PackLibrary; i: number; status: ReturnType<typeof statusOf>; order: string[]; bcp: string; display(x: string): string; onOpen(): void }) {
  const tLib = useTLib();
  const { lang: ui } = useI18n();
  const [open, setOpen] = useState(false);
  const gt = grammarTitle(g, lib, order);
  const tr = pickGloss(g.exampleGloss, order);
  const pid = `lib-prev-${g.id}`;
  return (
    <li className="lib-card" style={{ ['--i' as string]: Math.min(i, 12) }} data-testid="lib-grammar-card" data-id={g.id}>
      <div className="lib-card-row">
        <button type="button" className="lib-card-main" onClick={onOpen}>
          <span className="lib-form" lang={gt.title.lang}>{gt.title.text}</span>
          {gt.sub && (
            <span className="lib-gloss muted" lang={gt.sub.lang}>
              {gt.sub.text}
            </span>
          )}
          {gt.onlyIn && <span className="lib-gloss muted small">{tLib('library.onlyInTag', { lang: languageName(gt.onlyIn, ui) })}</span>}
          <StatusBadge status={status} />
        </button>
        {g.example && (
          <button type="button" className="lib-expand" aria-expanded={open} aria-controls={pid} aria-label={tLib('library.showExample', { name: gt.title.text })} onClick={() => setOpen((o) => !o)}>
            <span aria-hidden="true">⌄</span>
          </button>
        )}
      </div>
      {g.example && (
        <div id={pid} className="lib-preview" data-open={open} hidden={!open}>
          <div className="lib-preview-inner">
            <p className="tl" lang={bcp}>
              {display(g.example)}
            </p>
            {tr && (
              <p className="muted small" data-testid="lib-example-gloss">
                {/* the curriculum's example translations are English only: say so in another app language */}
                {tr.lang !== ui && <span data-testid="lib-only-in">{tLib('library.onlyIn', { lang: languageName(tr.lang, ui) })} </span>}
                <span lang={tr.lang}>{tr.text}</span>
              </p>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function WordList({ items, lib, statuses, order, bcp, lang, display, limit, group, clips, onOpen }: { items: LibraryWord[]; lib: PackLibrary; statuses: Map<string, UnitMasteryState>; order: string[]; bcp: string; lang: string; display(x: string): string; limit: number; group: 'band' | 'topic'; clips: Record<string, string>; onOpen(id: string): void }) {
  const tLib = useTLib();
  const band = new Map(lib.bands.map((b) => [b.id, b]));
  const shown = items.slice(0, limit);
  const head = (k: string) => {
    if (group === 'topic') return <span lang={lib.notesLang}>{k}</span>;
    const b = band.get(k);
    return b ? tLib('library.band', { from: b.rankFrom, to: b.rankTo }) : k;
  };
  let i = 0;
  return (
    <>
      {group === 'band' && <p className="muted small">{tLib('library.bandNote')}</p>}
      {groupBy(shown, (w) => (group === 'topic' ? w.domain : w.band)).map(([k, list]) => (
        <section key={k} className="stack lib-group">
          <h2 className="lib-level-heading">{head(k)}</h2>
          <ul className="lib-list">
            {list.map((w) => {
              const gl = pickGloss(w.gloss, order);
              return (
                <li key={w.id} className="lib-card" style={{ ['--i' as string]: Math.min(i++, 12) }} data-testid="lib-word-card" data-id={w.id}>
                  <div className="lib-card-row">
                    <button type="button" className="lib-card-main" onClick={() => onOpen(w.id)}>
                      <span className="lib-word" lang={bcp}>
                        {display(w.lemma)}
                        {w.reading && <span className="lib-reading">{w.reading}</span>}
                      </span>
                      {gl && (
                        <span className="lib-gloss muted" lang={gl.lang}>
                          {gl.text}
                        </span>
                      )}
                      <StatusBadge status={statusOf(w.id, statuses)} />
                    </button>
                    <ListenButton lang={lang} clipHash={clips[w.id]} label={`${tLib('library.listen')}: ${display(w.lemma)}`} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

function CanDoList({ items, lib, order, levelOf }: { items: LibraryCanDo[]; lib: PackLibrary; order: string[]; levelOf(d: number): string | undefined }) {
  const tLib = useTLib();
  const skill = (k: string) => {
    const key = `library.skill.${k}` as Parameters<typeof tLib>[0];
    const v = tLib(key);
    return v === key ? k : v;
  };
  return (
    <>
      <p className="muted small">{tLib('library.canDoHelp')}</p>
      {groupBy(items, (c) => levelOf(c.d) ?? '').map(([lvl, list]) => (
        <section key={lvl} className="stack lib-group">
          <h2 className="lib-level-heading">{lvl}</h2>
          <ul className="lib-list">
            {list.map((c, i) => {
              const tx = pickGloss(c.text, [...order, lib.notesLang]);
              return (
                <li key={c.id} className="lib-card lib-card--plain" style={{ ['--i' as string]: Math.min(i, 12) }} data-testid="lib-cando">
                  <span className="lib-skill">{skill(c.skill)}</span>
                  {tx && <p lang={tx.lang}>{tx.text}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
