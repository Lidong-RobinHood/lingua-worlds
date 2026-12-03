// UI_SPEC §3.5 lookup bottom sheet: [▶ sentence] [+ capture]. The gloss comes from the pack's own units; a
// dictionary entry only when the pack ships a licensed one (with its credit). Nothing is invented: an unknown word
// says so and can still be kept. [✓ known] is not offered (ADR-0042: no self-declared knowledge without evidence).
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { LookupHit, ReaderText } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';

export function LookupSheet({ hit, text, entry, onClose }: { hit: LookupHit; text: ReaderText; entry: PackEntry; onClose(): void }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const { profile } = useProfile();
  const pack = entry.pack;
  const tl = pack.manifest.bcp47;
  const [kept, setKept] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setKept(false);
    head.current?.focus();
  }, [hit]);
  const support = [...(profile?.supportLangs ?? []), uiLang];
  const glossOf = (g: Record<string, string>) => {
    const l = support.find((x) => g[x]) ?? Object.keys(g)[0];
    return l ? { l, text: g[l]! } : undefined;
  };
  const e = hit.entries[0];
  const keep = async () => {
    if (!profile) return;
    await s.reader.capture({ profileId: profile.id, lang: pack.manifest.lang, text: e && hit.via !== 'unit' ? e.headword : hit.surface, ...(e ? { lemmaKey: e.lemmaKey } : {}), context: text.text, source: 'reader', sourceRef: text.id });
    setKept(true);
  };
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') onClose();
  };
  const playable = !!text.audio && s.clips.has(pack.manifest.lang, text.audio.clipHash);
  return (
    <section className="sheet card stack" role="dialog" aria-modal="false" aria-labelledby="lookup-head" data-testid="lookup" data-via={hit.via} onKeyDown={onKey}>
      <h2 id="lookup-head" tabIndex={-1} ref={head} className="tl" lang={tl}>
        {pack.text.typography.display(hit.surface)}
      </h2>
      {hit.entries.map((x) => {
        const g = glossOf(x.glosses);
        return (
          <div key={x.unitId} className="stack">
            {x.headword.toLocaleLowerCase(tl) !== hit.surface.toLocaleLowerCase(tl) && (
              <p className="tl" lang={tl}>
                {x.headword}
              </p>
            )}
            {x.reading && (
              <p className="small">
                {t('lookup.reading')}: <span lang={tl}>{x.reading}</span>
              </p>
            )}
            {x.ipa && (
              <p className="small">
                {t('lookup.ipa')}: <span translate="no">/{x.ipa}/</span>
              </p>
            )}
            {g && (
              <p data-testid="lookup-gloss" lang={g.l}>
                {g.text}
              </p>
            )}
          </div>
        );
      })}
      {hit.via === 'dictionary' &&
        hit.dict?.map((d, k) => {
          const g = glossOf(Object.fromEntries(Object.entries(d.senses).map(([l, v]) => [l, v.join('; ')])));
          return (
            <div key={k}>
              <p className="tl" lang={tl}>
                {d.headword}
                {d.reading && <span className="small"> ({d.reading})</span>}
              </p>
              {g && <p lang={g.l}>{g.text}</p>}
            </div>
          );
        })}
      <p className="muted small">{hit.via === 'unit' ? t('lookup.fromUnits') : hit.via === 'deinflect' ? t('lookup.fromUnitsBase') : hit.via === 'dictionary' ? pack.dictionary?.credit : t('lookup.none')}</p>
      <div className="row">
        {playable && (
          <button type="button" className="btn" onClick={() => void s.clips.play(pack.manifest.lang, text.audio!.clipHash)}>
            ▶ {t('lookup.playSentence')}
          </button>
        )}
        {kept ? (
          <p role="status">{t('lookup.captured')}</p>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => void keep()}>
            {t('lookup.capture')}
          </button>
        )}
        <button type="button" className="btn" onClick={onClose}>
          {t('lookup.close')}
        </button>
      </div>
    </section>
  );
}
