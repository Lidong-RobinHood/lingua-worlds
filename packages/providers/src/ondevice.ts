// `@lw/providers/ondevice` (ADR-0066): the browser's built-in on-device model. A separate entry so the app loads it
// with Settings → AI or the first AI request, not at start-up (UI_SPEC §10 budgets).
export * from './ai/OnDeviceLLM';
