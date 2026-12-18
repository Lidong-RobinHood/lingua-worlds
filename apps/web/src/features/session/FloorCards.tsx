// ALGORITHMS §9 immersion-floor screens: opener (TL voice first), natural-speed moment, culture touch, echo output.
// ADR-0082 (design A): a short kicker with an icon per screen (the help sentence behind ⓘ), the steps as icons, the big
// round speaker first.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { echoPieces, piecesTokenizer } from '@lw/core';
import type { CheckMode, ClipPlayer, LanguagePack, PiecesSet, PlanItem } from '@lw/core';
import { PiecesAnswer } from './PiecesAnswer';
import { FALLBACK_UI_LANG as FALLBACK_NOTE_LANG } from '../../i18n';
import { languageName, useI18n } from '../../state/i18n';
import { AccentBar } from '../../ui/components/AccentBar';
import { ListenButtons } from '../../ui/components/Kit';
import type { PackEntry } from '../../state/services';
import { TapText } from './TapText';
import { naturalLead } from './naturalLead';
import { ListenCard } from './ListenCard';
import { CardHead, StepDots, ToolPill, CardMore } from './CardBits';
import { Icon } from '../../ui/components/Icon';
import './tasks.css';

/** Enter advances: the main button takes the focus without scrolling the card away. */
const focusQuietly = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

type Glossed = { text: string; gloss: Record<string, string>; audio?: { clipHash: string } };

function Meaning({ item, support }: { item: Glossed; support: string[] }) {
  const { t } = useI18n();
  const lang = support.find((l) => item.gloss[l]) ?? Object.keys(item.gloss)[0];
  if (!lang) return null;
  return (
    <details className="meaning">
      <summary>
        <Icon name="globe" size={18} />
        <span>{t('floor.meaning')}</span>
      </summary>
      <p lang={lang}>{item.gloss[lang]}</p>
    </details>
  );
}

/** Voice first: the TL text stays hidden until the clips were played (or the learner asks for it). */
/** The culture line's note in the app language; data without a translation falls back to English, labelled. */
function CultureNote({ note, gloss, support }: { note: string; gloss: Record<string, string> | undefined; support: string[] }) {
  const { t, lang: ui } = useI18n();
  const l = gloss ? support.find((x) => gloss[x]) : undefined;
  if (l) return <p className="muted" lang={l} data-testid="culture-note">{gloss![l]}</p>;
  const src = gloss ? Object.keys(gloss)[0] ?? FALLBACK_NOTE_LANG : FALLBACK_NOTE_LANG;
  return (
    <p className="muted" data-testid="culture-note">
      {src !== ui && <span className="small">{t('common.onlyIn', { lang: languageName(src, ui) })} </span>}
      <span lang={src}>{gloss?.[src] ?? note}</span>
    </p>
  );
}

export function Listenable({ pack, entry, clips, items, textFirst, support, after, steps, lead }: { /** ADR-0092: read as text, one short passage leads and the rest folds under More */ lead?: boolean; /** ADR-0068: numbered steps above the player ("say": the Say it card is offered) */ steps?: { say: boolean }; pack: LanguagePack; /** with it, the shown lines are tap-for-meaning */ entry?: PackEntry; clips: ClipPlayer; items: Glossed[]; textFirst: boolean; support: string[]; /** shown with the text, never before the voice */ after?: ReactNode }) {
  const { t } = useI18n();
  const lang = pack.manifest.lang;
  const playable = items.filter((x) => x.audio && clips.has(lang, x.audio.clipHash));
  const [shown, setShown] = useState(textFirst || playable.length === 0);
  const playing = useRef(false);
  useEffect(() => () => clips.stop(), [clips]);
  async function playAll(rate = 1) {
    if (playing.current) return;
    playing.current = true;
    try {
      for (const x of playable) if (!(await clips.play(lang, x.audio!.clipHash, { rate }))) break;
    } finally {
      playing.current = false;
      setShown(true);
    }
  }
  const split = lead && textFirst ? naturalLead(items) : undefined;
  const lines = (xs: readonly Glossed[]) =>
    xs.map((x, k) => (
      <div key={k} className="stack">
        {entry ? (
          <TapText entry={entry} text={x.text} gloss={x.gloss} audio={x.audio} />
        ) : (
          <p className="tl" lang={pack.manifest.bcp47}>
            {pack.text.typography.display(x.text)}
          </p>
        )}
        <Meaning item={x} support={support} />
      </div>
    ));
  return (
    <div className="stack">
      <div className="listen-stage">
      {steps && (
        <StepDots
          testId="floor-steps"
          current={playable.length > 0 && !shown ? 0 : playable.length > 0 ? 1 : 0}
          steps={[
            ...(playable.length > 0 ? [{ icon: 'speaker' as const, text: t('floor.step.listen') }] : []),
            { icon: 'book' as const, text: t('floor.step.read') },
            ...(steps.say ? [{ icon: 'mic' as const, text: t('floor.step.say') }] : []),
          ]}
        />
      )}
      {playable.length > 0 && <ListenButtons clips={clips} lang={lang} testId="floor-listen" onPlay={playAll} variant={textFirst ? 'icons' : 'hero'} />}
      </div>
      {shown ? (
        <>
          {lines(split ? split.lead : items)}
          {split && split.more.length > 0 && <CardMore testId="natural-more">{lines(split.more)}</CardMore>}
        </>
      ) : (
        <div className="card-tools">
          <ToolPill icon="book" short={t('floor.showText')} label={t('floor.showText')} onClick={() => setShown(true)} />
        </div>
      )}
      {shown && after}
    </div>
  );
}

