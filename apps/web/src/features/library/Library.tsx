// UI_SPEC §3.17a Library (`#/library/:lang`, `/grammar/:id`, `/word/:id`): a dictionary of the pack's grammar points,
// words and can-dos by the pack's own levels, joined with the learner's real status. Lazy route; its data, strings
// and styles load with it (UI_SPEC §10). The index is a top-level (tab) screen; detail pages have Back.
import './library.css';
import { useEffect, useRef } from 'react';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { GrammarDetail, WordDetail } from './Detail';
import { LibraryIndex } from './LibraryIndex';
import { HowWeTrack, Skeleton } from './parts';
import { LibI18nContext, queryString, useLibrary } from './useLibrary';

export function Library({ lang, rest, query }: { lang: string; rest: string[]; query: Record<string, string> }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const state = useLibrary(s, entry, profile?.id, uiLang);
  const top = useRef<HTMLDivElement>(null);
  const [kind, rawId] = rest;
  const id = rawId ? decodeURIComponent(rawId) : undefined;
  const detail = (kind === 'grammar' || kind === 'word') && id ? kind : undefined;
  // a new page starts at its top (element API, no window access in features)
  useEffect(() => {
    top.current?.scrollIntoView?.({ block: 'start' });
  }, [detail, id]);

  if (!profile) return null;
  const name = entry?.pack.manifest.displayName.native ?? lang;
  const title = t('library.link', { lang: name });
  const { tab, level, q, group } = query;
  const queryPart = queryString({ tab, level, q, group });
  const listPath = `/library/${encodeURIComponent(lang)}${queryPart}`;
  const order = [uiLang, ...profile.supportLangs, ...(state.lib ? [state.lib.notesLang] : [])];
  const otherLangs = langs
    .filter((l) => l.enabled)
    .map((l) => s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack)
    .filter((p) => !!p?.library)
    .map((p) => ({ lang: p!.manifest.lang, name: p!.manifest.displayName.native ?? p!.manifest.lang, bcp47: p!.manifest.bcp47 }));
  const tLib = state.tLib;

  let body;
  if (!entry || state.status === 'none') body = <p data-testid="lib-none">{tLib('library.none')}</p>;
  else if (state.status === 'failed')
    body = (
      <div className="card stack" data-testid="lib-failed">
        <p>{tLib('library.failed')}</p>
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
        <LibraryIndex entry={entry} lib={state.lib} statuses={state.statuses} query={query} order={order} otherLangs={otherLangs.length > 1 ? otherLangs : []} />
        <HowWeTrack />
      </>
    );

  const sectionTitle = detail ? tLib(detail === 'grammar' ? 'library.tab.grammar' : 'library.tab.words') : title;
  return (
    <div ref={top} className="lib-root">
      <LibI18nContext.Provider value={tLib}>
        <Screen
          title={sectionTitle}
          skin={entry?.pack.world?.id}
          {...(detail ? { back: { label: title, onClick: () => nav.go(listPath) } } : {})}
          // top-level tab screen: no Back; a quiet Home link until the bottom tab bar carries the Library
          {...(!detail ? { actions: <button type="button" className="linkbtn" onClick={() => nav.go('/')}>{tLib('library.home')}</button> } : {})}
        >
          {body}
        </Screen>
      </LibI18nContext.Provider>
    </div>
  );
}
