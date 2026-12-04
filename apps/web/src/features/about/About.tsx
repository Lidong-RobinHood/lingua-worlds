// UI_SPEC §3.17 (M1): version, content provenance per pack, privacy line, credits and licences.
import { useEffect, useState } from 'react';
import { Screen } from '../../ui/components/Screen';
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
        const units = await repo.listUnits();
        let total = 0;
        let unreviewed = 0;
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
      <p>{t('about.version', { v: s.appVersion })}</p>
      <p>{t('about.privacy')}</p>
      <h2>{t('about.packs')}</h2>
      {info.map((p) => (
        <p key={p.id}>{t('about.provenance', { name: p.name, units: p.units, pct: p.pct })}</p>
      ))}
      <h2>{t('about.credits')}</h2>
      <pre className="credits">{credits}</pre>
    </Screen>
  );
}
