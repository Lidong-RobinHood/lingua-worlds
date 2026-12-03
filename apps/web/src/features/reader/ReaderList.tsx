// UI_SPEC §3.5 (M3): the reader's text list — the pack's PD retellings (ADR-0050), natural-speed, culture and scene passages, then seed
// example sentences — each with its coverage badge before opening (ALGORITHMS §7, live card data).
import type { ReaderText } from '@lw/core';
import { Pills, Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { CoverageBadge, sourceKey, textHref, useCoverage, useReaderLang, useReaderTexts } from './shared';

export function ReaderList({ query }: { query: Record<string, string> }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { langs } = useProfile();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang);
  const cov = useCoverage(entry, texts);
  const on = langs.filter((l) => l.enabled);
  const name = (l: string) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest.displayName.native ?? l;
  const pack = entry?.pack;
  const tl = pack?.manifest.bcp47;
  const item = (x: ReaderText) => (
    <li key={x.id}>
      <button type="button" className="card stack reader-item" data-testid="reader-text" data-id={x.id} onClick={() => nav.go(textHref('read', x.id, lang!))}>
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
  const stories = texts?.filter((x) => x.source === 'retelling') ?? [];
  const passages = texts?.filter((x) => x.source !== 'context' && x.source !== 'retelling') ?? [];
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
      {!texts ? (
        <p>{t('common.loading')}</p>
      ) : (
        <>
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
        </>
      )}
    </Screen>
  );
}
