// UI_SPEC §3.17a Library detail pages: a grammar point or a word with the learner's real status in honest words,
// practice sentences (never held-out ones), links to related entries and one primary action.
import { useEffect, useState } from 'react';
import { libraryLevelOf, statusOf, usedIn, helpLangs, varietyNotesFor } from '@lw/core';
import type { PackVarietyNotes, ContentContextRow, LibraryGrammar, LibraryStatus, LibraryWord, PackLibrary, UnitMasteryState } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices, type PackEntry } from '../../state/services';
import { ListenButton, StatusBadge } from './parts';
import { HookNotes } from '../memory/Hooks';
import { VarietyNotes } from '../../ui/components/VarietyNote';
import { languageName } from '../../state/i18n';
import { HeadInfo } from '../../ui/components/InfoButton';
import { grammarTitle, pickGloss, practiceContexts, useTLib } from './useLibrary';

export interface DetailProps {
  entry: PackEntry;
  lib: PackLibrary;
  statuses: Map<string, UnitMasteryState>;
  order: string[];
  /** list path with the filters, for links back */
  listPath: string;
  queryPart: string;
}

function useContexts(lang: string, id: string, inCourse: boolean): ContentContextRow[] {
  const s = useServices();
  const [rows, setRows] = useState<ContentContextRow[]>([]);
  useEffect(() => {
    if (!inCourse) return;
    let live = true;
    void practiceContexts(s, lang, id).then((r) => live && setRows(r));
    return () => {
      live = false;
      s.clips.stop();
    };
  }, [s, lang, id, inCourse]);
  return rows;
}

