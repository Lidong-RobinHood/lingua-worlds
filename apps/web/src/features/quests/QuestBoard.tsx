// UI_SPEC §3.14 quest board (M6): at most 3 optional quests per week for study packs (ALGORITHMS §22), accept or
// ignore, no debt; quests of earlier weeks leave no trace. Calm mode (UI_SPEC §8) hides quests and surprise rewards;
// its switch lives here until Settings → Appearance exists (ADR-0041).
import { useCallback, useEffect, useState } from 'react';
import type { QuestView } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { QuestLine } from '../home/HomeFun';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

export function QuestBoard() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const [calm, setCalm] = useState<boolean | undefined>();
  const [quests, setQuests] = useState<QuestView[]>([]);

  const load = useCallback(
    async (profileId: string) => {
      const [c, q] = await Promise.all([s.repos.core.getSetting<boolean>(profileId, 'calm'), s.fun.quests({ profileId, langs, packs: s.packs.map((p) => p.pack) })]);
      setCalm(c ?? false);
      setQuests(q);
    },
    [s, langs],
  );
  useEffect(() => {
    if (profile) void load(profile.id);
  }, [profile, load]);

  if (!profile || calm === undefined) return null;
  const setCalmMode = async (on: boolean) => {
    setCalm(on);
    await s.repos.core.putSetting({ profileId: profile.id, key: 'calm', value: on, updatedAt: s.clock.now().getTime() });
  };
  return (
    <Screen title={t('quest.title')} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      <label className="row">
        <input type="checkbox" checked={calm} onChange={(e) => void setCalmMode(e.target.checked)} />
        <span>{t('fun.calmMode')}</span>
      </label>
      <p className="muted small">{t('fun.calmHelp')}</p>
      {!calm && (
        <>
          <p className="muted small">{t('quest.help')}</p>
          {quests.length === 0 && <p data-testid="quests-empty">{t('quest.none')}</p>}
          <ul className="stack">
            {quests.map((v) => (
              <li key={v.quest.id} className="card stack" data-testid="quest" data-status={v.quest.status}>
                <p>
                  <QuestLine v={v} />
                </p>
                {v.quest.status === 'offered' && (
                  <button type="button" className="btn" onClick={() => void s.fun.acceptQuest({ profileId: profile.id, id: v.quest.id }).then(() => load(profile.id))}>
                    {t('quest.accept')}
                  </button>
                )}
                {v.quest.status === 'accepted' && <p className="muted small">{t('quest.accepted')}</p>}
              </li>
            ))}
          </ul>
          <p className="muted small">{t('common.unreviewed')}</p>
        </>
      )}
    </Screen>
  );
}
