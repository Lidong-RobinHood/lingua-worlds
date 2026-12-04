// ALGORITHMS §11 deep-session blocks (30/60-min screen sessions; UI_SPEC §3.3): meaning-focused input with at most
// three typed questions, an output prompt with self-review, a fluency activity, capture and the "today I can…" line.
// None of these blocks grades or writes review evidence; capture writes to the capture inbox.
import { useState } from 'react';
import { countTokens } from '@lw/core';
import type { ClipPlayer, DeepItem, FloorNatural, LanguagePack } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { Listenable } from './FloorCards';

type Kind = 'input' | 'output' | 'fluency' | 'capture' | 'canDo';
export type DeepOnlyItem = Extract<DeepItem, { kind: Kind }>;
const DEEP_KINDS: ReadonlySet<string> = new Set<Kind>(['input', 'output', 'fluency', 'capture', 'canDo']);
export const isDeepOnly = (x: DeepItem | undefined): x is DeepOnlyItem => !!x && DEEP_KINDS.has(x.kind);

interface Props {
  item: DeepOnlyItem;
  /** every item of the plan (fluency finds its source, an empty input block re-uses the natural-speed moment). */
  all: readonly DeepItem[];
  pack: LanguagePack;
  clips: ClipPlayer;
  support: string[];
  /** situations of the practised items, for the "today I can…" line. */
  situations: string[];
  now(): number;
  onCapture(text: string): Promise<void>;
  onDone(): void;
}

/** Sentence split for the self-review (display only; sentence-final marks of any script). */
const sentences = (text: string) =>
  text
    .split(/(?<=[.!?。！？؟।])\s*/u)
    .map((x) => x.trim())
    .filter(Boolean);

function sourceTexts(all: readonly DeepItem[], id: string): FloorNatural[] {
  const src = all.find((x) => x.id === id);
  if (src?.kind === 'natural') return src.items;
  if (src?.kind === 'input') return src.text ? [{ id: src.text.id, kind: 'passage', text: src.text.text, gloss: src.text.gloss ?? {}, coverageAt: src.text.coverageAt, ...(src.text.audio ? { audio: src.text.audio } : {}) }] : src.extra;
  return [];
}