/** `extra`: an optional note under the opener or the culture touch (§9.7 theme of the day, media corner; ADR-0053).
 * On the opener it appears with the scene text — after the voice, or when the learner asks for the text (voice first). */
export function FloorCard({ item, pack, entry, clips, support, mode, onDone, onSeen, extra, sayIt, onEcho, now, onListen, tool, piecesFirst }: { /** ADR-0088: the echo starts with word pieces (the beginner on-ramp) */ piecesFirst?: boolean; /** ADR-0084: the "Can't listen now" tool in the card head (opener, natural-speed moment) */ tool?: ReactNode; /** ADR-0072 addendum: the opener's question ("listen, then answer") */ now?: () => number; onListen?: (r: { correct: boolean }) => void; /** ADR-0056: reports the checked echo line */ onEcho?: (text: string, response: string, correct: boolean, exact: boolean) => void; item: PlanItem; pack: LanguagePack; entry?: PackEntry; clips: ClipPlayer; support: string[]; mode: CheckMode; onDone(): void; onSeen?: (contentId: string) => void; extra?: ReactNode; /** ADR-0055 addendum: the optional "Say it" card for a line of this screen — shown with the text, after the voice */ sayIt?: ReactNode }) {
  const { t } = useI18n();
  // UI_SPEC §3.12: a culture item shown in a session goes onto the culture shelf (`seen`)
  const seenId = item.kind === 'culture' ? item.item.id : undefined;
  useEffect(() => {
    if (seenId) onSeen?.(seenId);
  }, [seenId]); // once per culture screen
  const cont = (
    <button type="button" className="btn btn-primary btn-wide bottom" ref={focusQuietly} onClick={onDone}>
      {t('session.next')}
    </button>
  );
  const e = entry ? { entry } : {};
  if (item.kind === 'opener' && item.question && clips.has(pack.manifest.lang, item.question.audio.clipHash))
    return (
      <div data-testid="floor-opener" data-seconds={item.seconds} data-text-first="0" data-asks="1">
        <ListenCard
          opener
          testId="opener-listen"
          task={item.question}
          pack={pack}
          clips={clips}
          now={now ?? (() => 0)}
          onAnswer={(r) => onListen?.(r)}
          onDone={onDone}
          tool={tool}
          reveal={
            <div className="stack">
              {item.scenes.map((x, k) => (
                <div key={k} className="stack">
                  {entry ? <TapText entry={entry} text={x.text} gloss={x.gloss} audio={x.audio} /> : <p className="tl" lang={pack.manifest.bcp47}>{pack.text.typography.display(x.text)}</p>}
                  <Meaning item={x} support={support} />
                </div>
              ))}
              {sayIt}
              {/* ADR-0090 (item 13): verdict, the line and its meaning stay; the scene's title and description fold */}
              {extra && <CardMore testId="opener-more">{extra}</CardMore>}
            </div>
          }
        />
      </div>
    );
  if (item.kind === 'opener')
    return (
      <div className="stack" data-testid="floor-opener" data-seconds={item.seconds} data-text-first={item.textFirst ? '1' : '0'}>
        {/* ADR-0092 (Fable pass 2, item 10): read, not heard — after "Can't listen" (or with sound off) the kicker says so */}
        <CardHead icon={item.textFirst ? 'book' : 'headphones'} label={item.textFirst ? t('floor.sceneRead') : t('floor.scene')}>
          {tool}
        </CardHead>
        <Listenable pack={pack} {...e} clips={clips} items={item.scenes} textFirst={item.textFirst} support={support} steps={{ say: !!sayIt }} after={extra || sayIt ? <>{sayIt}{extra && <CardMore testId="opener-more">{extra}</CardMore>}</> : undefined} />
        {cont}
      </div>
    );
  if (item.kind === 'natural')
    return (
      <div className="stack" data-testid="floor-natural">
        {/* ADR-0090 (item 12): read, not heard — the kicker says Read (the help still explains the real-life speed) */}
        <CardHead icon={item.textFirst ? 'book' : 'ear'} label={item.textFirst ? t('quiet.readBadge') : t('floor.natural')} info={<p>{t('floor.naturalHelp')}</p>}>
          {tool}
        </CardHead>
        <Listenable pack={pack} {...e} clips={clips} items={item.items} textFirst={item.textFirst} support={support} steps={{ say: !!sayIt }} after={sayIt} lead />
        {cont}
      </div>
    );
  if (item.kind === 'culture')
    return (
      <div className="stack" data-testid="floor-culture">
        <CardHead icon="flag" label={t('floor.culture')} info={<p>{t('floor.cultureHelp')}</p>} />
        <Listenable pack={pack} {...e} clips={clips} items={[item.item]} textFirst support={support} />
        {item.item.note && <CultureNote note={item.item.note} gloss={item.item.noteGloss} support={support} />}
        {extra}
        {cont}
      </div>
    );
  if (item.kind === 'echo') {
    // §9.7: the theme's playful framing of the same copy-typed line (the check is unchanged)
    const pl = item.prompt ? support.find((l) => item.prompt![l]) : undefined;
    return <Echo text={item.line.text} pack={pack} mode={mode} onDone={onDone} piecesFirst={!!piecesFirst} {...(onEcho ? { onChecked: onEcho } : {})} {...(pl ? { prompt: { text: item.prompt![pl]!, lang: pl } } : {})} />;
  }
  return null;
}

