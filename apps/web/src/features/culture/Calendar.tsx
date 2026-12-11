// UI_SPEC §3.12 seasonal calendar (M6): the calendar view per pack (the Home strip lives in CultureStrip.tsx so this
// screen stays out of the Today bundle) — region (the language's own region(s), or the learner's remembered choice, which may
// be the device region; ADR-0057 amending ADR-0010), coming up, later this year and the
// archive (nothing is locked by date). Pack data, AI-drafted and visibly unreviewed. Never touches scheduling.
import { activeEvents, archivedEvents, upcomingEvents, helpLangs } from '@lw/core';
import type { ActiveEvent, PackCalendarEvent } from '@lw/core';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { regionOf } from './CultureStrip';
import { usePackCalendar } from './usePackCalendar';
import { dayLabel } from './calendarLabels';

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
  const cal = usePackCalendar(pack);
  if (!profile || !pack?.calendar || !cal) return null;
  const resolved = regionOf(row, cal, device);
  const region = resolved.regions;
  const today = s.clock.localDayKey(s.clock.now());
  const now = activeEvents(cal.events, today, region, cal.tables);
  const next = upcomingEvents(cal.events, today, region, cal.tables).filter((u) => !now.some((a) => a.event.id === u.event.id));
  const past = archivedEvents(cal.events, today, region, cal.tables).filter((p) => !now.some((a) => a.event.id === p.event.id));
  const codes = [...new Set(cal.events.flatMap((e) => e.regionScope))].filter((c) => c !== '*').sort();
  const home = cal.homeRegions;
  // the device region stays a manual choice even when this pack has no events for it (ADR-0057)
  const choices = device && !codes.includes(device) ? [device, ...codes] : codes;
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
  const support = helpLangs(profile);
  const when = (a: ActiveEvent) => (a.offsetDays === 0 ? t('calendar.today') : a.offsetDays < 0 ? t('calendar.inDays', { n: -a.offsetDays, date: dayLabel(a.date, uiLang, today) }) : t('calendar.daysAgo', { n: a.offsetDays, date: dayLabel(a.date, uiLang, today) }));
  return (
    <Screen title={t('calendar.title', { lang: pack.manifest.displayName.native ?? lang })} back={{ label: t('common.back'), onClick: () => nav.go('/') }}>
      <label htmlFor="cal-region">{t('calendar.region')}</label>
      <select id="cal-region" value={row?.calendarRegion ?? ''} onChange={(e) => void save(e.target.value)}>
        <option value="">
          {home.length > 0
            ? t('calendar.regionPack', { region: home.map(regionName).join(', ') })
            : t('calendar.regionDevice', { region: device ? regionName(device) : t('calendar.regionNone') })}
        </option>
        {choices.map((c) => (
          <option key={c} value={c}>
            {c === device && !codes.includes(c) ? t('calendar.regionDevice', { region: regionName(c) }) : regionName(c)}
          </option>
        ))}
      </select>
      <p className="muted small">{t('calendar.help')}</p>
      {/* ADR-0057: the default is the language's own region; only a manually chosen region can come up empty — then say so and name its regions */}
      {resolved.source === 'manual' && row?.calendarRegion && now.length + next.length + past.length === 0 && codes.length > 0 && (
        <p className="card" role="status" data-testid="calendar-other-region">
          {t('calendar.noneForRegion', { region: regionName(row.calendarRegion), regions: codes.map(regionName).join(', ') })}
        </p>
      )}
      <h2>{t('calendar.now')}</h2>
      {now.length === 0 ? <p className="muted">{t('calendar.nothingNow')}</p> : <ul className="stack collectibles" data-testid="calendar-now">{now.map((a) => <EventRow key={a.event.id} a={a} bcp47={pack.manifest.bcp47} support={support} uiLang={uiLang} when={when(a)} />)}</ul>}
      {next.length > 0 && (
        <>
          <h2>{t('calendar.next')}</h2>
          <ul className="stack collectibles" data-testid="calendar-next">
            {next.slice(0, 8).map((a) => (
              <EventRow key={a.event.id} a={a} bcp47={pack.manifest.bcp47} support={support} uiLang={uiLang} when={dayLabel(a.date, uiLang, today)} />
            ))}
          </ul>
        </>
      )}
      {past.length > 0 && (
        <details>
          <summary>{t('calendar.archive')}</summary>
          <ul className="stack collectibles" data-testid="calendar-archive">
            {past.map((a) => (
              <EventRow key={a.event.id} a={a} bcp47={pack.manifest.bcp47} support={support} uiLang={uiLang} when={dayLabel(a.date, uiLang, today)} />
            ))}
          </ul>
        </details>
      )}
      <p className="muted small">{t('common.unreviewed')}</p>
    </Screen>
  );
}
