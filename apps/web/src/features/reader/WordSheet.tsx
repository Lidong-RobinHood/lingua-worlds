// UI_SPEC §3.5 word detail sheet (ADR-0052 Proposed; replaces the M3 lookup sheet): a bottom sheet with the dictionary
// form in large type (reading aid over it), its reading, the meaning in the learner's support language, part of speech
// and level, the inflection of the tapped form in plain words, an example from the pack's own texts, a breakdown of
// its characters, the status (new / learning / known, from evidence only) and "Add to my words".
// Sources stay honest: pack units, then the pack glossary (AI-drafted entries are labelled), a licensed dictionary only
// when the pack ships one. Nothing is invented: an unknown word says so and shows the sentence's translation.
// Sound: the sentence's pack clip when there is one; the word itself through the device voice (TTS port, local
// voices only) when the device has one for this language.
import { useEffect, useState } from 'react';
import type { PackCharInfo, WordStatus } from '@lw/core';
import { Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { RubyWord } from './TapWords';
import type { OpenWord } from './useWordLookup';

type Example = { id: string; text: string; gloss: Record<string, string>; audio?: { clipHash: string; durMs: number } };

export function WordSheet({ word, entry, onClose }: { word: OpenWord; entry: PackEntry; onClose(): void }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { profile } = useProfile();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.manifest.bcp47;
  const { sheet, source, guarded } = word;
  const show = (x: string) => pack.text.typography.display(x);
  const [kept, setKept] = useState(false);
  const [status, setStatus] = useState<{ status: WordStatus; captured: boolean } | undefined>();
  const [example, setExample] = useState<Example | undefined>();
  const [chars, setChars] = useState<Record<string, PackCharInfo>>({});
  const [voice, setVoice] = useState(false);

  useEffect(() => {
    let live = true;
    setKept(false);
    setStatus(undefined);
    setExample(undefined);
    if (profile) void s.reader.wordStatusFor(profile.id, pack, sheet).then((x) => live && setStatus(x));
    if (!guarded && sheet.exampleIds.length) void s.reader.example(pack, sheet.exampleIds, source.text).then((x) => live && setExample(x));
    if (sheet.chars.length) void s.reader.script(pack).then((x) => live && setChars(x));
    void (s.tts?.listVoices(tl) ?? Promise.resolve([])).then((v) => live && setVoice(v.length > 0));
    return () => {
      live = false;
    };
  }, [s, pack, profile, sheet, source.text, guarded, tl]);

  const support = [...(profile?.supportLangs ?? []), uiLang];
  const pick = (g: Record<string, string> | undefined) => {
    if (!g) return undefined;
    const l = support.find((x) => g[x]) ?? Object.keys(g)[0];
    return l ? { l, text: g[l]! } : undefined;
  };
  const first = sheet.senses[0];
  const keep = async () => {
    if (!profile) return;
    await s.reader.capture({ profileId: profile.id, lang, text: sheet.headword, ...(first?.lemmaKey ? { lemmaKey: first.lemmaKey } : {}), context: source.text, source: source.origin === 'reader' ? 'reader' : 'manual', sourceRef: source.id });
    setKept(true);
  };
  const say = (text: string) => void s.tts?.speak(text, { lang: tl, ...(sheet.reading && text === sheet.headword ? { reading: sheet.reading } : {}) });
  const playable = !guarded && !!source.audio && s.clips.has(lang, source.audio.clipHash);
  const sentence = !guarded && (sheet.via === 'none' || sheet.guessed) ? pick(source.gloss) : undefined;
  const sourceLine =
    sheet.via === 'unit'
      ? t('lookup.fromUnits')
      : sheet.via === 'deinflect'
        ? t('lookup.fromUnitsBase')
        : sheet.via === 'glossary'
          ? t(sheet.guessed ? 'lookup.guessed' : sheet.drafted ? 'lookup.fromGlossary' : 'lookup.fromCurriculum')
          : sheet.via === 'dictionary'
            ? pack.dictionary?.credit
            : t('lookup.none');
  const exGloss = pick(example?.gloss);
  const charRows = sheet.chars.map((c) => ({ c, info: chars[c] })).filter((x): x is { c: string; info: PackCharInfo } => !!x.info);
  const inMyWords = kept || status?.captured;

  return (
    <Sheet
      label={t('lookup.title')}
      onClose={onClose}
      testId="lookup"
      actions={
        <div className="row word-actions">
          {playable && (
            <button type="button" className="btn" onClick={() => void s.clips.play(lang, source.audio!.clipHash)}>
              ▶ {t('lookup.playSentence')}
            </button>
          )}
          {inMyWords ? (
            <p role="status" data-testid="lookup-kept">
              {t('lookup.captured')}
            </p>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => void keep()}>
              {t('lookup.capture')}
            </button>
          )}
        </div>
      }
    >
      <div className="stack word-sheet" data-via={sheet.via} data-testid="word-sheet">
        <div className="word-head">
          <h2 className="tl word-headword" lang={tl} data-testid="word-headword">
            <RubyWord text={sheet.headword} spans={sheet.inflected ? sheet.headRuby : (sheet.surfaceRuby ?? sheet.headRuby)} show={show} />
          </h2>
          {voice && (
            <button type="button" className="iconbtn word-say" aria-label={t('word.say')} data-testid="word-say" onClick={() => say(sheet.headword)}>
              <Icon name="play" />
            </button>
          )}
        </div>
        {sheet.reading && (
          <p className="small" data-testid="lookup-reading">
            {t('lookup.reading')}: <span lang={tl}>{sheet.reading}</span>
          </p>
        )}
        <p className="row word-chips">
          {status && (
            <span className="word-chip" data-testid="word-status" data-status={status.status}>
              {t(`word.status.${status.status}`)}
            </span>
          )}
          {first?.level && (
            <span className="word-chip" data-testid="word-level">
              {t('word.level', { level: first.level })}
            </span>
          )}
        </p>
        {sheet.inflected && !sheet.guessed && (
          <p className="small" data-testid="word-form">
            {t('word.inText')}:{' '}
            <span className="tl" lang={tl}>
              <RubyWord text={sheet.surface} spans={sheet.surfaceRuby} show={show} />
            </span>
          </p>
        )}
        {sheet.base && (
          <p className="small" data-testid="word-base">
            {t('word.base')}:{' '}
            <span className="tl" lang={tl}>
              {show(sheet.base)}
            </span>
          </p>
        )}
        {sheet.senses.map((x, i) => {
          const g = pick(x.glosses);
          const pos = pick(x.pos);
          return (
            <div key={i} className="stack word-sense" data-testid="lookup-entry">
              {i > 0 && (
                <p className="tl" lang={tl}>
                  {show(x.headword)}
                  {x.reading && <span className="small"> · {x.reading}</span>}
                </p>
              )}
              {pos && (
                <p className="muted small" lang={pos.l} data-testid="word-pos">
                  {pos.text}
                </p>
              )}
              {g && (
                <p className="word-gloss" data-testid="lookup-gloss" lang={g.l}>
                  {g.text}
                </p>
              )}
              {x.ipa && (
                <p className="small">
                  {t('lookup.ipa')}: <span translate="no">/{x.ipa}/</span>
                </p>
              )}
            </div>
          );
        })}
        {sheet.facts.length > 0 && (
          <ul className="word-facts" data-testid="word-facts">
            {sheet.facts.map((f, i) => {
              const x = pick(f);
              return x ? (
                <li key={i} lang={x.l}>
                  {x.text}
                </li>
              ) : null;
            })}
          </ul>
        )}
        {sheet.parts && (
          <section aria-labelledby="word-parts-h" data-testid="word-parts">
            <h3 id="word-parts-h" className="word-h">
              {t('word.breakdown')}
            </h3>
            <ol className="word-parts">
              {sheet.parts.map((p, i) => {
                const note = pick(p.note);
                return (
                  <li key={i}>
                    <span className="tl word-part" lang={tl}>
                      {show(p.text)}
                    </span>
                    <span className="small">
                      {p.base && (
                        <span lang={tl} className="word-base">
                          {p.base}
                        </span>
                      )}
                      {note && <span lang={note.l}>{note.text}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
        {example && (
          <section aria-labelledby="word-example-h" data-testid="word-example">
            <h3 id="word-example-h" className="word-h">
              {t('word.example')}
            </h3>
            <p className="tl" lang={tl}>
              {example.audio && s.clips.has(lang, example.audio.clipHash) && (
                <button type="button" className="linkbtn" aria-label={`${t('session.listen')}: ${show(example.text)}`} onClick={() => void s.clips.play(lang, example.audio!.clipHash)}>
                  ▶
                </button>
              )}
              {show(example.text)}
            </p>
            {exGloss && (
              <p className="small" lang={exGloss.l}>
                {exGloss.text}
              </p>
            )}
          </section>
        )}
        {charRows.length > 0 && (
          <section aria-labelledby="word-chars-h" data-testid="word-chars">
            <h3 id="word-chars-h" className="word-h">
              {t('word.chars')}
            </h3>
            <ul className="word-chars">
              {charRows.map(({ c, info }) => {
                const g = pick(info.g);
                return (
                  <li key={c}>
                    <span className="tl word-char" lang={tl}>
                      {c}
                    </span>
                    <span className="small stack">
                      {g && <span lang={g.l}>{g.text}</span>}
                      {info.r?.length ? (
                        <span>
                          {t('word.charReadings')}: <span lang={tl}>{info.r.join('、')}</span>
                        </span>
                      ) : null}
                      {info.w?.length ? <span lang={tl}>{info.w.join(' · ')}</span> : null}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="muted small">{t('word.charNote')}</p>
          </section>
        )}
        <p className="muted small" data-testid="lookup-source">
          {sourceLine}
        </p>
        {sentence && (
          <p className="small" data-testid="lookup-sentence">
            {t('lookup.sentence')}: <span lang={sentence.l}>{sentence.text}</span>
          </p>
        )}
        {guarded && (
          <p className="muted small" data-testid="word-hint-note">
            {t('word.hintNote')}
          </p>
        )}
      </div>
    </Sheet>
  );
}
