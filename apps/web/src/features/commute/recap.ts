// The pending recap shared by the commute player and Home's recap card (kept apart so Home does not load the player).
import type { Episode, RecapItem } from '@lw/core';

export const RECAP_KEY = 'commuteRecap';
export interface PendingRecap {
  episode: Episode;
  items: (RecapItem & { text: string })[];
}
