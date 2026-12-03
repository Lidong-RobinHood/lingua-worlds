// UI_SPEC §3.12 seasonal calendar (M6): the Home strip (events in their window now, ALGORITHMS §21) and the calendar
// view per pack — region (device, or the learner's per-pack override, ADR-0010), coming up, later this year and the
// archive (nothing is locked by date). Pack data, AI-drafted and visibly unreviewed. Never touches scheduling.
import { activeEvents, archivedEvents, upcomingEvents } from '@lw/core';
import type { ActiveEvent, PackCalendarEvent, ProfileLangRow } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';

/** Day key → "6 January" in the UI language (UTC arithmetic: the key is already a local civil date). */
function dayLabel(key: string, uiLang: string): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  try {
    return new Intl.DateTimeFormat(uiLang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d));
  } catch {
    return key;
  }
}

function regionOf(row: ProfileLangRow | undefined, device: string | undefined): string | undefined {
  return row?.calendarRegion ?? device;
}

/** Home strip: "This week: Día de Reyes · …" for the study packs (UI_SPEC §3.2). */
export function CultureStrip() {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const { langs } = useProfile();
  const today = s.clock.localDayKey(s.clock.now());
  const items = langs
    .filter((l) => l.enabled && l.role === 'study')
    .flatMap((l) => {
      const pack = s.packs.find((p) => p.pack.manifest.lang === l.lang)?.pack;
      if (!pack?.calendar) return [];
      return activeEvents(pack.calendar.events, today, regionOf(l, s.deviceRegion()), pack.calendar.tables).map((a) => ({ a, lang: l.lang, bcp47: pack.manifest.bcp47 }));
    })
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

function EventRow({ a, bcp47, support, uiLang, when }: { a: ActiveEvent; bcp47: string; support: string[]; uiLang: string; when: string }) {
  const e = a.event as PackCalendarEvent;
  const noteLang = [uiLang, ...support].find((l) => e.note[l]) ?? Object.keys(e.note)[0];
  return (
    <li className="card stack" data-testid="calendar-event" data-id={e.id}>
      <p>
        <strong lang={bcp47}>{e.name}</strong> <span className="muted small">{when}</span>
      </p>
      {noteLang && (
        <p className="small" lang={noteLang}>
          {e.note[noteLang]}
        </p>
      )}
    </li>
  );
}

export function CalendarView({ lang }: { lang: string }) {
  const s = useServices();
  const { t, lang: uiLang } = useI18n();
  const nav = useNav();
  const { profile, langs, reload } = useProfile();
  const pack = s.packs.find((p) => p.pack.manifest.lang === lang)?.pack;
  const row = langs.find((l) => l.lang === lang);
  const device = s.deviceRegion();
  const region = regionOf(row, device);
  if (!profile || !pack?.calendar) return null;
  const cal = pack.calendar;
  const today = s.clock.localDayKey(s.clock.now());
  const now = activeEvents(cal.events, today, region, cal.tables);
  const next = upcomingEvents(cal.events, today, region, cal.tables).filter((u) => !now.some((a) => a.event.id === u.event.id));
  const past = archivedEvents(cal.events, today, region, cal.tables).filter((p) => !now.some((a) => a.event.id === p.event.id));
  const codes = [...new Set(cal.events.flatMap((e) => e.regionScope))].filter((c) => c !== '*').sort();
  const regionName = (c: string) => {
    try {
      return new Intl.DisplayNames([uiLang], { type: 'region' }).of(c.split('-')[0]!) + (c.includes('-') ? ` (${c})` : '');
    } catch {
      return c;
    }
  };
  const save = async (value: string) => {
    if (!row) return;
    const { calendarRegion: _old, ...rest } = row;
    await s.repos.core.putProfileLang({ ...rest, ...(value ? { calendarRegion: value } : {}), updatedAt: s.clock.now().getTime() });
    await reload();
  };
  const support = profile.supportLangs;
  const when = (a: ActiveEvent) => (a.offsetDays === 0 ? t('calendar.today') : a.offsetDays < 0 ? t('calendar.inDays', { n: -a.offsetDays, date: dayLabel(a.date, uiLang) }) : t('calendar.daysAgo', { n: a.offsetDays, date: dayLabel(a.date, uiLang) }));
  return (
    <Screen title={t('calendar.title', { lang: pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      <label htmlFor="cal-region">{t('calendar.region')}</label>
      <select id="cal-region" value={row?.calendarRegion ?? ''} onChange={(e) => void save(e.target.value)}>
        <option value="">{t('calendar.regionDevice', { region: device ? regionName(device) : t('calendar.regionNone') })}</option>
        {codes.map((c) => (
          <option key={c} value={c}>
            {regionName(c)}
          </option>
        ))}
      </select>
      <p className="muted small">{t('calendar.help')}</p>
      <h2>{t('calendar.now')}</h2>
      {now.length === 0 ? <p className="muted">{t('calendar.nothingNow')}</p> : <ul className="stack collectibles" data-testid="calendar-now">{now.map((a) => <EventRow key={a.event.id} a={a} bcp47={pack.manifest.bcp47} support={support} uiLang={uiLang} when={when(a)} />)}</ul>}
      <h2>{t('calendar.next')}</h2>
      <ul className="stack collectibles" data-testid="calendar-next">
        {next.slice(0, 8).map((a) => (
          <EventRow key={a.event.id} a={a} bcp47={pack.manifest.bcp47} support={support} uiLang={uiLang} when={dayLabel(a.date, uiLang)} />
        ))}
      </ul>
      {past.length > 0 && (
        <details>
          <summary>{t('calendar.archive')}</summary>
          <ul className="stack collectibles" data-testid="calendar-archive">
            {past.map((a) => (
              <EventRow key={a.event.id} a={a} bcp47={pack.manifest.bcp47} support={support} uiLang={uiLang} when={dayLabel(a.date, uiLang)} />
            ))}
          </ul>
        </details>
      )}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}
