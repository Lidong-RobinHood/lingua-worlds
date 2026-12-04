// ADR-0048 addendum 2 — each language is its own space. The top bar of every tab shows THE current language (the
// world's mascot and the language's own name, never a flag); a tap opens the language sheet. Switching changes the
// whole app at once: colours, mascot, scene art and every tab's content (state/profile `switchLang`).
import { Suspense, lazy, useEffect, useState } from 'react';
import { Icon } from './Icon';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { MascotAvatar } from './MascotAvatar';

const LangSheet = lazy(() => import('./LangSheet').then((m) => ({ default: m.LangSheet })));

export function LangSwitch() {
  const s = useServices();
  const { t } = useI18n();
  const { currentLang } = useProfile();
  const [open, setOpen] = useState(false);
  if (!currentLang) return <span />;
  const m = s.packs.find((p) => p.pack.manifest.lang === currentLang)?.pack.manifest;
  const name = m?.displayName.native ?? currentLang;
  return (
    <>
      <button type="button" className="langbtn" data-testid="lang-switch" data-lang={currentLang} aria-haspopup="dialog" aria-label={`${t('home.lang')}: ${name}`} onClick={() => setOpen(true)}>
        <MascotAvatar lang={currentLang} />
        <span className="langbtn-name" lang={m?.bcp47}>
          {name}
        </span>
        <Icon name="down" size={18} />
      </button>
      {open && (
        <Suspense fallback={null}>
          <LangSheet onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}

/** Shown only while the device is offline (the app keeps working: everything is on the device). */
export function OfflineBadge() {
  const { online } = useServices();
  const { t } = useI18n();
  const [on, setOn] = useState(() => online?.get() ?? true);
  useEffect(() => {
    if (!online) return;
    setOn(online.get());
    return online.subscribe(setOn);
  }, [online]);
  if (on) return null;
  return (
    <span className="offline-badge" role="status" data-testid="offline-badge" title={t('shell.offlineHelp')}>
      <Icon name="offline" size={18} /> {t('shell.offline')}
    </span>
  );
}
