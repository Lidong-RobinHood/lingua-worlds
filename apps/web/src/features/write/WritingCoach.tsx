// UI_SPEC §3.7 / PROMPTS §2: task card → editor → [Get feedback] (needs a text provider; consent sheet first) or
// [Compare with model answer] (offline self-review, never calls anything) → feedback ladder (hint → rule →
// correction, re-checked locally with the pack's strict normaliser) → natural rewrite + register line → errors
// into the error bank ("N items added to your practice"). Generic: tasks, tags and normaliser come from the pack.
import { useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { FeedbackLadder, errorBankWrites, packTagMap, uuidv7 } from '@lw/core';
import type { LadderView, LanguagePack, RegisterFit, WritingFeedback, WritingTaskDef } from '@lw/core';
import type { MessageKey } from '../../i18n';
import { AccentBar } from '../../ui/components/AccentBar';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useTAi } from '../ai/useTAi';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useAiGate } from '../ai/AiGate';
import { learnerContext, promptNames, supportLangFor } from '../ai/context';

type Phase = 'write' | 'feedback' | 'self' | 'done';

export function WritingCoach({ taskId, lang }: { taskId: string; lang: string }) {
  const s = useServices();
  const t = useTAi();
  const nav = useNav();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const task = entry?.pack.ai?.writingTasks.find((w) => w.id === taskId);
  if (!entry || !task) {
    return (
      <Screen title={t('write.title')} back={{ label: t('common.back'), onClick: () => nav.go('/write') }}>
        <p>{t('write.noTask')}</p>
      </Screen>
    );
  }
  return <Coach pack={entry.pack} task={task} />;
}

