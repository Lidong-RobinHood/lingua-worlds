import { useEffect, useState } from 'react';
import { useServices } from '../../state/services';
import { useWorld } from '../../state/world';

const withoutIds = (svg: string) => svg.replace(/\sid="/g, ' data-slot="');

/** A world's mascot as a small round avatar (decorative). Other worlds' art loads on demand and is cached. */
export function MascotAvatar({ lang }: { lang: string }) {
  const s = useServices();
  const w = useWorld();
  const def = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack.world;
  const [svg, setSvg] = useState<string | undefined>();
  const shown = def && w.def?.id === def.id ? w.art?.mascots[def.defaultMascot] : undefined;
  useEffect(() => {
    if (!def || shown) return;
    let live = true;
    void w.artFor(def.id).then((a) => live && setSvg(a?.mascots[def.defaultMascot]));
    return () => {
      live = false;
    };
  }, [def, shown, w.artFor]);
  const art = shown ?? svg;
  return <span className="lang-avatar mascot-slot" data-expr="happy" aria-hidden="true" {...(art ? { dangerouslySetInnerHTML: { __html: withoutIds(art) } } : {})} />;
}
