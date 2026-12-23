// UI_SPEC §3.5 word detail sheet (ADR-0052 Proposed; replaces the M3 lookup sheet): a bottom sheet with the dictionary
// form in large type (reading aid over it), its reading, the meaning in the learner's support language, part of speech
// and level, the inflection of the tapped form in plain words, an example from the pack's own texts, a breakdown of
// its characters, the status (new / learning / known, from evidence only) and "Add to my words".
// Sources stay honest: pack units, then the pack glossary (AI-drafted entries are labelled), a licensed dictionary only
// when the pack ships one. Nothing is invented: an unknown word says so and shows the sentence's translation.
// Sound: the sentence's pack clip when there is one; the word itself through the device voice (TTS port, local
// voices only) when the device has one for this language.
// ADR-0052 addendum 2: licensed dictionary senses (up to three per language, part of speech in plain words, a
// "common" chip) with the pack's credit line; character meanings, readings, strokes and levels from the pack's
// character dictionary; romanisation of the word and of its line when the learner turned it on (Settings; addendum 4 also puts a line under the text).
import { useEffect, useState } from 'react';
import { romaniseLine, helpLangs } from '@lw/core';
import type { GlossaryIndex, PackCharInfo, PackScript, Romaniser, WordDetailProvider, WordSense, WordStatus } from '@lw/core';
import { Sheet } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { languageName, useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { RubyWord } from './TapWords';
import { useTReader } from './useTReader';
import type { OpenWord } from './useWordLookup';

type Example = { id: string; text: string; gloss: Record<string, string>; audio?: { clipHash: string; durMs: number } };

export function WordSheet({ word, entry, onClose }: { word: OpenWord; entry: PackEntry; onClose(): void }) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const t = useTReader();
  const { profile } = useProfile();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.manifest.bcp47;
  const { sheet, source, guarded } = word;
  const show = (x: string) => pack.text.typography.display(x);
  const [kept, setKept] = useState(false);
  const [status, setStatus] = useState<{ status: WordStatus; captured: boolean } | undefined>();
  const [example, setExample] = useState<Example | undefined>();
  const [script, setScript] = useState<PackScript>({ chars: {} });
  const [charDetails, setCharDetails] = useState<WordDetailProvider | undefined>();
  const [voice, setVoice] = useState(false);
  const [roman, setRoman] = useState<{ r: Romaniser; gx?: GlossaryIndex } | undefined>();
  const chars = script.chars;

  useEffect(() => {
    let live = true;
    setKept(false);
    setStatus(undefined);
    setExample(undefined);
    if (profile) void s.reader.wordStatusFor(profile.id, pack, sheet).then((x) => live && setStatus(x));
    if (!guarded && sheet.exampleIds.length) void s.reader.example(pack, sheet.exampleIds, source.text).then((x) => live && setExample(x));
    if (sheet.chars.length)
      void Promise.all([s.reader.script(pack), s.reader.details(pack)]).then(([x, d]) => {
        if (!live) return;
        setScript(x);
        setCharDetails(d);
      });
    // the learner's "Show romaji"-type setting (profile setting; offered only for packs with a romanisation)
    if (profile && pack.romanisation)
      void s.repos.core.getSetting<boolean>(profile.id, 'showRomanised').then(async (on) => {
        if (!on) return;
        const [r, gx] = await Promise.all([s.reader.romaniser(pack), s.reader.glossary(pack)]);
        if (live && r) setRoman({ r, ...(gx ? { gx } : {}) });
      });
    void (s.tts?.listVoices(tl) ?? Promise.resolve([])).then((v) => live && setVoice(v.length > 0));
    return () => {
      live = false;
    };
  }, [s, pack, profile, sheet, source.text, guarded, tl]);

  const support = [...helpLangs(profile), uiLang];
  const pick = (g: Record<string, string> | undefined) => {
    if (!g) return undefined;
    const l = support.find((x) => g[x]) ?? Object.keys(g)[0];
    return l ? { l, text: g[l]! } : undefined;
  };
  const first = sheet.senses[0];
  // which language a sense shows: dictionary senses in the most preferred support language that has them; an own
  // gloss (curriculum or AI-drafted) only where it is in a more preferred language than any dictionary sense
  const view = (x: WordSense) => {
    const rank = (l: string | undefined) => (l === undefined ? Infinity : support.indexOf(l));
    const dictLang = support.find((l) => x.dict?.[l]);
    const glossLang = support.find((l) => x.glosses[l]);
    const showGloss = !!glossLang && rank(glossLang) < rank(dictLang);
    const dl = dictLang ?? (glossLang || Object.keys(x.glosses).length ? undefined : Object.keys(x.dict ?? {})[0]);
    const g = showGloss || !dl ? pick(x.glosses) : undefined;
    return { dl, dict: dl ? x.dict![dl]! : undefined, g, drafted: !!g && x.drafted === true };
  };
  const views = sheet.senses.map(view);
  const name = pack.romanisation?.name ?? '';
  const label = name.charAt(0).toLocaleUpperCase(uiLang) + name.slice(1);
  const romanOf = (reading: string, pos?: string) => roman?.r.romanise(reading, pos ? { pos } : undefined);
  const wordRoman = roman ? romanOf(sheet.reading ?? sheet.headword, first?.posCode?.split(' ')[0]) : undefined;
  // the tapped line in Latin letters: only when every tap word of it has a reading the pack can romanise
  const lineRoman = roman && !guarded && word.line.length >= 2 ? romaniseLine(word.line, roman.r, (seg) => roman.gx?.find([seg.text, seg.lemma], seg.reading)[0]?.p?.split(' ')[0]) : undefined;
  const keep = async () => {
    if (!profile) return;
    await s.reader.capture({ profileId: profile.id, lang, text: sheet.headword, ...(first?.lemmaKey ? { lemmaKey: first.lemmaKey } : {}), context: source.text, source: source.origin === 'reader' ? 'reader' : 'manual', sourceRef: source.id });
    setKept(true);
  };
  const say = (text: string) => void s.tts?.speak(text, { lang: tl, ...(sheet.reading && text === sheet.headword ? { reading: sheet.reading } : {}) });
  const playable = !guarded && !!source.audio && s.clips.has(lang, source.audio.clipHash);
  const sentence = !guarded && (sheet.via === 'none' || sheet.guessed) ? pick(source.gloss) : undefined;
  const usedDict = sheet.via === 'glossary' && views.some((v) => v.dict);
  const usedDraft = views.some((v) => v.drafted);
  const charRows = sheet.chars.map((c) => ({ c, info: chars[c] })).filter((x): x is { c: string; info: PackCharInfo } => !!x.info);
  const sources: (string | undefined)[] =
    sheet.via === 'unit'
      ? [t('lookup.fromUnits')]
      : sheet.via === 'deinflect'
        ? [t('lookup.fromUnitsBase')]
        : sheet.via === 'glossary'
          ? [usedDict ? sheet.credit : undefined, usedDraft ? t(sheet.guessed ? 'lookup.guessed' : 'lookup.fromGlossary') : undefined, !usedDict && !usedDraft ? t('lookup.fromCurriculum') : undefined]
          : sheet.via === 'dictionary'
            ? [pack.dictionary?.credit]
            : [t('lookup.none')];
  // the character dictionary's credit, when a character row shows its data
  if (script.credit && charRows.some(({ info }) => info.m || info.rd || info.n)) sources.push(script.credit);
  const sourceLines = [...new Set(sources.filter((x): x is string => !!x))];
  const exGloss = pick(example?.gloss);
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
        {wordRoman && (
          <p className="small" data-testid="word-romanised">
            {label}: <span translate="no">{wordRoman}</span>
          </p>
        )}
        <p className="row word-chips">
          {status && (
            <span className="word-chip" data-testid="word-status" data-status={status.status}>
              {t(`word.status.${status.status}`)}
            </span>
          )}
          {first?.common && (
            <span className="word-chip" data-testid="word-common">
              {t('word.common')}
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
          const v = views[i]!;
          const g = v.g;
          const pos = v.dict ? undefined : pick(x.pos);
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
                  {v.drafted && v.dict && <span className="muted small"> · {t('word.draftedTag')}</span>}
                </p>
              )}
              {v.dict && v.dl && v.dl !== uiLang && (
                // ADR-0059: the licensed dictionary has no text in the app language — say which language it is
                <p className="muted small" data-testid="word-dict-lang">
                  {t('word.dictInLang', { lang: languageName(v.dl, uiLang) })}
                </p>
              )}
              {v.dict && (
                <ol className={v.dict.length > 1 ? 'word-dict' : 'word-dict word-dict-one'} lang={v.dl} data-testid="word-dict">
                  {v.dict.map((d, j) => {
                    const dp = pick(d.pos);
                    return (
                      <li key={j}>
                        {dp && (
                          <span className="muted small" lang={dp.l} data-testid="word-dict-pos">
                            {dp.text}
                          </span>
                        )}
                        <span className={j === 0 && !g ? 'word-gloss' : undefined} data-testid={j === 0 && !g ? 'lookup-gloss' : undefined}>
                          {d.text}
                        </span>
                      </li>
                    );
                  })}
                </ol>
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
                const g = pick(info.m) ?? pick(info.g);
                const facts = charDetails?.charFacts?.(info) ?? [];
                return (
                  <li key={c}>
                    <span className="tl word-char" lang={tl}>
                      {c}
                    </span>
                    <span className="small stack">
                      {g && (
                        <span lang={g.l} className="word-char-meaning">
                          {g.text}
                        </span>
                      )}
                      {facts.map((f, j) => {
                        const x = pick(f);
                        return x ? (
                          <span key={j} lang={x.l}>
                            {x.text}
                          </span>
                        ) : null;
                      })}
                      {info.n ? <span>{t('word.strokes', { n: String(info.n) })}</span> : null}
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
        {lineRoman && (
          <section aria-labelledby="word-line-h" data-testid="word-line-romanised">
            <h3 id="word-line-h" className="word-h">
              {t('word.lineRomanised', { name })}
            </h3>
            <p className="small" translate="no">
              {lineRoman}
            </p>
          </section>
        )}
        {sourceLines.map((x) => (
          <p key={x} className="muted small" data-testid="lookup-source">
            {x}
          </p>
        ))}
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
