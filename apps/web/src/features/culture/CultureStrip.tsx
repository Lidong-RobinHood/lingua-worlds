// UI_SPEC §3.12 / §3.2: the Home culture strip (events in their window now, ALGORITHMS §21). Kept apart from the
// calendar screen so the screen loads lazily and stays out of the Today bundle (UI_SPEC §10).
import { activeEvents } from '@lw/core';
import type { PackCalendarEvent, ProfileLangRow } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { usePackCalendar } from './usePackCalendar';

export function regionOf(row: ProfileLangRow | undefined, device: string | undefined): string | undefined {
  return row?.calendarRegion ?? device;
}

/** Home strip: "This week: Día de Reyes · …" for the study packs (UI_SPEC §3.2). */
export function CultureStrip() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { langs, currentLang } = useProfile();
  const today = s.clock.localDayKey(s.clock.now());
  const row = langs.find((l) => l.enabled && l.role === 'study' && l.lang === currentLang);
  const pack = row ? s.packs.find((p) => p.pack.manifest.lang === row.lang)?.pack : undefined;
  const cal = usePackCalendar(pack);
  const items = (row && pack && cal ? activeEvents(cal.events, today, regionOf(row, s.deviceRegion()), cal.tables).map((a) => ({ a, lang: row.lang, bcp47: pack.manifest.bcp47 })) : [])
    .slice(0, 4);
  if (!items.length) return null;
  return (
    <p className="small" data-testid="culture-strip">
      <span className="muted">{t('calendar.thisWeek')}</span>{' '}
      {items.map((x, k) => (
        <span key={x.a.event.id}>
          {k > 0 && ' · '}
          <button type="button" className="linkbtn" lang={x.bcp47} onClick={() => nav.go(`/calendar/${encodeURIComponent(x.lang)}`)}>
            {(x.a.event as PackCalendarEvent).name}
          </button>
        </span>
      ))}
    </p>
  );
}
