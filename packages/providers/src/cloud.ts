// `@lw/providers/cloud` (ADR-0097): the cloud text adapters and the key vault. A separate entry so the app loads them
// with the first AI feature (Settings → AI, writing coach, conversation), not at start-up (UI_SPEC §10 budgets).
export * from './ai';
export * from './platform/keyvault/WebCryptoKeyVault';
