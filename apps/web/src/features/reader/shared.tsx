// M3 reader helpers shared by the reader, listening, dictation and shadowing screens (UI_SPEC §3.5, §3.6).
// Generic: texts, segmentation, typography and aids all come from the active pack (golden rule 1).
import { helpLangs } from '@lw/core';
import { useEffect, useState } from 'react';
import type { Coverage, ReaderText } from '@lw/core';
import { useTReader } from './useTReader';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';

/** The language to show: `?lang=` when it is enabled, else the learner's current language, else any enabled. */
export function useReaderLang(query?: string): string | undefined {
  const { langs, currentLang } = useProfile();
  const on = langs.filter((l) => l.enabled);
  return on.find((l) => l.lang === query)?.lang ?? currentLang ?? on[0]?.lang;
}

/** `want`: an opened text's id; a course sentence that is not on the device is fetched for it (ADR-0097). */
export function useReaderTexts(lang: string | undefined, want?: string, list?: { upTo: number; through?: string }): { entry?: PackEntry; texts?: ReaderText[]; total?: number } {
  const s = useServices();
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [texts, setTexts] = useState<ReaderText[] | undefined>();
  const [total, setTotal] = useState<number | undefined>();
  useEffect(() => {
    if (!entry || !lang) return;
    let live = true;
    void (async () => {
      // ADR-0050 (Proposed): the pack's PD retellings (capability `pdTexts`), loaded on demand; clips the device
      // cannot find are dropped like the floor's, so no ▶ is offered for them
      const pd = entry.pack.pdTexts;
      const [floor, pdTexts] = await Promise.all([entry.loadFloor(), pd ? pd.load() : undefined]);
      const known = (h: string) => s.clips.has(lang, h);
      const t = await s.reader.texts(
        lang,
        floor,
        pd && pdTexts ? { sentenceSeparator: pd.sentenceSeparator, texts: pdTexts.map((r) => ({ ...r, sentences: r.sentences.map(({ audio, ...x }) => (audio && known(audio.clipHash) ? { ...x, audio } : x)) })) } : undefined,
        { ...(want ? { want } : {}), upTo: list?.upTo ?? 0, ...(list?.through ? { through: list.through } : {}) },
      );
      const n = list ? await s.reader.contextTotal(lang) : undefined;
      if (live) {
        setTexts(t);
        setTotal(n);
      }
    })();
    return () => {
      live = false;
    };
  }, [s, entry, lang, want, list?.upTo, list?.through]);
  return { ...(entry ? { entry } : {}), ...(texts ? { texts } : {}), ...(total !== undefined ? { total } : {}) };
}

export function useCoverage(entry: PackEntry | undefined, texts: readonly ReaderText[] | undefined): Record<string, Coverage> {
  const s = useServices();
  const { profile } = useProfile();
  const [cov, setCov] = useState<Record<string, Coverage>>({});
  useEffect(() => {
    if (!entry || !texts || !profile) return;
    let live = true;
    void s.reader.coverageFor(profile.id, entry.pack, texts).then((c) => live && setCov(c));
    return () => {
      live = false;
    };
  }, [s, entry, texts, profile]);
  return cov;
}

/** First support language of the profile that the text has a gloss in. */
export function useGlossLang(gloss: Record<string, string> | undefined): string | undefined {
  const { profile } = useProfile();
  const { lang } = useI18n();
  if (!gloss) return undefined;
  return [...helpLangs(profile), lang].find((l) => gloss[l]) ?? Object.keys(gloss)[0];
}

export function CoverageBadge({ c }: { c: Coverage | undefined }) {
  const t = useTReader();
  if (!c) return null;
  return (
    <span className="badge" data-testid="coverage" data-band={c.band} title={t('reader.coverageHelp')}>
      {t('reader.coverage', { pct: Math.round(c.lexical * 100), band: t(`reader.band.${c.band}`) })}
    </span>
  );
}

export function sourceKey(t: ReaderText) {
  return `reader.source.${t.source}` as const;
}

export function textHref(kind: 'read' | 'listen' | 'dictation' | 'shadow', id: string, lang: string): string {
  return `/${kind}/${encodeURIComponent(id)}?lang=${encodeURIComponent(lang)}`;
}
