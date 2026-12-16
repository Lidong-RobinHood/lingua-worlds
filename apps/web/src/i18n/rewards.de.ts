// de part of rewards.ts (loaded with the reward card, Progress and Settings only, UI_SPEC §10).
import type { RewardsKey } from './rewards';

export const rewardsDe: Record<RewardsKey, string> = {
  'week.title': 'Diese Woche',
  'week.label': 'Diese Woche: {done} von {goal} Übungstagen',
  'week.progress': '{done} von {goal} Tagen',
  'week.reached': 'Wochenziel erreicht – schön.',
  'week.change': 'Wochenziel ändern',
  'week.offer.title': 'Wie viele Tage pro Woche passen dir?',
  'week.offer.body': 'Wähle ein Wochenziel statt eines Tagesziels. Jeder Übungstag zählt; jede Woche beginnt am Montag neu.',
  'week.offer.keep': '{n} Tage pro Woche behalten',
  'week.option': '{n} Tage',
  'week.settingTitle': 'Wochenziel',
  'week.settingHelp': 'An wie vielen Tagen pro Woche du üben möchtest. Jede Woche beginnt am Montag neu.',
  'week.saved': 'Wochenziel: {n} Tage',
  'celebrate.known': '{n} sicher gelernt',
  'celebrate.knownBody': 'Du hast {n} Wörter und Grammatikpunkte an zwei Tagen mit mindestens einer Woche Abstand in verschiedenen Sätzen abgerufen und jeweils in einem neuen Satz verwendet. Das ist echtes Können.',
  'celebrate.met': 'Die ersten {n} kennengelernt',
  'celebrate.metBody': 'Du hast {n} Wörter und Grammatikpunkte kennengelernt. Sie sind auf dem Weg, sicher zu sitzen.',
  'celebrate.week': 'Wochenziel erreicht',
  'celebrate.weekBody': '{done} Übungstage diese Woche – genau wie geplant.',
  'celebrate.ok': 'Schön, danke',
  'badges.title': 'Meilensteine',
  'badges.empty': 'Dein erster Meilenstein kommt, wenn du 10 Wörter und Grammatikpunkte kennengelernt hast.',
  'badges.known': '{n} sicher gelernt',
  'badges.met': '{n} kennengelernt',
  'badges.help': '„Sicher gelernt“ folgt der ehrlichen Regel oben; „kennengelernt“ zählt alles, was du begonnen hast. Erreichte Meilensteine bleiben.',
};