/** §9 output fallback: copy-type a TL line; checked with the pack's normaliser (no FSRS evidence). */
function Echo({ text, pack, mode, onDone, prompt, onChecked, piecesFirst }: { text: string; pack: LanguagePack; mode: CheckMode; onDone(): void; /** ADR-0056: the checked copy-typed line (the journal's fallback candidate) */ onChecked?(text: string, response: string, correct: boolean, exact: boolean): void; prompt?: { text: string; lang: string }; /** ADR-0088 */ piecesFirst: boolean }) {
  const { t } = useI18n();
  const [value, setValue] = useState('');
  const echoRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<'ask' | 'ok' | 'almost'>('ask');
  /** ADR-0092 (Fable pass 2, item 8): the checked line stays on the card, read-only */
  const [answered, setAnswered] = useState('');
  // ADR-0088: the line can also be built from its own word pieces (always offered; first on the beginner on-ramp) —
  // still the learner's verified output, checked the same way, no evidence
  const [pieces, setPieces] = useState<PiecesSet | undefined>();
  const [ready, setReady] = useState(false);
  const [usePieces, setUsePieces] = useState(piecesFirst);
  useEffect(() => {
    let live = true;
    void piecesTokenizer(pack).then((tok) => {
      if (!live) return;
      setPieces(echoPieces(text, tok));
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [pack, text]);
  const checkAnswer = (answer: string, how: CheckMode) => {
    if (!answer.trim()) return;
    const r = pack.check.check(answer, { forms: [text], unitId: '', facet: 'W' }, { mode: how });
    onChecked?.(text, answer, r.correct, r.partial == null);
    setAnswered(answer);
    setState(r.correct ? 'ok' : 'almost');
  };
  const check = () => checkAnswer(value, mode);
  const switchRow = pieces ? (
    <div className="help-row tools-row" data-testid="echo-tools">
      {usePieces ? (
        <ToolPill icon="keyboard" short={t('pieces.typeShort')} label={t('pieces.typeInstead')} testId="type-instead" onClick={() => { setUsePieces(false); setTimeout(() => echoRef.current?.focus(), 0); }} />
      ) : (
        <ToolPill icon="pieces" short={t('pieces.piecesShort')} label={t('pieces.usePieces')} testId="use-pieces" onClick={() => setUsePieces(true)} />
      )}
    </div>
  ) : null;
  const piecesMode = usePieces && !!pieces;
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      check();
    }
  };
  const asking = state === 'ask';
  const building = piecesMode && asking;
  const line = (
    <p className="tl tl-hero echo-line" lang={pack.manifest.bcp47} data-testid="echo-line">
      {pack.text.typography.display(text)}
    </p>
  );
  // while building: the line to copy, the instruction and the built line are pinned together under the top bar
  const head = (
    <>
      {line}
      <p className="echo-ask" data-testid="echo-ask">
        {t('floor.echoBuild')}
      </p>
    </>
  );
  return (
    // ADR-0092 (Fable pass 2, items 8, 9): with pieces the instruction is "Build the line." (a themed "type" prompt would
    // not fit), the line to copy stays pinned under the top bar while the pieces scroll, Check stays docked at the
    // bottom; after Check the built (or typed) line stays visible, read-only — no empty field appears
    <div className="stack echo-card" data-testid="floor-echo" data-text={text} data-pieces={building ? '1' : undefined}>
      <CardHead icon="pen" label={t('floor.echo')} info={<p>{t('floor.echoHelp')}</p>} />
      {!building && line}
      {asking && !piecesMode && (
        <label htmlFor="echo" {...(prompt ? { lang: prompt.lang, 'data-themed': '1' } : { className: 'sr-only' })}>
          {prompt ? prompt.text : t('floor.echoPrompt')}
        </label>
      )}
      {!asking ? (
        <p className="tl echo-answer" lang={pack.manifest.bcp47} data-testid="echo-answer">
          {pack.text.typography.display(answered)}
        </p>
      ) : piecesFirst && !ready ? null : building ? (
        <PiecesAnswer pack={pack} pieces={pieces} lang={pack.manifest.bcp47} display disabled={false} resetKey={text} onSubmit={(a) => checkAnswer(a, 'lenient')} footer={switchRow} grow head={head} />
      ) : (
        <>
          <input id="echo" ref={echoRef} type="text" placeholder={t('floor.echoPrompt')} lang={pack.manifest.bcp47} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKey} autoFocus={!piecesFirst} />
          <AccentBar chars={pack.input?.accentBar} lang={pack.manifest.bcp47} target={echoRef} value={value} onChange={setValue} label={t('session.accents')} />
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={check} disabled={!value.trim()}>
            {t('floor.check')}
          </button>
          {switchRow}
        </>
      )}
      {!asking && (
        <p aria-live="polite" className="verdict-line" data-tone={state === 'ok' ? 'ok' : 'retry'}>
          <Icon name={state === 'ok' ? 'check' : 'sparkle'} size={22} />
          <strong>{state === 'ok' ? t('session.correct') : t('session.notThisTime')}</strong>
        </p>
      )}
      {!asking && (
        <button type="button" className="btn btn-primary btn-wide bottom" ref={focusQuietly} onClick={onDone}>
          {t('session.next')}
        </button>
      )}
    </div>
  );
}

/** ADR-0084: the reading alternative after "Can't speak now" — the line to read, nothing to say, nothing graded. */
export function ReadInstead({ text, pack }: { text: string; pack: LanguagePack }) {
  const { t } = useI18n();
  return (
    <section className="card stack say-read" data-testid="say-read" aria-label={t('quiet.readIt')}>
      <CardHead icon="book" label={t('quiet.readIt')} info={<p>{t('quiet.readItHelp')}</p>} />
      <p className="tl tl-hero" lang={pack.manifest.bcp47}>
        {pack.text.typography.display(text)}
      </p>
    </section>
  );
}
