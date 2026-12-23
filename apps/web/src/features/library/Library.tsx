// UI_SPEC §3.17a Library (`#/library/:lang`, `/grammar/:id`, `/word/:id`): a dictionary of the pack's grammar points,
// words and can-dos by the pack's own levels, joined with the learner's real status. Lazy route; its data, strings
// and styles load with it (UI_SPEC §10). The index is a top-level (tab) screen; detail pages have Back.
import { helpLangs } from '@lw/core';
import './library.css';
import { Suspense, lazy, useEffect, useRef } from 'react';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { Icon } from '../../ui/components/Icon';
import { usePack, useServices } from '../../state/services';
import { GrammarDetail, WordDetail } from './Detail';
import { LibraryIndex } from './LibraryIndex';
import { Shelf } from './Shelf';
import { useTShelf } from '../shelf/useTShelf';
import { HowWeTrack, Skeleton } from './parts';
import { LibI18nContext, queryString, useLibrary, useTLib } from './useLibrary';

// ADR-0058 (Proposed) Library corner: its own chunk, loaded when the learner opens it
const Corner = lazy(() => import('./corner/Corner'));

export function Library({ lang, rest, query }: { lang: string; rest: string[]; query: Record<string, string> }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const { profile } = useProfile();
  const entry = usePack(lang);
  const state = useLibrary(s, entry, profile?.id, uiLang);
  const ts = useTShelf();
  const top = useRef<HTMLDivElement>(null);
  const [kind, rawId] = rest;
  const id = rawId ? decodeURIComponent(rawId) : undefined;
  const detail = (kind === 'grammar' || kind === 'word') && id ? kind : undefined;
  // a new page starts at its top (element API, no window access in features)
  const page = rest.join('/');
  useEffect(() => {
    top.current?.scrollIntoView?.({ block: 'start' });
  }, [page]);

  if (!profile) return null;
  if (kind === 'corner' && entry?.pack.corner) {
    const order = helpLangs(profile); // ADR-0059: the app language only
    return (
      <div ref={top} className="lib-root">
        <LibI18nContext.Provider value={state.tLib}>
          <Suspense fallback={<Skeleton label={state.tLib('library.loading')} />}>
            <Corner entry={entry} rest={rest.slice(1)} query={query} order={order} libraryPath={`/library/${encodeURIComponent(lang)}`} />
          </Suspense>
        </LibI18nContext.Provider>
      </div>
    );
  }
  const name = entry?.pack.manifest.displayName.native ?? lang;
  const title = t('library.link', { lang: name });
  const { tab, level, q, group, view } = query;
  const queryPart = queryString({ tab, level, q, group, view });
  // ADR-0101: the Library opens on the shelf; the old list (levels, quiz, tests, can-do) is its row "Levels, quiz and tests"
  const listView = !!(tab || level || q || group || view);
  const listPath = `/library/${encodeURIComponent(lang)}${queryPart}`;
  const order = [uiLang, ...helpLangs(profile), ...(state.lib ? [state.lib.notesLang] : [])];
  const tLib = state.tLib;

  if (!detail && !listView && entry && state.status === 'ready' && state.lib)
    return (
      <div ref={top} className="lib-root" data-testid="library">
        <LibI18nContext.Provider value={tLib}>
          <Shelf entry={entry} lib={state.lib} statuses={state.statuses} order={order} />
        </LibI18nContext.Provider>
      </div>
    );

  let body;
  const cornerLink = entry?.pack.corner || entry?.pack.scriptCourse ? (
    <>
      {entry.pack.scriptCourse && <ScriptLink lang={lang} />}
      {entry.pack.corner && <CornerLink lang={lang} />}
    </>
  ) : null;
  if (!entry || state.status === 'none')
    body = (
      <>
        {cornerLink}
        <p data-testid="lib-none">{tLib('library.none')}</p>
      </>
    );
  else if (state.status === 'failed')
    body = (
      <div className="card stack" data-testid="lib-failed">
        <p>{s.online?.get() === false ? t('offline.needs') : tLib('library.failed')}</p>
        <button type="button" className="btn" onClick={state.retry}>
          {tLib('library.retry')}
        </button>
      </div>
    );
  else if (state.status === 'loading' || !state.lib) body = <Skeleton label={tLib('library.loading')} />;
  else if (detail === 'grammar') body = <GrammarDetail key={id} entry={entry} lib={state.lib} statuses={state.statuses} order={order} id={id!} listPath={listPath} queryPart={queryPart} />;
  else if (detail === 'word') body = <WordDetail key={id} entry={entry} lib={state.lib} statuses={state.statuses} order={order} id={id!} listPath={listPath} queryPart={queryPart} />;
  else
    body = (
      <>
        {cornerLink}
        <LibraryIndex entry={entry} lib={state.lib} statuses={state.statuses} query={query} order={order} />
        <HowWeTrack />
      </>
    );

  const sectionTitle = detail ? tLib(detail === 'grammar' ? 'library.tab.grammar' : 'library.tab.words') : listView ? title : ts('shelf.libTitle');
  return (
    <div ref={top} className="lib-root">
      <LibI18nContext.Provider value={tLib}>
        <Screen
          title={sectionTitle}
          skin={entry?.pack.world?.id}
          {...(detail ? {} : { hub: true })}
          {...(detail ? { back: { label: title, onClick: () => nav.go(listPath) } } : {})}
          // top-level tab screen (ADR-0048 tab bar): no Back on the index
        >
          {body}
        </Screen>
      </LibI18nContext.Provider>
    </div>
  );
}

/** ADR-0077: the script course as a guide, always reachable here. */
function ScriptLink({ lang }: { lang: string }) {
  const { t } = useI18n();
  const nav = useNav();
  return (
    <button type="button" className="card lib-corner-link" onClick={() => nav.go(`/script/${encodeURIComponent(lang)}`)} data-testid="lib-script-link">
      <span aria-hidden="true" className="lib-corner-link-icon">
        <Icon name="pen" size={22} />
      </span>
      <span className="lib-corner-link-text">
        <strong>{t('script.libraryLink')}</strong>
        <span className="sr-only">{t('script.libraryHelp')}</span>
      </span>
      <span aria-hidden="true">→</span>
    </button>
  );
}

/** The way into the Library corner (ADR-0058): easy reads and things to watch. */
function CornerLink({ lang }: { lang: string }) {
  const tLib = useTLib();
  const nav = useNav();
  return (
    <button type="button" className="card lib-corner-link" onClick={() => nav.go(`/library/${encodeURIComponent(lang)}/corner`)} data-testid="lib-corner-link">
      <span aria-hidden="true" className="lib-corner-link-icon">
        ✦
      </span>
      <span className="lib-corner-link-text">
        <strong>{tLib('library.corner.link')}</strong>
        <span className="sr-only">{tLib('library.corner.linkHelp')}</span>
      </span>
      <span aria-hidden="true">→</span>
    </button>
  );
}