export function DeepCard(p: Props) {
  const { t } = useI18n();
  const cont = (
    <button type="button" className="btn btn-primary btn-wide bottom" onClick={p.onDone}>
      {t('common.continue')}
    </button>
  );
  if (p.item.kind === 'input') return <InputBlock {...p} item={p.item} cont={cont} />;
  if (p.item.kind === 'output') return <OutputBlock {...p} item={p.item} />;
  if (p.item.kind === 'fluency') return <FluencyBlock {...p} item={p.item} cont={cont} />;
  if (p.item.kind === 'capture') return <CaptureBlock {...p} cont={cont} />;
  return (
    <div className="stack" data-testid="deep-cando">
      <span className="badge">{t('deep.canDo')}</span>
      <p>{t('deep.canDoIntro')}</p>
      {p.situations.length > 0 && (
        <ul>
          {p.situations.slice(0, 3).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {cont}
    </div>
  );
}

function InputBlock({ item, all, pack, clips, support, cont }: Props & { item: Extract<DeepItem, { kind: 'input' }>; cont: JSX.Element }) {
  const { t } = useI18n();
  const own = sourceTexts(all, item.id);
  const fallback = own.length ? [] : sourceTexts(all, 'natural');
  return (
    <div className="stack" data-testid="deep-input" data-questions={item.questions.length}>
      <span className="badge">{t('deep.input')}</span>
      <p className="muted">{t(own.length ? 'deep.inputIntro' : 'deep.inputAgain')}</p>
      <Listenable pack={pack} clips={clips} items={own.length ? own : fallback} textFirst={item.textFirst} support={support} />
      {item.questions.length > 0 && (
        <div className="stack">
          <p className="muted small">{t('deep.questionsNote')}</p>
          {item.questions.map((q) => (
            <label key={q.id} className="stack">
              <span>{q.prompt}</span>
              <textarea rows={2} />
            </label>
          ))}
        </div>
      )}
      {cont}
    </div>
  );
}

function OutputBlock({ item, pack, onDone }: Props & { item: Extract<DeepItem, { kind: 'output' }> }) {
  const { t } = useI18n();
  const [text, setText] = useState('');
  const [stage, setStage] = useState<'write' | 'review'>('write');
  const [picked, setPicked] = useState<Record<number, string>>({});
  const speak = item.mode === 'speak';
  const words = countTokens(text);
  const parts = sentences(text);
  const toggle = (k: number, s: string) =>
    setPicked((x) => {
      const n = { ...x };
      if (k in n) delete n[k];
      else if (Object.keys(n).length < item.rewriteWorst) n[k] = s;
      return n;
    });
  return (
    <div className="stack" data-testid="deep-output" data-mode={item.mode}>
      <span className="badge">{t('deep.output')}</span>
      {item.prompt ? (
        <p className="tl" lang={pack.manifest.bcp47}>
          {pack.text.typography.display(item.prompt.text)}
        </p>
      ) : (
        <p>{t(speak ? 'deep.speakPrompt' : 'deep.writePrompt')}</p>
      )}
      {stage === 'write' ? (
        <>
          {speak ? (
            <p className="muted">{t('deep.speakMinutes', { a: item.speakMinutes?.[0] ?? 3, b: item.speakMinutes?.[1] ?? 4 })}</p>
          ) : (
            <>
              <p className="muted">{t('deep.writeWords', { a: item.words?.[0] ?? 120, b: item.words?.[1] ?? 200 })}</p>
              <label className="stack">
                <span>{t('deep.yourText')}</span>
                <textarea rows={8} lang={pack.manifest.bcp47} value={text} onChange={(e) => setText(e.target.value)} />
              </label>
              <p className="muted small" aria-live="polite">
                {t('deep.words', { n: words })}
              </p>
            </>
          )}
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setStage('review')}>
            {t('deep.reviewIt')}
          </button>
        </>
      ) : (
        <div className="stack" data-testid="deep-selfreview">
          <p>{t(speak || !parts.length ? 'deep.selfReviewSpoken' : 'deep.selfReview', { n: item.rewriteWorst })}</p>
          {item.prompt?.model && (
            <details>
              <summary>{t('deep.model')}</summary>
              <p className="tl" lang={pack.manifest.bcp47}>
                {pack.text.typography.display(item.prompt.model)}
              </p>
            </details>
          )}
          {!speak &&
            parts.map((s, k) => (
              <div key={k} className="stack">
                <label className="row">
                  <input type="checkbox" className="check" checked={k in picked} onChange={() => toggle(k, s)} disabled={!(k in picked) && Object.keys(picked).length >= item.rewriteWorst} />
                  <span lang={pack.manifest.bcp47}>{s}</span>
                </label>
                {k in picked && <textarea aria-label={t('deep.rewrite')} rows={2} lang={pack.manifest.bcp47} value={picked[k]} onChange={(e) => setPicked((x) => ({ ...x, [k]: e.target.value }))} />}
              </div>
            ))}
          {(speak || !parts.length) &&
            Array.from({ length: item.rewriteWorst }, (_, k) => (
              <label key={k} className="stack">
                <span>{t('deep.betterSentence', { i: k + 1 })}</span>
                <textarea rows={2} lang={pack.manifest.bcp47} />
              </label>
            ))}
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={onDone}>
            {t('common.continue')}
          </button>
        </div>
      )}
    </div>
  );
}

function FluencyBlock({ item, all, pack, clips, support, now, cont }: Props & { item: Extract<DeepItem, { kind: 'fluency' }>; cont: JSX.Element }) {
  const { t } = useI18n();
  const texts = sourceTexts(all, item.sourceId);
  const [startedAt, setStartedAt] = useState<number | undefined>();
  const [took, setTook] = useState<number | undefined>();
  const timed = item.activity === 'reread-timed';
  return (
    <div className="stack" data-testid="deep-fluency" data-activity={item.activity}>
      <span className="badge">{t('deep.fluency')}</span>
      <p>{t(`deep.fluency.${item.activity}`)}</p>
      <Listenable pack={pack} clips={clips} items={texts} textFirst={timed} support={support} />
      {timed && (
        <div className="row">
          {startedAt === undefined ? (
            <button type="button" className="btn" onClick={() => (setStartedAt(now()), setTook(undefined))}>
              {t('deep.timerStart')}
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => (setTook(Math.round((now() - startedAt) / 1000)), setStartedAt(undefined))}>
              {t('deep.timerStop')}
            </button>
          )}
          {took !== undefined && <span aria-live="polite">{t('deep.timerTook', { n: took })}</span>}
        </div>
      )}
      {cont}
    </div>
  );
}

function CaptureBlock({ pack, onCapture, cont }: Props & { cont: JSX.Element }) {
  const { t } = useI18n();
  const [text, setText] = useState('');
  const [kept, setKept] = useState<string[]>([]);
  async function add() {
    const x = text.trim();
    if (!x) return;
    await onCapture(x);
    setKept((k) => [...k, x]);
    setText('');
  }
  return (
    <div className="stack" data-testid="deep-capture">
      <span className="badge">{t('deep.capture')}</span>
      <p>{t('deep.captureIntro')}</p>
      <div className="row">
        <input aria-label={t('deep.captureLabel')} lang={pack.manifest.bcp47} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && void add()} />
        <button type="button" className="btn" onClick={() => void add()} disabled={!text.trim()}>
          {t('deep.captureAdd')}
        </button>
      </div>
      {kept.length > 0 && (
        <ul aria-live="polite">
          {kept.map((x, k) => (
            <li key={k} lang={pack.manifest.bcp47}>
              {x}
            </li>
          ))}
        </ul>
      )}
      {cont}
    </div>
  );
}
