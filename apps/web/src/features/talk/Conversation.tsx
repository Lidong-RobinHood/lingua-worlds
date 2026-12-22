// UI_SPEC §3.8 / PROMPTS §3: scenario card → turns with a persona (typing, or push-to-talk with an editable
// transcript) → "How would a native say that?" per learner line → "Finish & get feedback" → report (goal reached,
// register lines, corrections, words wanted → capture inbox on confirm). Corrections go to the error bank.
// Nothing is sent without enable + consent + "Send"; the "talking to" chip names the provider.
import { useMemo, useRef, useState } from 'react';
import { ConversationSession, errorBankWrites, packTagMap, uuidv7 } from '@lw/core';
import type { ConversationLine, ConversationOutcome, LanguagePack, NativeSay, Persona, ScenarioDef } from '@lw/core';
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
import { SpeakBox } from '../speech/SpeakBox';

export function Conversation({ scenarioId, lang }: { scenarioId: string; lang: string }) {
  const s = useServices();
  const t = useTAi();
  const nav = useNav();
  const pack = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
  const scenario = pack?.ai?.scenarios.find((c) => c.id === scenarioId);
  const persona = pack?.ai?.personas.find((p) => p.id === scenario?.personaId);
  if (!pack || !scenario || !persona) {
    return (
      <Screen title={t('talk.title')} back={{ label: t('common.back'), onClick: () => nav.go('/talk') }}>
        <p>{t('talk.noScenario')}</p>
      </Screen>
    );
  }
  return <Talk pack={pack} scenario={scenario} persona={persona} />;
}

