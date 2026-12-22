// ADR-0077 (owner, 10 Dec 2026): the short script course (e.g. kana) — the chart in small groups; per character a
// memory picture in words, the sound (device voice when it has one) and an example word; then quick practice: "hear it,
// pick it" (near-miss options from the same group) and "see it, type it". Optional and always available as a guide.
// Stores only which groups were practised (profile setting); no review evidence, no FSRS, no mastery (golden rule 6).
import './script.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { groupPassed, groupPractice, helpLangs, soundMatches } from '@lw/core';
import type { ScriptCourse as Course, ScriptChar, ScriptQuestion } from '@lw/core';
import { Screen, Skeleton } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { usePack, useServices } from '../../state/services';

export const scriptKey = (lang: string) => `scriptCourse:${lang}`;
export interface ScriptProgress {
  done: string[];
  dismissed?: boolean;
}

export function ScriptCourse({ lang, groupId }: { lang: string; groupId?: string }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { profile } = useProfile();
  const nav = useNav();
  const entry = usePack(lang);
  const [course, setCourse] = useState<Course | undefined>();
  const [progress, setProgress] = useState<ScriptProgress>({ done: [] });
  const [voice, setVoice] = useState(false);
  const pack = entry?.pack;
  const tl = pack?.manifest.bcp47 ?? lang;
  const support = useMemo(() => [...helpLangs(profile), uiLang], [profile, uiLang]);
  const pick = (g: Record<string, string>) => g[support.find((l) => g[l]) ?? Object.keys(g)[0] ?? ''] ?? '';
  const pickLang = (g: Record<string, string>) => support.find((l) => g[l]) ?? Object.keys(g)[0];

  useEffect(() => {
    if (!pack?.scriptCourse) return;
    let live = true;
    void pack.scriptCourse.load().then((c) => live && setCourse(c));
    void (s.tts?.listVoices(tl) ?? Promise.resolve([])).then((v) => live && setVoice(v.length > 0), () => undefined);
    if (profile) void s.repos.core.getSetting<ScriptProgress>(profile.id, scriptKey(lang)).then((p) => live && p && setProgress(p));
    return () => {
      live = false;
    };
  }, [s, pack, profile, lang, tl]);

  if (!pack?.scriptCourse) return <Screen title={t('script.title')} back={{ label: t('common.back'), onClick: () => nav.go('/') }}><p>{t('script.none')}</p></Screen>;
  if (!course || !profile) return <Skeleton label={t('common.loading')} />;
  const title = course.scripts.map((x) => pick(x.name)).join(' · ');
  const say = (text: string) => voice && void s.tts?.speak(text, { lang: tl });
  const save = (p: ScriptProgress) => {
    setProgress(p);
    void s.repos.core.putSetting({ profileId: profile.id, key: scriptKey(lang), value: p, updatedAt: s.clock.now().getTime() });
  };
  const group = groupId ? course.groups.find((g) => g.id === groupId) : undefined;

  if (group) {
    const next = course.groups[course.groups.indexOf(group) + 1];
    return (
      <Screen title={pick(group.label)} back={{ label: title, onClick: () => nav.go(`/script/${encodeURIComponent(lang)}`) }}>
        <GroupLesson
          key={group.id}
          course={course}
          groupId={group.id}
          chars={group.chars}
          tl={tl}
          voice={voice}
          say={say}
          pick={pick}
          pickLang={pickLang}
          onPassed={() => !progress.done.includes(group.id) && save({ ...progress, done: [...progress.done, group.id] })}
          {...(next ? { onNext: () => nav.go(`/script/${encodeURIComponent(lang)}/${encodeURIComponent(next.id)}`) } : {})}
          onBack={() => nav.go(`/script/${encodeURIComponent(lang)}`)}
        />
      </Screen>
    );
  }

  return (
    <Screen title={title} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      <p className="muted">{t('script.intro')}</p>
      {course.scripts.map((sc) => (
        <section key={sc.id} className="stack" aria-labelledby={`script-${sc.id}`}>
          <h2 id={`script-${sc.id}`} className="section-title">
            {pick(sc.name)}
          </h2>
          <ul className="card flush plain" data-testid={`script-groups-${sc.id}`}>
            {course.groups
              .filter((g) => g.script === sc.id)
              .map((g) => {
                const done = progress.done.includes(g.id);
                return (
                  <li key={g.id}>
                    <button type="button" className="list-row script-row" data-testid="script-group" data-done={done ? '1' : undefined} onClick={() => nav.go(`/script/${encodeURIComponent(lang)}/${encodeURIComponent(g.id)}`)}>
                      <span className="grow">
                        <span className="tl script-preview" lang={tl}>
                          {g.chars.map((c) => c.char).join(' ')}
                        </span>
                        <span className="small muted"> · {pick(g.label)}</span>
                      </span>
                      {done ? (
                        <span className="small" data-testid="script-done">
                          <Icon name="check" size={18} /> {t('script.practised')}
                        </span>
                      ) : (
                        <span aria-hidden="true">→</span>
                      )}
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}

function GroupLesson(p: {
  course: Course;
  groupId: string;
  chars: ScriptChar[];
  tl: string;
  voice: boolean;
  say(text: string): void;
  pick(g: Record<string, string>): string;
  pickLang(g: Record<string, string>): string | undefined;
  onPassed(): void;
  onNext?: () => void;
  onBack(): void;
}) {
  const s = useServices();
  const { t } = useI18n();
  const [mode, setMode] = useState<'learn' | 'practice' | 'done'>('learn');
  const [qs, setQs] = useState<ScriptQuestion[]>([]);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [answer, setAnswer] = useState<{ ok: boolean; given: string } | undefined>();
  const [typed, setTyped] = useState('');
  const focusRef = useRef<HTMLHeadingElement>(null);
  const start = () => {
    setQs(groupPractice(p.course, p.groupId, s.rng.fork(`script-${p.groupId}-${s.clock.now().getTime()}`)));
    setAt(0);
    setRight(0);
    setAnswer(undefined);
    setTyped('');
    setMode('practice');
  };
  const q = qs[at];
  useEffect(() => {
    focusRef.current?.focus({ preventScroll: true });
    if (mode === 'practice' && q?.mode === 'pick' && p.voice) p.say(q.target.char);
  }, [mode, at]);

  if (mode === 'learn')
    return (
      <div className="stack">
        <h2 ref={focusRef} tabIndex={-1} className="row-title">
          {t('script.learn')}
        </h2>
        <ul className="stack plain script-cards">
          {p.chars.map((c) => {
            const ml = p.pickLang(c.mnemonic);
            return (
              <li key={c.char} className="card script-card" data-testid="script-card">
                <div className="row script-card-head">
                  <span className="tl script-glyph" lang={p.tl}>
                    {c.char}
                  </span>
                  <span className="script-sound" translate="no">
                    {c.sound}
                  </span>
                  {p.voice && (
                    <button type="button" className="iconbtn" aria-label={`${t('script.hear')}: ${c.sound}`} onClick={() => p.say(c.char)}>
                      <Icon name="speaker" />
                    </button>
                  )}
                </div>
                <p lang={ml}>{p.pick(c.mnemonic)}</p>
                <p className="small">
                  <span className="tl" lang={p.tl}>
                    {c.word.text}
                  </span>{' '}
                  <span translate="no">({c.word.sound})</span> · {p.pick(c.word.gloss)}
                </p>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn btn-primary btn-wide bottom" data-testid="script-practise" onClick={start}>
          {t('script.practise')}
        </button>
      </div>
    );

  if (mode === 'done' || !q) {
    const passed = groupPassed(right, qs.length);
    return (
      <div className="stack" data-testid="script-result" data-passed={passed ? '1' : '0'}>
        <h2 ref={focusRef} tabIndex={-1} className="row-title">
          {passed ? t('script.passed') : t('script.again')}
        </h2>
        <p>{t('script.score', { right, total: qs.length })}</p>
        {passed && p.onNext && (
          <button type="button" className="btn btn-primary btn-wide" data-testid="script-next" onClick={p.onNext}>
            {t('script.next')}
          </button>
        )}
        <button type="button" className="btn btn-wide" onClick={start}>
          {t('script.practiseAgain')}
        </button>
        <button type="button" className="btn btn-wide" onClick={() => setMode('learn')}>
          {t('script.backToChars')}
        </button>
        <button type="button" className="linkbtn" onClick={p.onBack}>
          {t('script.allGroups')}
        </button>
      </div>
    );
  }

  const check = (given: string) => {
    if (answer) return;
    const ok = q.mode === 'pick' ? given === q.target.char : soundMatches(given, q.target);
    setAnswer({ ok, given });
    if (ok) setRight((n) => n + 1);
  };
  const next = () => {
    setAnswer(undefined);
    setTyped('');
    if (at + 1 >= qs.length) {
      if (groupPassed(right, qs.length)) p.onPassed();
      setMode('done');
    } else setAt(at + 1);
  };
  return (
    <div className="stack script-practice" data-testid="script-question" data-mode={q.mode} data-target={q.target.char}>
      <p className="small muted" aria-live="polite">
        {at + 1} / {qs.length}
      </p>
      {q.mode === 'pick' ? (
        <>
          <h2 ref={focusRef} tabIndex={-1} className="row-title">
            {p.voice ? t('script.hearPick') : t('script.readPick', { sound: q.target.sound })}
          </h2>
          {p.voice && (
            <button type="button" className="btn" onClick={() => p.say(q.target.char)}>
              <Icon name="speaker" /> {t('script.hear')}
            </button>
          )}
          <div className="script-options" role="group" aria-label={t('script.options')}>
            {q.options.map((o) => (
              <button
                key={o}
                type="button"
                className="choice script-option tl"
                lang={p.tl}
                data-testid="script-option"
                data-right={answer && o === q.target.char ? '1' : undefined}
                aria-pressed={answer?.given === o}
                disabled={!!answer}
                onClick={() => check(o)}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed.trim()) check(typed);
          }}
        >
          <h2 ref={focusRef} tabIndex={-1} className="row-title">
            {t('script.seeType')}
          </h2>
          <p className="tl script-glyph script-glyph-big" lang={p.tl} data-testid="script-glyph">
            {q.target.char}
          </p>
          <label className="stack">
            <span className="small">{t('script.typeSound')}</span>
            <input type="text" className="input" data-testid="script-input" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!answer} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          </label>
          {!answer && (
            <button type="submit" className="btn btn-primary" disabled={!typed.trim()}>
              {t('floor.check')}
            </button>
          )}
        </form>
      )}
      {answer && (
        <div className="card stack" role="status" data-testid="script-feedback" data-ok={answer.ok ? '1' : '0'}>
          <p>
            {answer.ok ? t('script.right') : t('script.itWas')}{' '}
            <span className="tl" lang={p.tl}>
              {q.target.char}
            </span>{' '}
            = <span translate="no">{q.target.sound}</span>
          </p>
          {!answer.ok && (
            <p className="small" lang={p.pickLang(q.target.mnemonic)}>
              {p.pick(q.target.mnemonic)}
            </p>
          )}
          <button type="button" className="btn btn-primary" data-testid="script-continue" onClick={next} autoFocus>
            {t('common.continue')}
          </button>
        </div>
      )}
    </div>
  );
}