function Coach({ pack, task }: { pack: LanguagePack; task: WritingTaskDef }) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const t = useTAi();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const gate = useAiGate();
  const m = pack.manifest;
  const tl = pack.input?.inputAttrs.lang ?? m.bcp47;
  const [phase, setPhase] = useState<Phase>('write');
  const [text, setText] = useState('');
  const [draft, setDraft] = useState('');
  const [view, setView] = useState<LadderView | null>(null);
  const [fb, setFb] = useState<WritingFeedback | null>(null);
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(0);
  const ladder = useRef<FeedbackLadder | null>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const reviser = useRef<HTMLTextAreaElement>(null);
  const tags = useMemo(() => packTagMap(pack.errors), [pack]);
  const words = (x: string) => x.trim().split(/\s+/).filter(Boolean).length;
  const help = task.help?.[supportLangFor(pack, uiLang)];

  async function getFeedback() {
    if (!profile) return;
    setNote('');
    await gate.requestLlm('writing', {
      sends: 'text-and-exercise',
      onNone: () => setNote(t('write.noProvider')),
      run: async (chain) => {
        const repo = await s.repos.lang(m.lang);
        const ctx = learnerContext({ pack, profile, lang: langs.find((l) => l.lang === m.lang), uiLang, errors: await repo.listErrorBank(profile.id), now: s.clock.now().getTime() });
        const out = await s.ai.runWriting(chain, { names: promptNames(pack, ctx.supportLang), ctx, taskPrompt: task.prompt, situation: task.situation, text, targetUnitIds: task.targetUnitIds, packTags: tags, ...(pack.ai?.correctionExamples.length ? { examples: pack.ai.correctionExamples } : {}) });
        if (!out.ok) return setNote(t('write.unavailable'));
        ladder.current = new FeedbackLadder(out.feedback, (x) => pack.text.normalise(x).strict);
        setFb(out.feedback);
        setView(ladder.current.view());
        setDraft(out.feedback.text);
        setPhase('feedback');
      },
    });
  }

  async function finish() {
    if (!profile || !fb || !ladder.current) return;
    const outcome = ladder.current.finish();
    const repo = await s.repos.lang(m.lang);
    const now = s.clock.now().getTime();
    const w = errorBankWrites(outcome.errorBank, await repo.listErrorBank(profile.id), { now, profileId: profile.id, newId: () => uuidv7(s.clock, s.rng), groupMap: tags });
    for (const r of w.rows) await repo.putErrorEntry(r);
    for (const u of w.clozes) await repo.putUserUnit(u);
    await repo.putWriting({ id: uuidv7(s.clock, s.rng), profileId: profile.id, ts: now, taskId: task.id, text: fb.text, situation: task.situation, feedback: fb, ladderStep: outcome.ladderStep, revisions: outcome.revisions.map((x) => ({ text: x, ts: now })), providerIds: outcome.providerIds });
    setAdded(w.added);
    setPhase('done');
  }

  async function finishSelf() {
    if (!profile) return;
    const repo = await s.repos.lang(m.lang);
    const now = s.clock.now().getTime();
    await repo.putWriting({ id: uuidv7(s.clock, s.rng), profileId: profile.id, ts: now, taskId: task.id, text, situation: task.situation, ladderStep: 0, revisions: [], providerIds: [] });
    setAdded(0);
    setPhase('done');
  }

  return (
    <Screen title={t('write.title')} back={{ label: t('common.back'), onClick: () => nav.go('/write') }}>
      <section className="card stack" aria-label={t('write.task')}>
        <p className="muted small">
          {t('write.situation')}: <span lang={tl}>{task.situation}</span> · {t('write.registerTarget', { register: t(`register.${task.register}` as MessageKey) })}
        </p>
        <p className="tl" lang={tl}>
          {task.prompt}
        </p>
        {help && <p className="small">{help}</p>}
        <p className="muted small">{t('common.unreviewed')}</p>
      </section>

      {phase === 'write' && (
        <>
          <label className="stack">
            <span>{t('write.yourText')}</span>
            <textarea ref={editor} className="tl" lang={tl} rows={6} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          </label>
          <AccentBar chars={pack.input?.accentBar} lang={tl} target={editor} value={text} onChange={setText} label={t('session.accents')} />
          <p className="muted small" aria-live="polite">
            {t('write.words', { n: words(text) })}
          </p>
          {gate.gate}
          {note && <p role="status">{note}</p>}
          <div className="row bottom">
            <button type="button" className="btn btn-primary btn-study" disabled={!text.trim() || gate.busy} onClick={() => void getFeedback()}>
              {gate.busy ? t('write.waiting') : t('write.getFeedback')}
            </button>
            <button type="button" className="btn btn-study" disabled={!text.trim()} onClick={() => setPhase('self')}>
              {t('write.compare')}
            </button>
          </div>
          <p className="muted small">{t('write.sendNote')}</p>
        </>
      )}

      {phase === 'self' && (
        <section className="stack" data-testid="self-review">
          <h2>{t('write.compareTitle')}</h2>
          <p className="small">{t('write.compareHelp')}</p>
          <h3>{t('write.yours')}</h3>
          <p className="tl" lang={tl}>
            {text}
          </p>
          <h3>{t('write.model')}</h3>
          <p className="tl" lang={tl}>
            {task.modelAnswer}
          </p>
          <div className="row bottom">
            <button type="button" className="btn btn-primary btn-study" onClick={() => void finishSelf()}>
              {t('common.done')}
            </button>
            <button type="button" className="btn btn-study" onClick={() => setPhase('write')}>
              {t('write.keepWriting')}
            </button>
          </div>
        </section>
      )}

      {phase === 'feedback' && view && fb && (
        <section className="stack" data-testid="ladder">
          <h2>{t('write.step', { n: view.step })}</h2>
          <MarkedText text={view.text} view={view} lang={tl} />
          {view.items.length === 0 ? (
            <p>{t('write.noErrors')}</p>
          ) : (
            <ol className="stack">
              {view.items.map((it, k) => (
                <li key={k} data-testid="ladder-item">
                  {it.fixed ? (
                    <span>
                      <span className="ok">✓</span> {t('write.fixed')} — <span lang={tl}>{view.text.slice(it.span[0], it.span[1])}</span>
                    </span>
                  ) : (
                    <span>{it.hint}</span>
                  )}
                </li>
              ))}
            </ol>
          )}
          {!view.done && (
            <>
              <label className="stack">
                <span>{t('write.revise')}</span>
                <textarea ref={reviser} className="tl" lang={tl} rows={6} value={draft} onChange={(e) => setDraft(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
              </label>
              <AccentBar chars={pack.input?.accentBar} lang={tl} target={reviser} value={draft} onChange={setDraft} label={t('session.accents')} />
              <div className="row">
                <button type="button" className="btn btn-primary btn-study" onClick={() => setView(ladder.current!.submitRevision(draft))}>
                  {t('write.checkChanges')}
                </button>
                <button type="button" className="btn btn-study" onClick={() => setView(ladder.current!.reveal())}>
                  {t('write.nextStep')}
                </button>
              </div>
            </>
          )}
          {view.showRewrite && (
            <section className="card stack" data-testid="rewrite">
              <h3>{t('write.rewrite')}</h3>
              <p className="tl" lang={tl}>
                {fb.naturalRewrite}
              </p>
              <RegisterLine fit={fb.registerFit} />
              {fb.otherNotes.length > 0 && (
                <ul>
                  {fb.otherNotes.map((n, k) => (
                    <li key={k} className="small">
                      {n}
                    </li>
                  ))}
                </ul>
              )}
              {fb.encouragement && <p>{fb.encouragement}</p>}
              <p className="muted small">{t('write.aiNote')}</p>
              <button type="button" className="btn btn-primary btn-study" onClick={() => void finish()}>
                {t('write.finish')}
              </button>
            </section>
          )}
        </section>
      )}

      {phase === 'done' && (
        <section className="stack" data-testid="write-done">
          <h2>{t('write.doneTitle')}</h2>
          <p role="status">{added > 1 ? t('write.added', { n: added }) : added === 1 ? t('write.addedOne') : t('write.saved')}</p>
          <button type="button" className="btn btn-primary btn-study" onClick={() => nav.go('/write')}>
            {t('common.done')}
          </button>
        </section>
      )}
    </Screen>
  );
}

/** The learner's text with open error spans underlined (amber/brown `--c-retry`, never red) and numbered. */
function MarkedText({ text, view, lang }: { text: string; view: LadderView; lang: string }) {
  const open = view.items.map((it, k) => ({ ...it, n: k + 1 })).filter((it) => !it.fixed).sort((a, b) => a.span[0] - b.span[0]);
  const parts: ReactNode[] = [];
  let at = 0;
  for (const it of open) {
    const [a, b] = it.span;
    if (a < at) continue;
    parts.push(text.slice(at, a));
    parts.push(
      <span key={`${a}-${b}`} className="err">
        {text.slice(a, b)}
        <sup>{it.n}</sup>
      </span>,
    );
    at = b;
  }
  parts.push(text.slice(at));
  return (
    <p className="tl card" lang={lang} data-testid="marked-text">
      {parts}
    </p>
  );
}

const SCALE: RegisterFit['target'][] = ['formal', 'neutral', 'casual', 'slang'];

/** UI_SPEC §5 RegisterSlider: "formal ⟵ you ⟶ casual". */
function RegisterLine({ fit }: { fit: RegisterFit }) {
  const t = useTAi();
  const label = (r: string) => t(`register.${r}` as MessageKey);
  return (
    <div className="stack small" data-testid="register">
      <p>
        {t('register.scale')}: {SCALE.map((r) => (r === fit.detected ? `[${label(r)}]` : label(r))).join(' ⟷ ')}
      </p>
      <p>{t('write.registerResult', { target: label(fit.target), detected: label(fit.detected) })}</p>
      {fit.note && <p className="muted">{fit.note}</p>}
    </div>
  );
}