function Talk({ pack, scenario, persona }: { pack: LanguagePack; scenario: ScenarioDef; persona: Persona }) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const t = useTAi();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const gate = useAiGate();
  const m = pack.manifest;
  const tl = pack.input?.inputAttrs.lang ?? m.bcp47;
  const tags = useMemo(() => packTagMap(pack.errors), [pack]);
  const session = useRef<ConversationSession | null>(null);
  const [lines, setLines] = useState<readonly ConversationLine[]>([]);
  const [draft, setDraft] = useState('');
  const [dictated, setDictated] = useState(false);
  const [provider, setProvider] = useState('');
  const [note, setNote] = useState('');
  const [natives, setNatives] = useState<Record<number, NativeSay>>({});
  const [outcome, setOutcome] = useState<ConversationOutcome | null>(null);
  const [added, setAdded] = useState(0);
  const [captured, setCaptured] = useState<string[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const help = scenario.help?.[supportLangFor(pack, uiLang)];
  const label = (id: string) => s.ai.providers.find((p) => p.meta.id === id)?.meta.label ?? id;

  async function ensureSession(): Promise<ConversationSession | null> {
    if (session.current) return session.current;
    if (!profile) return null;
    const repo = await s.repos.lang(m.lang);
    const ctx = learnerContext({ pack, profile, lang: langs.find((l) => l.lang === m.lang), uiLang, errors: await repo.listErrorBank(profile.id), now: s.clock.now().getTime() });
    session.current = new ConversationSession({ names: promptNames(pack, ctx.supportLang), ctx, persona, scenario: { id: scenario.id, situation: scenario.situation, goal: scenario.goal }, recasts: true, targetUnitIds: scenario.targetUnitIds, packTags: tags });
    return session.current;
  }

  async function send() {
    const text = draft;
    setNote('');
    await gate.requestLlm('conversation', {
      sends: 'text-and-exercise',
      onNone: () => setNote(t('talk.noProvider')),
      run: async (chain) => {
        const sess = await ensureSession();
        if (!sess) return;
        const r = await s.ai.runTurn(sess, chain, text, dictated ? { dictated: true } : {});
        if (!r.ok) return setNote(r.reason === 'turn-limit' ? t('talk.turnLimit') : t('talk.unavailable'));
        setProvider(r.providerId);
        setLines([...sess.transcript]);
        setDraft('');
        setDictated(false);
      },
    });
  }

  async function native(k: number, line: string) {
    await gate.requestLlm('conversation', {
      sends: 'text-and-exercise',
      onNone: () => setNote(t('talk.noProvider')),
      run: async (chain) => {
        const sess = await ensureSession();
        if (!sess) return;
        const r = await s.ai.runNativeSay(sess, chain, line);
        if (r.ok) setNatives((n) => ({ ...n, [k]: r.value }));
        else setNote(t('talk.unavailable'));
      },
    });
  }

  async function finish() {
    await gate.requestLlm('conversation', {
      sends: 'text-and-exercise',
      onNone: () => setNote(t('talk.noProvider')),
      run: async (chain) => {
        const sess = session.current;
        if (!sess || !profile) return;
        const r = await s.ai.runReport(sess, chain);
        if (!r.ok) return setNote(t('talk.reportUnavailable'));
        const repo = await s.repos.lang(m.lang);
        const now = s.clock.now().getTime();
        const w = errorBankWrites(r.outcome.errorBank, await repo.listErrorBank(profile.id), { now, profileId: profile.id, newId: () => uuidv7(s.clock, s.rng), groupMap: tags });
        for (const row of w.rows) await repo.putErrorEntry(row);
        for (const u of w.clozes) await repo.putUserUnit(u);
        await repo.putConversation({
          id: uuidv7(s.clock, s.rng),
          profileId: profile.id,
          ts: now,
          personaId: persona.id,
          scenarioId: scenario.id,
          transcript: sess.transcript.map((l) => ({ role: l.speaker, text: l.text, ts: now, ...(l.dictated ? { dictated: true } : {}) })),
          registerReport: r.outcome.report.registerReport,
          corrections: r.outcome.corrections,
          providerIds: [...new Set([provider, r.outcome.providerId].filter(Boolean))],
        });
        setAdded(w.added);
        setOutcome(r.outcome);
      },
    });
  }

  async function capture(word: string) {
    if (!profile) return;
    const repo = await s.repos.lang(m.lang);
    await repo.putCapture({ id: uuidv7(s.clock, s.rng), profileId: profile.id, ts: s.clock.now().getTime(), text: word, source: 'conversation', sourceRef: scenario.id, status: 'inbox' });
    setCaptured((c) => [...c, word]);
  }

  const learnerTurns = lines.filter((l) => l.speaker === 'learner').length;
  const turnsLeft = session.current?.turnsLeft;

  return (
    <Screen title={t('talk.title')} back={{ label: t('common.back'), onClick: () => nav.go('/talk') }} actions={provider ? <span className="badge" data-testid="talking-to">{t('talk.talkingTo', { provider: label(provider) })}</span> : undefined}>
      <section className="card stack" aria-label={t('talk.scenario')}>
        <p className="tl" lang={tl}>
          <strong>{scenario.title}</strong>
        </p>
        <p className="small">
          {t('talk.persona', { name: persona.name, role: persona.role })} · {t('write.registerTarget', { register: t(`register.${persona.register}` as MessageKey) })}
        </p>
        <p className="small">{t('talk.goal', { goal: scenario.goal })}</p>
        {help && <p className="small">{help}</p>}
        <p className="muted small">{t('common.unreviewed')}</p>
      </section>

      <ol className="stack" aria-label={t('talk.transcript')} data-testid="transcript" style={{ listStyle: 'none', padding: 0 }}>
        {lines.map((l, k) => (
          <li key={k} className={l.speaker === 'learner' ? 'card' : ''} data-speaker={l.speaker}>
            <p className="small muted">{l.speaker === 'learner' ? t('talk.you') : persona.name}</p>
            <p className="tl" lang={tl}>
              {l.text}
            </p>
            {l.speaker === 'learner' && !outcome && (
              <button type="button" className="linkbtn small" disabled={gate.busy} onClick={() => void native(k, l.text)}>
                {t('talk.native')}
              </button>
            )}
            {natives[k] && (
              <div className="small" data-testid="native">
                <p className="tl" lang={tl}>
                  {natives[k].natural}
                </p>
                {natives[k].note && <p className="muted">{natives[k].note}</p>}
              </div>
            )}
          </li>
        ))}
      </ol>

      {gate.gate}
      {note && <p role="status">{note}</p>}

      {!outcome ? (
        <>
          <label className="stack">
            <span>{t('talk.yourLine')}</span>
            <textarea
              ref={input}
              className="tl"
              lang={tl}
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && draft.trim()) {
                  e.preventDefault();
                  void send();
                }
              }}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
          <AccentBar chars={pack.input?.accentBar} lang={tl} target={input} value={draft} onChange={setDraft} label={t('session.accents')} />
          <SpeakBox
            mode="dictate"
            lang={tl}
            onText={(x) => {
              setDraft(x);
              setDictated(true);
              input.current?.focus();
            }}
          />
          {dictated && <p className="muted small">{t('talk.dictated')}</p>}
          <div className="row bottom">
            <button type="button" className="btn btn-primary btn-study" disabled={!draft.trim() || gate.busy} onClick={() => void send()}>
              {gate.busy ? t('talk.waiting') : t('talk.send')}
            </button>
            <button type="button" className="btn btn-study" disabled={learnerTurns === 0 || gate.busy} onClick={() => void finish()}>
              {t('talk.finish')}
            </button>
          </div>
          <p className="muted small">
            {t('talk.sendNote')}
            {turnsLeft !== undefined && ` ${t('talk.turnsLeft', { n: turnsLeft })}`}
          </p>
        </>
      ) : (
        <Report outcome={outcome} tl={tl} added={added} captured={captured} onCapture={(w) => void capture(w)} />
      )}
    </Screen>
  );
}

