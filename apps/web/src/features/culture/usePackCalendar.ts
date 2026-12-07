// LANGUAGE_PACK_SPEC §3.15: the pack calendar loads on demand (UI_SPEC §10 start-up budget); undefined until loaded
// or when the pack has none.
import { useEffect, useState } from 'react';
import type { LanguagePack, PackCalendar } from '@lw/core';

export function usePackCalendar(pack: LanguagePack | undefined): PackCalendar | undefined {
  const [cal, setCal] = useState<{ pack: LanguagePack; cal: PackCalendar } | undefined>();
  useEffect(() => {
    if (!pack?.calendar) return;
    let live = true;
    pack.calendar
      .load()
      .then((c) => live && setCal({ pack, cal: c }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [pack]);
  return cal && cal.pack === pack ? cal.cal : undefined;
}
