// UI_SPEC §3.17 (M1): version, content provenance per pack, privacy line, credits and licences.
import { useEffect, useState } from 'react';
import { Screen } from '../../ui/components/Screen';
import { Row, RowGroup } from '../../ui/components/Kit';
import { MascotSlot } from '../../ui/components/Mascot';
import { Markdown } from './Markdown';
import { languageName, useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
// bundled with this lazy screen, not the Today bundle (UI_SPEC §10 initial-JS budget)
import credits from '../../../../../CREDITS.md?raw';

interface PackInfo {
  id: string;
  name: string;
  units: number;
  pct: number;
}

export function About() {
  const s = useServices();
  const { t, lang } = useI18n();
  const nav = useNav();
  const [info, setInfo] = useState<PackInfo[]>([]);
  useEffect(() => {
    void (async () => {
      const out: PackInfo[] = [];
      for (const { pack } of s.packs) {
        const m = pack.manifest;
        if (!(await s.repos.langDbNames()).includes(m.lang)) continue;
        const repo = await s.repos.lang(m.lang);
        const [units, meta] = await Promise.all([repo.listUnits(), repo.contentMeta()]);
        // counted at install (SeedRunner.ensureContent); older installs fall back to counting the sentences
        let total = typeof meta?.contexts === 'number' ? meta.contexts : 0;
        let unreviewed = typeof meta?.unreviewedContexts === 'number' ? meta.unreviewedContexts : 0;
        if (typeof meta?.contexts !== 'number')
          for (const u of units)
            for (const c of await repo.contextsForUnit(u.id)) {
              total++;
              if (c.review !== 'approved') unreviewed++;
            }
        out.push({ id: m.id, name: `${m.displayName.native} (${languageName(m.lang, lang)})`, units: units.length, pct: total ? Math.round((unreviewed / total) * 100) : 0 });
      }
      setInfo(out);
    })();
  }, [s, lang]);
  return (
    <Screen title={t('about.title')} back={{ label: t('common.back'), onClick: () => nav.go('/settings/profile') }}>
      <div className="card about-head">
        <MascotSlot expression="happy" size={56} />
        <div>
          <strong>{t('app.name')}</strong>
          <p className="muted small">{t('about.version', { v: s.appVersion })}</p>
        </div>
      </div>
      <RowGroup>
        <Row icon="shield" tone="ok" title={t('settings.privacy')} subtitle={t('about.privacy')} />
      </RowGroup>
      <h2 className="section-title">{t('about.packs')}</h2>
      <RowGroup>
        {info.map((p) => (
          <Row key={p.id} icon="book" title={p.name} subtitle={t('about.provenanceLine', { units: p.units, pct: p.pct })} testId={`about-pack-${p.id}`} />
        ))}
      </RowGroup>
      <h2 className="section-title">{t('about.credits')}</h2>
      <div className="card" data-testid="credits">
        <Markdown text={credits} skipTitle />
      </div>
    </Screen>
  );
}
