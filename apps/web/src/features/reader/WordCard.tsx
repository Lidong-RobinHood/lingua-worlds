// Owner decision 10 Dec 2026 (ADR-0074): a tapped word in the reader opens a small card right under its sentence (not a
// sheet at the bottom of the screen) with two tabs: Word (reading, meaning, part of speech, level) and Grammar (how the
// form is built, the word's grammar facts, and the grammar points the text was written for). The full word sheet stays
// one tap away ("More about this word"). Same honest sources as the sheet: nothing is invented, an unknown word says so.
import { useEffect, useRef, useState } from 'react';
import { helpLangs, introOf } from '@lw/core';
import type { UnitIntro } from '@lw/core';
import { Icon } from '../../ui/components/Icon';
import { useTReader } from './useTReader';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { RubyWord } from './TapWords';
import type { OpenWord } from './useWordLookup';

type Tab = 'word' | 'grammar';

export function WordCard({ word, entry, grammarIds, onMore, onClose }: { word: OpenWord; entry: PackEntry; grammarIds?: readonly string[]; onMore(): void; onClose(): void }) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const t = useTReader();
  const { profile } = useProfile();
  const pack = entry.pack;
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  const { sheet, source, guarded } = word;
  const [tab, setTab] = useState<Tab>('word');
  const [points, setPoints] = useState<UnitIntro[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const support = [...helpLangs(profile), uiLang];
  const pick = (g: Record<string, string> | undefined) => {
    if (!g) return undefined;
    const l = support.find((x) => g[x]) ?? Object.keys(g)[0];
    return l ? { l, text: g[l]! } : undefined;
  };

  useEffect(() => {
    setTab('word');
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [word]);
  useEffect(() => {
    let live = true;
    setPoints([]);
    if (!grammarIds?.length) return;
    void s.repos.lang(pack.manifest.lang).then(async (repo) => {
      const rows = (await Promise.all(grammarIds.map((id) => repo.getUnit(id)))).filter((r) => r?.kind === 'grammar');
      if (live) setPoints(rows.map((r) => introOf(r!, helpLangs(profile), pack.manifest.grammarFormLang)));
    });
    return () => {
      live = false;
    };
  }, [s, pack, grammarIds, profile]);

  const first = sheet.senses[0];
  // the sheet's rule in short: the own gloss in the most preferred support language, else the licensed dictionary's first senses
  const dictOf = (): { l: string; text: string } | undefined => {
    const d = first?.dict;
    if (!d) return undefined;
    const l = support.find((x) => d[x]?.length) ?? Object.keys(d).find((x) => d[x]?.length);
    return l ? { l, text: d[l]!.slice(0, 2).map((x) => x.text).join('; ') } : undefined;
  };
  const own = first ? pick(first.glosses) : undefined;
  const dict = dictOf();
  const meaning = own && (!dict || support.indexOf(own.l) <= support.indexOf(dict.l)) ? own : (dict ?? own);
  const pos = first ? (pick(first.pos) ?? (dict ? pick(first.dict?.[dict.l]?.[0]?.pos) : undefined)) : undefined;
  const sentence = !guarded && (sheet.via === 'none' || sheet.guessed) ? pick(source.gloss) : undefined;
  const facts = sheet.facts.map(pick).filter((x): x is { l: string; text: string } => !!x);
  const hasGrammar = !!sheet.parts?.length || facts.length > 0 || points.length > 0;
  const tabId = (x: Tab) => `word-card-tab-${x}`;

  return (
    <div
      ref={ref}
      className="word-card"
      role="dialog"
      aria-label={t('wordCard.label')}
      data-testid="word-card"
      lang={uiLang}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="word-card-head">
        <span className="tl word-card-word" lang={tl} data-testid="word-card-word">
          <RubyWord text={sheet.headword} spans={sheet.inflected ? sheet.headRuby : (sheet.surfaceRuby ?? sheet.headRuby)} show={show} />
        </span>
        {sheet.reading && (
          <span className="small muted" lang={tl}>
            {sheet.reading}
          </span>
        )}
        <button type="button" className="iconbtn word-card-close" aria-label={t('common.close')} onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      </div>
      <div role="tablist" className="word-card-tabs" aria-label={t('wordCard.tabs')}>
        {(['word', 'grammar'] as const).map((x) => (
          <button
            key={x}
            type="button"
            role="tab"
            id={tabId(x)}
            aria-selected={tab === x}
            aria-controls="word-card-panel"
            tabIndex={tab === x ? 0 : -1}
            onClick={() => setTab(x)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const next = x === 'word' ? 'grammar' : 'word';
                setTab(next);
                (e.currentTarget.parentElement?.querySelector(`#${tabId(next)}`) as HTMLButtonElement | null)?.focus();
              }
            }}
          >
            {t(x === 'word' ? 'wordCard.word' : 'wordCard.grammar')}
          </button>
        ))}
      </div>
      <div id="word-card-panel" role="tabpanel" tabIndex={0} aria-labelledby={tabId(tab)} className="stack word-card-panel" data-testid={`word-card-${tab}`}>
        {tab === 'word' ? (
          <>
            {meaning ? (
              <p className="word-gloss" lang={meaning.l} data-testid="word-card-meaning">
                {meaning.text}
              </p>
            ) : (
              <p className="muted small">{t('lookup.none')}</p>
            )}
            <p className="row word-chips">
              {pos && (
                <span className="word-chip" lang={pos.l}>
                  {pos.text}
                </span>
              )}
              {first?.level && <span className="word-chip">{t('word.level', { level: first.level })}</span>}
            </p>
            {sheet.inflected && !sheet.guessed && (
              <p className="small">
                {t('word.inText')}:{' '}
                <span className="tl" lang={tl}>
                  {show(sheet.surface)}
                </span>
              </p>
            )}
            {sentence && (
              <p className="small">
                {t('lookup.sentence')}: <span lang={sentence.l}>{sentence.text}</span>
              </p>
            )}
          </>
        ) : hasGrammar ? (
          <>
            {sheet.parts && sheet.parts.length > 0 && (
              <>
                <p className="word-h">{t('word.breakdown')}</p>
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
              </>
            )}
            {facts.length > 0 && (
              <ul className="word-facts">
                {facts.map((f, i) => (
                  <li key={i} lang={f.l}>
                    {f.text}
                  </li>
                ))}
              </ul>
            )}
            {points.length > 0 && (
              <>
                <p className="word-h">{t('wordCard.points')}</p>
                <ul className="stack plain" data-testid="word-card-points">
                  {points.map((p, i) => (
                    <li key={i}>
                      <strong lang={p.headlineLang ?? tl}>{p.headline}</strong>
                      {p.meaning !== p.headline && (
                        <span className="small" lang={p.meaningLang}>
                          {' '}
                          · {p.meaning}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : (
          <p className="muted small" data-testid="word-card-no-grammar">
            {t('wordCard.noGrammar')}
          </p>
        )}
      </div>
      <button type="button" className="linkbtn word-card-more" data-testid="word-card-more" onClick={onMore}>
        {t('wordCard.more')}
      </button>
    </div>
  );
}
