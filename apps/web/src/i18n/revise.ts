// ADR-0096 Revise: the quick revision round's own strings, loaded with it (not part of the start-up catalog, UI_SPEC §10).
// Copy rules (UI_SPEC §11): no streak, no loss, no "overdue"; stopping is always fine.
export const reviseEn = {
  'revise.tile': 'Revise',
  'revise.slabSub': 'A quick round over words and patterns you have met',
  'revise.title': 'Revise',
  'revise.lead': 'A quick round over the words and patterns you have already met, the shakiest first. Answers count like normal practice, but this round never counts towards mastery; that still needs spaced recalls in lessons.',
  'revise.progress': '{n} of {total} done',
  'revise.fromMemory': 'From memory',
  'revise.comesBack': 'It comes back soon',
  'revise.rightSoon': 'Right. It comes back soon',
  'revise.hear': 'Hear it again',
  'revise.once': 'Once more',
  'revise.result': '{n} of {total} from memory',
  'revise.factMany': '“{word}” had about a {pct}% chance of coming back. Now it should hold for about {days} days.',
  'revise.factOne': '“{word}” had about a {pct}% chance of coming back. Now it should hold for about a day.',
  'revise.more': '{n} more',
  'revise.stop': 'Stop here',
  'revise.nothing': 'Everything you have met is holding well, so there is nothing to revise right now.',
  'revise.noneMet': 'You have not met any words or patterns yet. A first lesson comes first.',
  'revise.nextLesson': 'Go to the next lesson',
} as const;
export type ReviseKey = keyof typeof reviseEn;
