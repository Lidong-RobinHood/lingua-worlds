// UI_SPEC §3.6 (M3) dictation: listen, type, check with the pack normaliser, word diff with error classes.
// Evidence (ADR-0042): logged as exposure only (L facet, weight 0.15, no rating, never mastery) for the units the
// sentence was written for; floor passages log nothing.
import { useEffect, useRef, useState } from 'react';
import { dictationDiff } from '@lw/core';
import type { DictationResult } from '@lw/core';
import { AccentBar } from '../../ui/components/AccentBar';
import { Pills, Screen, Skeleton } from '../../ui/components/Screen';
import { useTReader } from '../reader/useTReader';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { textHref, useReaderLang, useReaderTexts } from '../reader/shared';
import { usePlayer, SPEEDS, type Speed } from './usePlayer';

export function Dictation({ textId, query }: { textId: string; query: Record<string, string> }) {
  const s = useServices();
  const t = useTReader();
  const nav = useNav();
  const { profile } = useProfile();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang, textId);
  const text = texts?.find((x) => x.id === textId);
  const player = usePlayer(lang, text);
  const [answer, setAnswer] = useState('');
  const [res, setRes] = useState<DictationResult | undefined>();
  const [logged, setLogged] = useState(false);
  const started = useRef(s.clock.now().getTime());
  const input = useRef<HTMLTextAreaElement>(null);
  const composing = useRef(false);
  useEffect(() => () => s.clips.stop(), [s]);
  if (!entry || !texts) return <Skeleton label={t('common.loading')} />;
  const back = () => nav.go(text ? textHref('read', text.id, lang!) : '/read');
  if (!text || !profile)
    return (
      <Screen title={t('dict.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  const pack = entry.pack;
  const tl = pack.input?.inputAttrs.lang ?? pack.manifest.bcp47;
  const check = async () => {
    if (res || !answer.trim()) return;
    const r = dictationDiff(text.text, answer, (x) => pack.text.normalise(x));
    setRes(r);
    const n = await s.reader.dictationExposure({ profileId: profile.id, lang: pack.manifest.lang, text, correct: r.correct, response: answer, rtMs: s.clock.now().getTime() - started.current });
    setLogged(n > 0);
  };
  const ok = res ? res.ops.filter((o) => o.op === 'ok').length : 0;
  const total = res ? res.ops.filter((o) => o.op !== 'extra').length : 0;
  return (
    <Screen title={t('dict.title')} back={{ label: t('common.back'), onClick: back }}>
      <p className="small">{t('dict.intro')}</p>
      {player.playable ? (
        <>
          <button type="button" className="btn btn-primary btn-wide" data-testid="dict-play" onClick={() => void player.play()}>
            ▶ {t('listen.play')}
          </button>
          <Pills<Speed> label={t('listen.speed')} options={SPEEDS} value={player.rate} onChange={player.setRate} render={(r) => `${r}×`} />
        </>
      ) : (
        <p>{t('listen.noClip')}</p>
      )}
      {player.failed && <p className="muted small">{t('listen.cannotPlay')}</p>}
      <label htmlFor="dict-input">{t('dict.label')}</label>
      <textarea
        id="dict-input"
        ref={input}
        rows={3}
        lang={tl}
        value={answer}
        readOnly={!!res}
        autoCapitalize={pack.input?.inputAttrs.autocapitalize ?? 'off'}
        autoCorrect={pack.input?.inputAttrs.autocorrect ?? 'off'}
        spellCheck={false}
        onChange={(e) => setAnswer(e.target.value)}
        onCompositionStart={() => (composing.current = true)}
        onCompositionEnd={() => (composing.current = false)}
        onKeyDown={(e) => {
          // IME-safe (CLAUDE.md known traps): Enter while composing never submits
          if (e.key === 'Enter' && !e.shiftKey && !composing.current && !e.nativeEvent.isComposing) {
            e.preventDefault();
            void check();
          }
        }}
      />
      {!res && <AccentBar chars={pack.input?.accentBar} lang={tl} target={input} value={answer} onChange={setAnswer} label={t('session.accents')} />}
      {!res && (
        <button type="button" className="btn btn-primary btn-wide" disabled={!answer.trim()} onClick={() => void check()}>
          {t('dict.check')}
        </button>
      )}
      {res && (
        <div className="stack" data-testid="dict-result" data-correct={res.correct} aria-live="polite">
          <p>{res.correct ? t('dict.allRight') : t('dict.result', { ok, n: total })}</p>
          <p className="tl" lang={tl} data-testid="dict-diff">
            {res.ops.map((o, k) => (
              <span key={k}>
                {k > 0 && ' '}
                {o.op === 'ok' ? (
                  <span>{o.expected}</span>
                ) : o.op === 'missing' ? (
                  <span className="err">
                    [{o.expected}] <span className="sr-only">{t('dict.missing')}</span>
                  </span>
                ) : o.op === 'extra' ? (
                  <del>
                    {o.got} <span className="sr-only">{t('dict.extra')}</span>
                  </del>
                ) : (
                  <span>
                    <del>{o.got}</del> <ins className="err">{o.expected}</ins>
                  </span>
                )}
              </span>
            ))}
          </p>
          {res.classes.length > 0 && (
            <ul data-testid="dict-classes">
              {res.classes.map((c) => (
                <li key={c}>{t(`dict.cls.${c}`)}</li>
              ))}
            </ul>
          )}
          <p className="small">
            {t('dict.text')}:{' '}
            <span className="tl" lang={pack.manifest.bcp47}>
              {pack.text.typography.display(text.text)}
            </span>
          </p>
          {logged && <p className="muted small">{t('dict.logged')}</p>}
        </div>
      )}
      {text.review === 'unreviewed' && <p className="muted small">{t('common.unreviewed')}</p>}
    </Screen>
  );
}
