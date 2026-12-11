// The five tabs and their routes: Journal · Trip · Practice · Library · Me (Progress + Settings live in Me). The bar
// itself is drawn by the Journey shell (features/journey/JourneyShell.tsx); it is hidden in lessons, at a place, in the
// commute player / car mode, placement and challenges (App.tsx decides).
export type TabId = 'today' | 'path' | 'practice' | 'library' | 'me';

export function tabHref(id: TabId, lang: string | undefined): string {
  const l = lang ? `/${encodeURIComponent(lang)}` : '';
  return id === 'today' ? '/' : id === 'path' ? `/learn${l}` : id === 'library' ? `/library${l}` : id === 'me' ? '/progress' : '/practice';
}

/** Which tab a route belongs to; undefined = no tab bar (lessons, commute/car, placement, challenge, reader items …). */
export function tabOf(head: string | undefined, arg: string | undefined): TabId | undefined {
  if (!head) return 'today';
  if (head === 'learn') return 'path';
  if (head === 'library') return 'library';
  if (head === 'progress' || head === 'settings' || head === 'about' || head === 'languages') return 'me';
  if (head === 'practice' || head === 'capture' || head === 'quests' || head === 'culture' || head === 'calendar') return 'practice';
  if (head === 'story' || head === 'mistakes' || head === 'levels') return 'practice';
  if ((head === 'read' || head === 'write' || head === 'talk') && !arg) return 'practice';
  return undefined;
}
