// UI_SPEC §3.5 (M3): the reader's text list — the pack's PD retellings (ADR-0050), natural-speed, culture and scene passages, then seed
// example sentences — each with its coverage badge before opening (ALGORITHMS §7, live card data). Opens on the language
// in use; a level filter starts near the learner's self-rated level ("All levels" one tap away); coming back from a
// text restores the filter and scrolls to the text that was opened (in-memory, this visit only).
import { useEffect, useRef, useState } from 'react';
import { levelIndex, nearLevel } from '@lw/core';
import type { ReaderText } from '@lw/core';
import { Pills, Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useWorld } from '../../state/world';
import { CoverageBadge, sourceKey, textHref, useCoverage, useReaderLang, useReaderTexts } from './shared';

type LevelFilter = 'near' | 'all';
/** per language: the chosen filter and the last opened text (module memory: survives in-app navigation only) */
const memory = new Map<string, { filter?: LevelFilter; at?: string }>();

export function ReaderList({ query }: { query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { langs } = useProfile();
  const w = useWorld();
  const lang = useReaderLang(query.lang ?? w.activeLang);
  const { entry, texts } = useReaderTexts(lang);
  const listRef = useRef<HTMLDivElement>(null);
  const levels = entry?.pack.manifest.levels ?? [];
  const learner = levelIndex(langs.find((l) => l.lang === lang)?.selfRatedLevel, levels);
  const mem = lang ? memory.get(lang) : undefined;
  const [filterState, setFilterState] = useState<{ lang?: string; f?: LevelFilter }>({});
  const filter: LevelFilter = learner === undefined ? 'all' : ((filterState.lang === lang ? filterState.f : undefined) ?? mem?.filter ?? 'near');
  const setFilter = (f: LevelFilter) => {
    setFilterState({ lang, f });
    if (lang) memory.set(lang, { ...memory.get(lang), filter: f });
  };
  const shown = (x: ReaderText) => filter === 'all' || learner === undefined || nearLevel(x.level, learner, levels);
  // back from a text: bring the opened item into view once the list has rendered
  useEffect(() => {
    const at = lang ? memory.get(lang)?.at : undefined;
    if (!texts || !at) return;
    const el = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-id]') ?? []).find((e) => e.dataset.id === at);
    el?.scrollIntoView({ block: 'center' });
    el?.focus({ preventScroll: true });
  }, [texts, lang]);
  const cov = useCoverage(entry, texts);
  const on = langs.filter((l) => l.enabled);
  const name = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest.displayName.native ?? l;
  const pack = entry?.pack;
  const tl = pack?.manifest.bcp47;
  const item = (x: ReaderText) => (
    <li key={x.id}>
      <button type="button" className="card stack reader-item" data-testid="reader-text" data-id={x.id} onClick={() => {
          memory.set(lang!, { ...memory.get(lang!), at: x.id });
          nav.go(textHref('read', x.id, lang!));
        }}>
        <span className="row small muted">
          <span>{t(sourceKey(x))}</span>
          <CoverageBadge c={cov[x.id]} />
        </span>
        <span className="tl reader-preview" lang={tl}>
          {pack?.text.typography.display(x.title?.text ?? x.text)}
        </span>
        {x.level && <span className="small muted">{t('reader.level', { level: x.level })}</span>}
      </button>
    </li>
  );
  const stories = texts?.filter((x) => x.source === 'retelling' && shown(x)) ?? [];
  const passages = texts?.filter((x) => x.source !== 'context' && x.source !== 'retelling' && shown(x)) ?? [];
  const hasLevels = !!texts?.some((x) => x.level);
  const contexts = texts?.filter((x) => x.source === 'context') ?? [];
  return (
    <Screen
      title={t('reader.title')}
      back={{ label: t('common.back'), onClick: () => nav.go('/practice') }}
      actions={
        <button type="button" className="linkbtn" onClick={() => nav.go('/capture')}>
          {t('home.capture')}
        </button>
      }
    >
      <p className="small">{t('reader.intro')}</p>
      {on.length > 1 && <Pills label={t('home.lang')} options={on.map((l) => l.lang)} value={lang} onChange={(l) => nav.go(`/read?lang=${encodeURIComponent(l)}`, { replace: true })} render={name} />}
      {learner !== undefined && hasLevels && (
        <div data-testid="reader-level-filter">
          <Pills<LevelFilter> label={t('reader.levelFilter')} options={['near', 'all']} value={filter} onChange={setFilter} render={(f) => (f === 'near' ? t('reader.levelNear', { level: levels[learner]!.label }) : t('reader.levelAll'))} />
        </div>
      )}
      {!texts ? (
        <p>{t('common.loading')}</p>
      ) : (
        <div ref={listRef} className="stack">
          {stories.length > 0 && (
            <>
              <h2>{t('reader.stories')}</h2>
              <ul className="plain stack">{stories.map(item)}</ul>
            </>
          )}
          <h2>{t('reader.passages')}</h2>
          <ul className="plain stack">{passages.map(item)}</ul>
          <h2>{t('reader.contexts')}</h2>
          <ul className="plain stack">{contexts.map(item)}</ul>
        </div>
      )}
    </Screen>
  );
}
