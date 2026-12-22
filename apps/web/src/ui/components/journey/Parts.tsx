// ADR-0056 "Night train" parts: the ticket, the passport stamp and the guide's portrait. All drawn by code from pack
// data (names, colours, portrait parts) — no image files, no language knowledge here. Uppercase condensed type is for
// ticket labels and headers only (CSS); target-language text keeps its normal case and carries `lang`.
import { useId, type ReactNode } from 'react';
import type { GuidePortrait as PortraitParts } from '@lw/core';
import { Icon, type IconName } from '../Icon';
import { Poster } from './Scene';

export interface TicketStop {
  /** Name in the reader's language (shown small under the target-language name when it differs). */
  label: string;
  /** The same name in the target language (shown big: learners see the language first, owner 11 Dec 2026). */
  tl: string;
}

/** Today's ticket: route and facts above the perforation, the stub below it (the chips for time and place/sound).
 * `from`/`to` are left out for a pack without places. */
export function Ticket({ title, tlLang, from, to, labels, facts, stub }: { title: string; tlLang: string; from?: TicketStop; to?: TicketStop; labels: { from: string; to: string }; facts: { label: string; value: ReactNode; wide?: boolean; icon?: IconName }[]; stub?: ReactNode }) {
  // owner decision 11 Dec 2026 (declutter): pictures instead of field labels — a train for the route, an icon per fact;
  // the labels stay for screen readers
  const stop = (label: string, s: TicketStop) => (
    <div className="j-stop">
      <small className="sr-only">{label}</small>
      <b lang={tlLang}>{s.tl}</b>
      {s.label !== s.tl && <small className="j-quiet">{s.label}</small>}
    </div>
  );
  return (
    <section className="j-ticket" aria-label={title} data-testid="ticket">
      <div className="j-ticket-main">
        {from && to && (
          <div className="j-ticket-route">
            <span className="j-route-ico" aria-hidden="true">
              <Icon name="train" size={20} />
            </span>
            {stop(labels.from, from)}
            <span className="j-arrow" aria-hidden="true">
              →
            </span>
            {stop(labels.to, to)}
          </div>
        )}
        <dl className="j-ticket-facts j-facts-icons">
          {facts.map((f) => (
            <div key={f.label} className={f.wide ? 'wide' : undefined}>
              <dt>
                {f.icon ? (
                  <>
                    <Icon name={f.icon} size={18} />
                    <span className="sr-only">{f.label}</span>
                  </>
                ) : (
                  f.label
                )}
              </dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {stub && <div className="j-ticket-stub">{stub}</div>}
    </section>
  );
}

const cityFont = (s: string) => {
  const len = [...s].length;
  return len <= 3 ? 27 : len <= 6 ? 19 : len <= 10 ? 14 : 11;
};

/** A passport stamp: "I was there". Ring text = the city in the reader's language and the date; centre = the city
 * and place in the target language. */
export function Stamp({ city, cityTl, placeTl, date, tlLang, label, size = 104, fresh = false }: { city: string; cityTl: string; placeTl?: string; date: string; tlLang: string; label: string; size?: number; /** just awarded: plays the stamp-in motion once */ fresh?: boolean }) {
  const id = useId();
  return (
    <svg className={`j-stamp${fresh ? ' fresh' : ''}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label} focusable="false" data-testid="stamp">
      <defs>
        <path id={`${id}t`} d="M17 60A43 43 0 0 1 103 60" />
        <path id={`${id}b`} d="M11 60A49 49 0 0 0 109 60" />
      </defs>
      <circle className="ring" cx="60" cy="60" r="56" strokeWidth="3.5" />
      <circle className="ring" cx="60" cy="60" r="51" strokeWidth="1" />
      <circle className="ring" cx="60" cy="60" r="35" strokeWidth="1.5" />
      <text className="arc" aria-hidden="true">
        <textPath href={`#${id}t`} startOffset="50%" textAnchor="middle">
          {city}
        </textPath>
      </text>
      <text className="arc date" aria-hidden="true">
        <textPath href={`#${id}b`} startOffset="50%" textAnchor="middle">
          {date}
        </textPath>
      </text>
      <path className="ink" aria-hidden="true" d="M13 60l2.2-1.6 2.2 1.6-2.2 1.6zM102.6 60l2.2-1.6 2.2 1.6-2.2 1.6z" />
      <text className="city" x="60" y={placeTl ? 62 : 67} textAnchor="middle" fontSize={cityFont(cityTl)} lang={tlLang} aria-hidden="true">
        {cityTl}
      </text>
      {placeTl && (
        <text className="place" x="60" y="77" textAnchor="middle" fontSize={[...placeTl].length > 12 ? 6.5 : 8.5} lang={tlLang} aria-hidden="true">
          {placeTl}
        </text>
      )}
    </svg>
  );
}

const HAIR_BACK: Record<PortraitParts['hair'], string> = {
  bob: 'M19 26a13 13 0 0 1 26 0v11q0 3-3 3H22q-3 0-3-3z',
  bun: 'M20 27a12 12 0 0 1 24 0v3H20zM27 10a5 5 0 1 1 10 0a5 5 0 1 1-10 0z',
  long: 'M18 27a14 14 0 0 1 28 0v19q-3 3-6 1V30H24v17q-3 2-6-1z',
  short: 'M20 27a12 12 0 0 1 24 0v2H20z',
  wavy: 'M18 27a14 14 0 0 1 28 0v13q2 3-1 5t-3-2-3 1V30H24v15q-1-3-3-1t-3 2-1-5z',
};

/** The guide's portrait in a round frame: the painted head (ADR-0106) over the one drawn from the pack's portrait parts, which stays when the picture cannot load (no photo, no real person). */
export function GuidePortrait({ parts, size = 56, picture }: { parts: PortraitParts; size?: number; /** address of the painted head */ picture?: string | undefined }) {
  if (!picture) return <DrawnPortrait parts={parts} size={size} />;
  return (
    <span className="j-head" style={{ width: size, height: size }} aria-hidden="true">
      <DrawnPortrait parts={parts} size={size} />
      <Poster key={picture} src={picture} testId="guide-picture" />
    </span>
  );
}
function DrawnPortrait({ parts, size }: { parts: PortraitParts; size: number }) {
  const id = useId();
  return (
    <svg className="j-portrait" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="32" cy="32" r="29.5" />
        </clipPath>
      </defs>
      <circle className="bg" cx="32" cy="32" r="30" />
      <g clipPath={`url(#${id}c)`}>
        <path d={HAIR_BACK[parts.hair]} fill={parts.hairColour} />
        <path d="M8 66C8 50 20 45 32 45s24 5 24 21z" fill={parts.top} />
        <path d="M27 36h10v10q-5 4-10 0z" fill={parts.skin} />
        <path d="M23 45.5q9 8 18 0l2 2.5q-11 10-22 0z" fill={parts.detail} />
        <circle cx="32" cy="28" r="10.5" fill={parts.skin} />
        <path d="M21.5 27a10.5 10.5 0 0 1 21 0q-6-5.5-11-4.5-5 .5-10 4.5z" fill={parts.hairColour} />
        <circle cx="28.2" cy="29.5" r="1.1" fill={parts.hairColour} />
        <circle cx="35.8" cy="29.5" r="1.1" fill={parts.hairColour} />
        <path d="M28.8 33.6q3.2 2.6 6.4 0" fill="none" stroke={parts.hairColour} strokeWidth="1.1" strokeLinecap="round" />
        {parts.glasses && <path d="M24.8 29.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0zM32.4 29.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0z" fill="none" stroke={parts.hairColour} strokeWidth="0.9" />}
      </g>
      <circle className="frame" cx="32" cy="32" r="30" />
    </svg>
  );
}
