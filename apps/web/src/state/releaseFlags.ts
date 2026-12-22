/**
 * What this build shows. A release is built with VITE_FREE_TALK=off until the free chat has passed its safety check
 * (ADR-0098, ADR-0105): the prepared talks stay, "Chat freely" is not offered and its address leads to the talk list.
 */
export const FREE_TALK: boolean = import.meta.env.VITE_FREE_TALK !== 'off';
