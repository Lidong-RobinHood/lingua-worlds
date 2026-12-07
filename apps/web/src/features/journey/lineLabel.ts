// ADR-0056 §5 (owner decision 7 Dec 2026): the journal says honestly how a line came about — recalled and typed,
// built from word pieces (ADR-0047), or copy-typed from the scene (the floor's echo). A copied line is never
// "written by you".
import type { JournalEntryRow } from '@lw/core';
import type { JourneyKey } from '../../i18n/journey';

export function lineLabelKey(format: JournalEntryRow['lineFormat']): JourneyKey {
  if (format === 'pieces') return 'journey.page.pieces';
  if (format === 'echo') return 'journey.page.echo';
  return 'journey.page.byYou';
}
