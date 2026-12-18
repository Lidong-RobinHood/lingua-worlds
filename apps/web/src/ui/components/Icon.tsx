// ADR-0048 icon set: own work, drawn on a 24-px grid with round strokes (DESIGN_PROVENANCE.md). Decorative: the
// button around an icon always carries a text label or an aria-label.
const P: Record<string, string> = {
  home: 'M4 11.5 12 4l8 7.5M6.5 10v9.5h4V15h3v4.5h4V10',
  learn: 'M7 20c-2.5 0-3.5-2-2.5-3.5S8 14 10 13s3.5-3 2-4.5S9 7 9 5.5M15 4.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm-9 15.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0',
  library: 'M5 4.5h4v15H5zM10 4.5h4v15h-4zM15.2 5.6l3.7-1.2 3.4 14.2-3.7 1.2z',
  practice: 'M14.5 5.5 18.5 9.5M5 19l1-4.5L15.5 5a1.5 1.5 0 0 1 2.1 0l1.4 1.4a1.5 1.5 0 0 1 0 2.1L9.5 18Z',
  progress: 'M5 19.5V13M10 19.5V8.5M15 19.5V11M20 19.5V5',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4.4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4.4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5 10 17.5 19 7',
  plus: 'M12 5v14M5 12h14',
  chevron: 'M9 5l7 7-7 7',
  book: 'M4 5.5c3-1 5.5-1 8 1 2.5-2 5-2 8-1v13c-3-1-5.5-1-8 1-2.5-2-5-2-8-1zM12 6.5v13',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  ear: 'M8 9a4 4 0 1 1 8 0c0 3-3 3.5-3 6.5a2.5 2.5 0 0 1-5 0M10.5 9.5a1.5 1.5 0 0 1 3 0',
  inbox: 'M4 13.5 6.5 5h11l2.5 8.5V19H4zM4 13.5h5a3 3 0 0 0 6 0h5',
  star: 'M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z',
  flag: 'M6 20V4.5M6 5h10l-2 3.5 2 3.5H6',
  sparkle: 'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18',
  calendar: 'M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4',
  trophy: 'M8 4.5h8v5a4 4 0 0 1-8 0zM8 6.5H5a3 3 0 0 0 3 4M16 6.5h3a3 3 0 0 1-3 4M12 13.5v3M8.5 20h7l-1-3.5h-5z',
  globe: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM4 12h16M12 4c2.5 2.5 2.5 13.5 0 16M12 4c-2.5 2.5-2.5 13.5 0 16',
  play: 'M8 5.5v13l10-6.5z',
  info: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 11v5M12 8v.5',
  more: 'M5 12h.5M12 12h.5M19 12h.5',
  down: 'M6 9.5l6 6 6-6',
  speaker: 'M4.5 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  slow: 'M4 16.5h13a3 3 0 0 0 3-3v-1a2 2 0 0 0-4 0M5.5 16.5a5.5 5.5 0 0 1 10 0M7 16.5V19M14 16.5V19M17.5 10.5v.5',
  offline: 'M4 4l16 16M7 17.5h9.5a3.5 3.5 0 0 0 1.6-6.6M15.6 9.2A5 5 0 0 0 9 7.2M6.6 9.8A4 4 0 0 0 7 17.5',
  undo: 'M8 5 4 9l4 4M4.5 9H14a5 5 0 0 1 0 10h-3',
  clock: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 7.5V12l3 2',
  shield: 'M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6z',
  save: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
  bolt: 'M13 3.5 6 13.5h5l-1 7 7-10h-5z',
  mic: 'M12 4a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 5 0v-5A2.5 2.5 0 0 0 12 4ZM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3',
  chat: 'M4.5 6.5h15v10h-8l-4 3v-3h-3z',
  train: 'M7 4.5h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM5 11h14M8.5 14.5h.5M15 14.5h.5M8 17.5 6 20.5M16 17.5l2 3',
  pin: 'M12 20.5s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10ZM12 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  person: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20a7 7 0 0 1 14 0',
  headphones: 'M5 15v-3a7 7 0 0 1 14 0v3M5 14.5h2.5v5H5zM16.5 14.5H19v5h-2.5z',
  stairs: 'M4 19.5h4.5V15H13v-4.5h4.5V6H20',
  quiz: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM9.8 9.5a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .9-1 1.6v.3M12 16.5v.5',
  // ADR-0082 (design A): lesson card tools
  keyboard: 'M3.5 6.5h17v11h-17zM7 10h.5M10.5 10h.5M14 10h.5M17 10h.5M8 14h8',
  pieces: 'M3.5 6.5h7.5v4.5H3.5zM13 6.5h7.5v4.5H13zM7 13h10v4.5H7z',
  bulb: 'M9.5 18h5M10.5 21h3M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.4.9 1 .9 1.7v.3h4.6v-.3c0-.7.3-1.3.9-1.7A5.5 5.5 0 0 0 12 3.5Z',
  unsure: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM9.5 10v.5M14.5 10v.5M9 15.2c1.8-.9 4.2-.3 6-.9',
  tap: 'M10 12V5.5a1.5 1.5 0 0 1 3 0V11M13 10.5a1.5 1.5 0 0 1 3 0V12M16 11.5a1.5 1.5 0 0 1 3 0v3.5a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.9-2.5l-2.4-3.4a1.5 1.5 0 0 1 2.4-1.8L10 15.5',
  // ADR-0084: "Can't listen now" (speaker with a cross) and "Can't speak now" (microphone struck through)
  mute: 'M4.5 9.5v5h3.5l4.5 4v-13l-4.5 4zM16 9.5l5 5M21 9.5l-5 5',
  // ADR-0085: the day / night switch
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  moon: 'M19.5 14.6A7.5 7.5 0 0 1 9.4 4.5a7.5 7.5 0 1 0 10.1 10.1Z',
  micOff: 'M9.5 9.5v2a2.5 2.5 0 0 0 4.3 1.7M14.5 9V6.5a2.5 2.5 0 0 0-4.6-1.3M6.5 11.5a5.5 5.5 0 0 0 9.4 3.9M17.5 11.5c0 .6-.1 1.1-.2 1.6M12 17v3M4 4l16 16',
};
export type IconName = keyof typeof P;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={P[name]} />
    </svg>
  );
}
