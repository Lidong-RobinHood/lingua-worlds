// Owner decision 10 Dec 2026 (ADR-0075): a calm banner on the start screen when a new version is ready ("A new version
// is ready · Update"); it is never shown inside a lesson, and the app never reloads by itself (registerType 'prompt').
// After an update, a short "What's new" card lists the changes once; a fresh install shows nothing.
import { useEffect, useState } from 'react';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { RELEASES, WHATS_NEW_SEEN as SEEN, releaseToShow, type Release } from './whatsNew';

export function UpdateBanner() {
  const s = useServices();
  const { t } = useI18n();
  const [ready, setReady] = useState(false);
  // offered only while online: right after an update the app fetches the new version's language files (ADR-0097)
  const [online, setOnline] = useState(s.online?.get() ?? true);
  useEffect(() => s.updateReady.subscribe(setReady), [s]);
  useEffect(() => s.online?.subscribe(setOnline), [s]);
  if (!ready || !online) return null;
  return (
    <div className="card row update-banner" role="status" data-testid="update-banner">
      <Icon name="sparkle" size={20} />
      <span className="grow">{t('home.update.ready')}</span>
      <button type="button" className="btn btn-primary" onClick={() => s.updateReady.apply()}>
        {t('home.update.apply')}
      </button>
    </div>
  );
}

export function WhatsNew() {
  const s = useServices();
  const { t } = useI18n();
  const { profile } = useProfile();
  const [show, setShow] = useState<Release | undefined>();
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void Promise.all([s.repos.core.getSetting<string>(profile.id, SEEN), s.repos.core.listSessions(profile.id, 1)]).then(([seen, sessions]) => {
      if (!live) return;
      const r = releaseToShow(seen ?? undefined, sessions.length > 0);
      setShow(r);
      // a fresh profile starts at the newest release, so the next update is its first "What's new"
      if (seen == null && !r && RELEASES[0]) void s.repos.core.putSetting({ profileId: profile.id, key: SEEN, value: RELEASES[0].id, updatedAt: s.clock.now().getTime() });
    });
    return () => {
      live = false;
    };
  }, [s, profile]);
  if (!show || !profile) return null;
  const done = () => {
    setShow(undefined);
    void s.repos.core.putSetting({ profileId: profile.id, key: SEEN, value: show.id, updatedAt: s.clock.now().getTime() });
  };
  return (
    <section className="card stack whats-new" aria-labelledby="whats-new-h" data-testid="whats-new">
      <h2 id="whats-new-h" className="row-title">
        {t('whatsNew.title')}
      </h2>
      <ul className="stack">
        {Array.from({ length: show.lines }, (_, i) => (
          <li key={i}>{t(`whatsNew.${show.id}.${i + 1}` as 'whatsNew.title')}</li>
        ))}
      </ul>
      <button type="button" className="btn" onClick={done}>
        {t('whatsNew.ok')}
      </button>
    </section>
  );
}
