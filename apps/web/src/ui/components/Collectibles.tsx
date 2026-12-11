// Progress metaphor (UI_SPEC §3.11, §4.4; LANGUAGE_PACK_SPEC §3.16): the art hook for collectibles screens and the
// album shown on Progress. Any world's art can be shown (its SVGs only; never its theme CSS). Data is the same in
// every world; only the art differs.
import { InfoButton } from './InfoButton';
import { useEffect, useState } from 'react';
import type { LanguagePack, WorldArt } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useWorld } from '../../state/world';

export function useWorldArt(worldId: string | undefined): WorldArt | undefined {
  const w = useWorld();
  const [art, setArt] = useState<WorldArt | undefined>();
  useEffect(() => {
    let live = true;
    if (worldId) void w.artFor(worldId).then((a) => live && setArt(a));
    return () => {
      live = false;
    };
  }, [w, worldId]);
  return art;
}

/** One collectible's art (decorative; the caller gives the accessible name). */
export function CollectibleArt({ worldId, designId }: { worldId: string; designId: string }) {
  const art = useWorldArt(worldId);
  const svg = art?.collectibles[designId];
  return svg ? <span className="collectible-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} /> : null;
}

/** The pack's album: every design, earned ones in colour; an earned piece opens its back (TL phrase + gloss). */
export function MetaphorAlbum({ pack, earned, glossLang }: { pack: LanguagePack; earned: readonly string[]; glossLang: string }) {
  const { t, lang } = useI18n();
  const world = pack.world;
  const art = useWorldArt(world?.id);
  const [open, setOpen] = useState<string | undefined>();
  if (!world) return null;
  const m = world.progressMetaphor;
  const have = new Set(earned);
  const name = m.name[lang] ?? m.id;
  const back = m.collectibles.find((c) => c.id === open);
  return (
    <div className="card stack" data-testid="metaphor" data-metaphor={m.id}>
      <p className="j-h2-info">
        <span>
          <strong>{name}</strong> · <span data-testid="metaphor-count">{t('metaphor.count', { n: m.collectibles.filter((c) => have.has(c.id)).length, total: m.collectibles.length })}</span>
        </span>
        <InfoButton about={name} testId="metaphor-info">
          <p>{t('metaphor.help')}</p>
        </InfoButton>
      </p>
      <ul className="metaphor-grid">
        {m.collectibles.map((c) => {
          const got = have.has(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                className="metaphor-slot"
                data-earned={got}
                aria-label={got ? pack.text.typography.display(c.phrase) : t('metaphor.notYet')}
                aria-disabled={!got}
                {...(got ? { lang: pack.manifest.bcp47 } : {})}
                onClick={() => got && setOpen(open === c.id ? undefined : c.id)}
                dangerouslySetInnerHTML={{ __html: art?.collectibles[c.id] ?? '' }}
              />
            </li>
          );
        })}
      </ul>
      {back && (
        <div className="metaphor-back stack" data-testid="metaphor-back" aria-label={t('metaphor.back')} role="group">
          <p className="tl" lang={pack.manifest.bcp47}>
            {pack.text.typography.display(back.phrase)}
          </p>
          <p className="muted" lang={glossLang}>
            {back.backText[glossLang] ?? back.backText[pack.manifest.supportLanguages[0] ?? ''] ?? ''}
          </p>
          <p className="muted small">{t('common.unreviewed')}</p>
          <button type="button" className="linkbtn" onClick={() => setOpen(undefined)}>
            {t('metaphor.close')}
          </button>
        </div>
      )}
    </div>
  );
}
