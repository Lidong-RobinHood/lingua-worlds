// ADR-0048 bottom tab bar: Today · Path · Practice · Library · Me (Progress + Settings live in Me). Hidden in
// lessons, the commute player / car mode, placement and challenges (App.tsx decides). Buttons, not links: hash routes.
import { Icon, type IconName } from './Icon';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import type { MessageKey } from '../../i18n';

export type TabId = 'today' | 'path' | 'practice' | 'library' | 'me';
const TABS: { id: TabId; icon: IconName; label: MessageKey }[] = [
  { id: 'today', icon: 'home', label: 'tab.today' },
  { id: 'path', icon: 'learn', label: 'tab.path' },
  { id: 'practice', icon: 'practice', label: 'tab.practice' },
  { id: 'library', icon: 'library', label: 'tab.library' },
  { id: 'me', icon: 'progress', label: 'tab.me' },
];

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
  if (head === 'story') return 'practice';
  if ((head === 'read' || head === 'write' || head === 'talk') && !arg) return 'practice';
  return undefined;
}

export function TabBar({ active, lang }: { active: TabId | undefined; lang: string | undefined }) {
  const { t } = useI18n();
  const nav = useNav();
  return (
    <nav className="tabbar" aria-label={t('tab.nav')} data-testid="tabbar">
      <div className="tabbar-inner">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="tab"
            data-tab={tab.id}
            data-href={`#${tabHref(tab.id, lang)}`}
            {...(active === tab.id ? { 'aria-current': 'page' as const } : {})}
            onClick={() => nav.go(tabHref(tab.id, lang))}
          >
            <span className="tab-ico">
              <Icon name={tab.icon} />
            </span>
            {t(tab.label)}
          </button>
        ))}
      </div>
    </nav>
  );
}
