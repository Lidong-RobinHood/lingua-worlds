// UI_SPEC §3.14 quest board (M6): at most 3 optional quests per week for study packs (ALGORITHMS §22), accept or
// ignore, no debt; quests of earlier weeks leave no trace. The in-app calm-mode switch was removed (ADR-0048 addendum:
// no appearance customisation; reduced motion follows the phone); a stored 'calm' setting is ignored.
import { useCallback, useEffect, useState } from 'react';
import type { QuestView } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { QuestLine } from '../home/HomeFun';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { EmptyState } from '../../ui/components/EmptyState';

export function QuestBoard() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs, currentLang } = useProfile();
  const [quests, setQuests] = useState<QuestView[] | undefined>();

  const load = useCallback(
    async (profileId: string) => {
      // the current language's quests only (ADR-0048 addendum 2); the engine still plans over every study language
      setQuests((await s.fun.quests({ profileId, langs, packs: s.packs.map((p) => p.pack) })).filter((v) => v.quest.params['lang'] === currentLang));
    },
    [s, langs, currentLang],
  );
  useEffect(() => {
    if (profile) void load(profile.id);
  }, [profile, load]);

  if (!profile || quests === undefined) return null;
  return (
    <Screen title={t('quest.title')} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      {(
        <>
          <p className="muted small">{t('quest.help')}</p>
          {quests.length === 0 && <EmptyState testId="quests-empty">{t('quest.none')}</EmptyState>}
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
