// UI_SPEC §3.4b jump-ahead challenge ("Test me out of this", ALGORITHMS §26.2): 10–15 mixed typed items, no headers,
// no timer, "I don't know" allowed. Pass (≥ 80 % correct and sure) → the items go on a two-week probation;
// fail → "Not yet — these are the ones to look at" with the list. Challenge answers never count for mastery.
import { useEffect, useRef, useState } from 'react';
import { introOf, uuidv7, helpLangs } from '@lw/core';
import type { ChallengeAnswer, ChallengeTask, ContentUnitRow } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { safeFrom } from '../../state/from';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';
import { RecallCard } from '../session/RecallCard';

type State =
  | { kind: 'loading' }
  | { kind: 'later'; availableAt: number }
  | { kind: 'empty' }
  | { kind: 'ask'; scopeKey: string; items: ChallengeTask[]; i: number }
  | { kind: 'done'; passed: boolean; seeded: number; missed: string[] };

/** `scope` from the route: "<from>-<to>" on the pack's 0–100 scale. */
export function Challenge({ lang, scope, cameFrom }: { lang: string; scope: string; /** the page that started the test: "End session" and the last button return there (default: Progress) */ cameFrom?: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const entry = usePack(lang);
  const pl = langs.find((l) => l.lang === lang);
  const sessionId = useRef(uuidv7(s.clock, s.rng));
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const [names, setNames] = useState<Record<string, string>>({});
  const answers = useRef<ChallengeAnswer[]>([]);
  const shownAt = useRef(0);
  const [from, to] = scope.split('-').map(Number) as [number, number];
  const band: [number, number] = [Number.isFinite(from) ? from : 0, Number.isFinite(to) ? to : 100];

  useEffect(() => {
    if (!profile || !entry) return;
    void s.placement.startChallenge({ profileId: profile.id, lang, manifest: entry.pack.manifest, scope: { band }, supportLangs: helpLangs(profile) }).then((r) => {
      shownAt.current = s.clock.now().getTime();
      setState(r.status === 'ready' ? { kind: 'ask', scopeKey: r.scopeKey, items: r.items, i: 0 } : r.status === 'later' ? { kind: 'later', availableAt: r.availableAt } : { kind: 'empty' });
    });
  }, [profile?.id, lang, scope]);

  if (!profile || !entry || !pl) return null;
  const pack = entry.pack;
  const name = pack.manifest.displayName.native ?? lang;
  const close = { label: t('session.close'), onClick: () => nav.go(safeFrom(cameFrom, '/progress')) };

  async function answer(response: string | null, confidence?: 'sure' | 'unsure') {
    if (state.kind !== 'ask' || !profile) return;
    const it = state.items[state.i]!;
    setBusy(true);
    try {
      answers.current.push(await s.placement.answerChallenge({ item: it.item, task: it.task, pack, profileId: profile.id, sessionId: sessionId.current, response, ...(confidence ? { confidence } : {}), rtMs: s.clock.now().getTime() - shownAt.current, mode: pl!.accentStrictness }));
      if (state.i + 1 < state.items.length) {
        shownAt.current = s.clock.now().getTime();
        setState({ ...state, i: state.i + 1 });
        return;
      }
      const out = await s.placement.finishChallenge({ profileId: profile.id, lang, scope: { band }, scopeKey: state.scopeKey, answers: answers.current });
      const repo = await s.repos.lang(lang);
      const rows = (await Promise.all(out.missed.map((id) => repo.getUnit(id)))).filter((r): r is ContentUnitRow => !!r);
      setNames(Object.fromEntries(rows.map((r) => [r.id, introOf(r, helpLangs(profile), s.packs.find((p) => p.pack.manifest.lang === lang)?.pack.manifest.grammarFormLang).headline])));
      setState({ kind: 'done', passed: out.passed, seeded: out.seeds.length, missed: out.missed });
    } finally {
      setBusy(false);
    }
  }

  if (state.kind === 'loading') return <Screen title={t('common.loading')} back={close}>{null}</Screen>;
  if (state.kind === 'later')
    return (
      <Screen title={t('challenge.title', { lang: name })} back={close}>
        <p data-testid="challenge-later">{t('challenge.later', { date: new Date(state.availableAt).toLocaleDateString() })}</p>
      </Screen>
    );
  if (state.kind === 'empty')
    return (
      <Screen title={t('challenge.title', { lang: name })} back={close}>
        <p>{t('challenge.empty')}</p>
      </Screen>
    );
  if (state.kind === 'done')
    return (
      <Screen title={t('challenge.title', { lang: name })}>
        <div className="card stack" data-testid="challenge-result" aria-live="polite">
          {state.passed ? (
            <>
              <p>
                <strong>{t('challenge.passed')}</strong>
              </p>
              <p>{t('challenge.probation', { n: state.seeded })}</p>
            </>
          ) : (
            <>
              <p>
                <strong>{t('challenge.notYet')}</strong>
              </p>
              <ul lang={pack.manifest.bcp47}>
                {state.missed.map((id) => (
                  <li key={id}>{names[id] ?? id}</li>
                ))}
              </ul>
            </>
          )}
          <p className="muted small">{t('challenge.note')}</p>
        </div>
        <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => nav.go(safeFrom(cameFrom, '/progress'))}>
          {t('common.done')}
        </button>
      </Screen>
    );
  const it = state.items[state.i]!;
  return (
    <Screen title={t('session.progress', { i: state.i + 1, n: state.items.length })} back={close}>
      <p className="muted">{t('session.situation', { s: it.task.situation })}</p>
      <RecallCard pack={pack} task={it.task} onSubmit={(a, c) => void answer(a, c)} onDontKnow={() => void answer(null)} disabled={busy} testId="challenge" />
      {it.task.unreviewed && <p className="muted small">{t('common.unreviewed')}</p>}
    </Screen>
  );
}