function Report({ outcome, tl, added, captured, onCapture }: { outcome: ConversationOutcome; tl: string; added: number; captured: string[]; onCapture(w: string): void }) {
  const t = useTAi();
  const nav = useNav();
  const r = outcome.report;
  const reg = (x: string) => t(`register.${x}` as MessageKey);
  return (
    <section className="stack" data-testid="talk-report">
      <h2>{t('talk.report')}</h2>
      <p>{t(`talk.goal.${r.goalReached}` as MessageKey)}</p>
      <p>{r.summary}</p>
      <h3>{t('talk.registerTitle')}</h3>
      <p className="small">{t('write.registerResult', { target: reg(r.registerReport.overall.target), detected: reg(r.registerReport.overall.detected) })}</p>
      {r.registerReport.lines.length > 0 && (
        <ul className="stack" data-testid="register-lines">
          {r.registerReport.lines.map((l, k) => (
            <li key={k} className="small">
              <span className="tl" lang={tl}>
                {l.learnerText}
              </span>{' '}
              → <span lang={tl}>{l.nativeAlternative}</span>
              {l.registerLabel ? ` (${reg(l.registerLabel)})` : ''} — {l.issue}
            </li>
          ))}
        </ul>
      )}
      {outcome.corrections.length > 0 && (
        <>
          <h3>{t('talk.corrections')}</h3>
          <ul className="stack" data-testid="corrections">
            {outcome.corrections.map((c, k) => (
              <li key={k} className="small">
                <span className="err" lang={tl}>
                  {c.original}
                </span>{' '}
                → <span lang={tl}>{c.correction}</span> — {c.ladder.explicit}
              </li>
            ))}
          </ul>
        </>
      )}
      {outcome.newWordsWanted.length > 0 && (
        <>
          <h3>{t('talk.wordsWanted')}</h3>
          <ul className="stack">
            {outcome.newWordsWanted.map((w) => (
              <li key={w} className="row">
                <span lang={tl}>{w}</span>
                {captured.includes(w) ? (
                  <span className="small muted">{t('talk.captured')}</span>
                ) : (
                  <button type="button" className="linkbtn" onClick={() => onCapture(w)}>
                    {t('talk.capture')}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <p role="status">{added > 1 ? t('write.added', { n: added }) : added === 1 ? t('write.addedOne') : t('talk.saved')}</p>
      <p className="muted small">{t('write.aiNote')}</p>
      <button type="button" className="btn btn-primary btn-study" onClick={() => nav.go('/talk')}>
        {t('common.done')}
      </button>
    </section>
  );
}