function Examples({ rows, entry, order }: { rows: ContentContextRow[]; entry: PackEntry; order: string[] }) {
  const tLib = useTLib();
  if (rows.length === 0) return null;
  const pack = entry.pack;
  return (
    <section className="card stack lib-section" data-testid="lib-contexts">
      <h3>{tLib('library.moreExamples')}</h3>
      <ul className="lib-examples">
        {rows.map((c) => {
          const gl = pickGloss(c.gloss, order);
          return (
            <li key={c.id} className="lib-example">
              <div className="lib-example-row">
                <p className="tl" lang={pack.manifest.bcp47}>
                  {pack.text.typography.display(c.text)}
                </p>
                <ListenButton lang={pack.manifest.lang} clipHash={c.audio?.clipHash} label={`${tLib('library.listen')}: ${pack.text.typography.display(c.text)}`} />
              </div>
              {gl && (
                <p className="muted small" lang={gl.lang}>
                  {gl.text}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function StatusCard({ status, level, cefr }: { status: LibraryStatus; level: string | undefined; cefr: string | undefined }) {
  const tLib = useTLib();
  return (
    <section className="card stack lib-section lib-status-card" data-testid="lib-your-status">
      <HeadInfo title={tLib('library.yourStatus')} level={3} className="" info={<p>{tLib(`library.statusHelp.${status}`)}</p>} />
      <div className="row">
        {level && (
          <span className="lib-chip lib-chip--static">
            {level}
            {cefr && <span className="lib-chip-sub">{tLib('library.levelApprox', { cefr })}</span>}
          </span>
        )}
        <StatusBadge status={status} />
      </div>
    </section>
  );
}

/** One primary action: a normal session for this language (honest: extra practice, not mastery by itself). */
function PracticeAction({ entry, status, d }: { entry: PackEntry; status: LibraryStatus; d: number }) {
  const s = useServices();
  const nav = useNav();
  const tLib = useTLib();
  const { profile } = useProfile();
  const lang = entry.pack.manifest.lang;
  const [scope, setScope] = useState<{ label: string; band: [number, number] } | undefined>();
  useEffect(() => {
    if (!profile || status !== 'new') return;
    let live = true;
    void s.placement.challengeScopes({ profileId: profile.id, lang, manifest: entry.pack.manifest }).then((sc) => {
      if (live) setScope(sc.find((x) => d >= x.band[0] && d < x.band[1]));
    });
    return () => {
      live = false;
    };
  }, [s, profile, lang, entry, status, d]);
  if (!profile || status === 'not-in-course') return null;
  const practise = async () => {
    const prefs = await s.repos.core.getSetting<{ minutes?: number; sound?: string }>(profile.id, 'home');
    nav.go(`/session/new?lang=${encodeURIComponent(lang)}&minutes=${prefs?.minutes ?? 5}&context=home${prefs?.sound === 'off' ? '&sound=off' : ''}`);
  };
  return (
    <div className="stack lib-action" data-testid="lib-action">
      <button type="button" className="btn btn-primary btn-wide" onClick={() => void practise()} data-testid="lib-practice">
        {tLib('library.practice')}
      </button>
      <p className="muted small">{tLib('library.practiceNote', { lang: entry.pack.manifest.displayName.native ?? lang })}</p>
      {scope && (
        <button type="button" className="linkbtn" onClick={() => nav.go(`/challenge/${encodeURIComponent(lang)}/${Math.round(scope.band[0])}-${Math.round(scope.band[1])}`)}>
          {tLib('library.testOut', { level: scope.label })}
        </button>
      )}
    </div>
  );
}

const cefrOf = (entry: PackEntry, label: string | undefined) => {
  const m = entry.pack.manifest.levels.find((l) => l.label === label);
  return m && m.cefrApprox !== m.label ? m.cefrApprox : undefined;
};

function LinkChips({ title, items, statuses, onOpen, lib, order }: { title: string; items: LibraryGrammar[]; statuses: Map<string, UnitMasteryState>; onOpen(id: string): void; lib: PackLibrary; order: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="stack lib-section">
      <h3>{title}</h3>
      <ul className="lib-links">
        {items.map((g) => (
          <li key={g.id}>
            <button type="button" className="lib-link" onClick={() => onOpen(g.id)} data-status={statusOf(g.id, statuses)}>
              <span className="lib-link-dot" aria-hidden="true" />
              {(() => {
                const t = grammarTitle(g, lib, order).title;
                return <span lang={t.lang}>{t.text}</span>;
              })()}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GrammarDetail({ entry, lib, statuses, order, id, queryPart }: DetailProps & { id: string }) {
  const nav = useNav();
  const tLib = useTLib();
  const g = lib.grammar.find((x) => x.id === id);
  const lang = entry.pack.manifest.lang;
  const status = statusOf(id, statuses);
  const rows = useContexts(lang, id, status !== 'not-in-course');
  if (!g) return <p data-testid="lib-not-found">{tLib('library.notFound')}</p>;
  const pack = entry.pack;
  const gt = grammarTitle(g, lib, order);
  const tr = pickGloss(g.exampleGloss, order);
  const level = libraryLevelOf(g.d, lib.levels);
  const byId = new Map(lib.grammar.map((x) => [x.id, x]));
  const open = (gid: string) => nav.go(`/library/${encodeURIComponent(lang)}/grammar/${encodeURIComponent(gid)}${queryPart}`);
  const canDos = lib.canDos.filter((c) => c.grammar.includes(g.id));
  return (
    <article className="stack lib-view lib-detail" data-testid="lib-grammar-detail">
      <header className="card lib-hero">
        <h2 className="lib-hero-title" lang={gt.title.lang}>{gt.title.text}</h2>
        {gt.sub && (
          <p className="lib-hero-gloss" lang={gt.sub.lang}>
            {gt.sub.text}
          </p>
        )}
        {gt.onlyIn && <p className="small muted">{tLib('library.onlyInTag', { lang: languageName(gt.onlyIn, order[0] ?? gt.onlyIn) })}</p>}
        {g.register && <span className="badge">{tLib(`library.register.${g.register}` as Parameters<typeof tLib>[0])}</span>}
      </header>
      {g.example && (
        <section className="card stack lib-section" data-testid="lib-example">
          <h3>{tLib('library.example')}</h3>
          <p className="tl lib-example-main" lang={pack.manifest.bcp47}>
            {pack.text.typography.display(g.example)}
          </p>
          {tr && (
            <p className="muted">
              {order[0] && tr.lang !== order[0] && <span className="small">{tLib('library.onlyIn', { lang: languageName(tr.lang, order[0]) })} </span>}
              <span lang={tr.lang}>{tr.text}</span>
            </p>
          )}
        </section>
      )}
      <Examples rows={rows} entry={entry} order={order} />
      <HookNotes pack={pack} unitId={id} support={order} className="card stack lib-section" />
      <LibVarietyNotes entry={entry} unitId={id} order={order} />
      {(g.error || g.contrast || g.confusedWith) && (
        <section className="card stack lib-section">
          {g.error && (
            <div className="lib-note lib-note--watch">
              <h3>{tLib('library.commonError')}</h3>
              <p lang={lib.notesLang}>{g.error}</p>
            </div>
          )}
          {g.contrast && (
            <div className="lib-note">
              <h3>{tLib('library.contrast')}</h3>
              <p lang={lib.notesLang}>{g.contrast}</p>
            </div>
          )}
          {g.confusedWith && (
            <div className="lib-note">
              <h3>{tLib('library.confusedWith')}</h3>
              <p>{g.confusedWith}</p>
            </div>
          )}
        </section>
      )}
      <LinkChips title={tLib('library.prereqs')} items={g.prereqs.map((p) => byId.get(p)).filter((x): x is LibraryGrammar => !!x)} statuses={statuses} onOpen={open} lib={lib} order={order} />
      <LinkChips title={tLib('library.usedIn')} items={usedIn(g.id, lib.grammar)} statuses={statuses} onOpen={open} lib={lib} order={order} />
      {canDos.length > 0 && (
        <section className="stack lib-section">
          <h3>{tLib('library.canDoRefs')}</h3>
          <ul>
            {canDos.map((c) => {
              const tx = pickGloss(c.text, [...order, lib.notesLang]);
              return tx && <li key={c.id} lang={tx.lang}>{tx.text}</li>;
            })}
          </ul>
        </section>
      )}
      <StatusCard status={status} level={level} cefr={cefrOf(entry, level)} />
      {g.review !== 'approved' && <p className="muted small">{tLib('library.unreviewed')}</p>}
      <PracticeAction entry={entry} status={status} d={g.d} />
    </article>
  );
}

export function WordDetail({ entry, lib, statuses, order, id }: DetailProps & { id: string }) {
  const s = useServices();
  const tLib = useTLib();
  const { profile } = useProfile();
  const w: LibraryWord | undefined = lib.words.find((x) => x.id === id);
  const lang = entry.pack.manifest.lang;
  const status = statusOf(id, statuses);
  const rows = useContexts(lang, id, status !== 'not-in-course');
  const [captured, setCaptured] = useState(false);
  if (!w) return <p data-testid="lib-not-found">{tLib('library.notFound')}</p>;
  const pack = entry.pack;
  const display = (x: string) => pack.text.typography.display(x);
  const gl = pickGloss(w.gloss, order);
  const level = libraryLevelOf(w.d, lib.levels);
  const band = lib.bands.find((b) => b.id === w.band);
  const mine = helpLangs(profile);
  const falseFriend = (w.falseFriendFor ?? []).some((l) => mine.includes(l));
  const capture = async () => {
    if (!profile) return;
    const row = await s.reader.capture({ profileId: profile.id, lang, text: w.lemma, source: 'manual', sourceRef: w.id });
    if (row) setCaptured(true);
  };
  return (
    <article className="stack lib-view lib-detail" data-testid="lib-word-detail">
      <header className="card lib-hero">
        <h2 className="lib-hero-title lib-hero-word" lang={pack.manifest.bcp47}>
          {display(w.lemma)}
        </h2>
        {w.reading && (
          <p className="lib-reading" lang={pack.manifest.bcp47}>
            {w.reading}
          </p>
        )}
        {gl && (
          <p className="lib-hero-gloss" lang={gl.lang}>
            {gl.text}
          </p>
        )}
        <div className="row">
          {falseFriend && <span className="badge">{tLib('library.falseFriend')}</span>}
          {!w.active && <span className="badge">{tLib('library.receptive')}</span>}
          {w.register && <span className="badge">{tLib(`library.register.${w.register}` as Parameters<typeof tLib>[0])}</span>}
        </div>
        <p className="muted small">
          {band && tLib('library.band', { from: band.rankFrom, to: band.rankTo })}
          {w.domain && (
            <>
              {' · '}
              <span lang={lib.notesLang}>{w.domain}</span>
            </>
          )}
        </p>
      </header>
      <Examples rows={rows} entry={entry} order={order} />
      <HookNotes pack={pack} unitId={id} support={order} className="card stack lib-section" />
      <StatusCard status={status} level={level} cefr={cefrOf(entry, level)} />
      {w.review !== 'approved' && <p className="muted small">{tLib('library.unreviewed')}</p>}
      {status === 'not-in-course' ? (
        <div className="stack lib-action" data-testid="lib-action">
          <button type="button" className="btn btn-primary btn-wide" disabled={captured} onClick={() => void capture()} data-testid="lib-capture">
            {tLib('library.capture')}
          </button>
          <p className="muted small" aria-live="polite">
            {captured ? tLib('library.captured') : tLib('library.captureNote')}
          </p>
        </div>
      ) : (
        <PracticeAction entry={entry} status={status} d={w.d} />
      )}
    </article>
  );
}

/** ADR-0078: where the pack's other variety says it differently (e.g. Latin America vs Spain), on the grammar page. */
function LibVarietyNotes({ entry, unitId, order }: { entry: PackEntry; unitId: string; order: readonly string[] }) {
  const tLib = useTLib();
  const [all, setAll] = useState<PackVarietyNotes | undefined>();
  useEffect(() => {
    let live = true;
    void entry.pack.varietyNotes?.load().then((n) => live && setAll(n), () => undefined);
    return () => {
      live = false;
    };
  }, [entry]);
  const notes = varietyNotesFor(entry.pack.manifest, all, [unitId]);
  if (!notes.length) return null;
  return (
    <section className="card stack lib-section" data-testid="lib-variety">
      <h3>{tLib('library.varieties')}</h3>
      <VarietyNotes notes={notes} support={order} />
    </section>
  );
}
