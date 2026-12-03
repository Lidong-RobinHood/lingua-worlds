// Pack facts the seed prompts need (pipeline data; the runtime manifest lives in packages/packs/<id>/src/manifest.ts).
export const PACK_INFO: Record<string, { name: string; bcp47: string; variety: string; varietyRule: string }> = {
  ja: { name: 'Japanese', bcp47: 'ja-JP', variety: 'Tokyo standard', varietyRule: 'Use standard modern Japanese with natural kanji/kana usage (jōyō kanji); polite (です/ます) for formal and neutral workplace speech, plain forms for casual.' },
  fr: { name: 'French', bcp47: 'fr-FR', variety: 'metropolitan France', varietyRule: 'Use metropolitan French; vous for formal, tu for casual; standard typography in the text (the app adds display spacing).' },
  es: { name: 'Spanish', bcp47: 'es-ES', variety: 'Castilian (Spain)', varietyRule: 'Use Castilian Spanish (Spain): vosotros for informal plural, usted for formal.' },
};

/** Situations rotated over units (owner domains first, then daily life). Language-neutral labels. */
export const SITUATIONS = [
  'supplier email', 'purchase order call', 'logistics update', 'quality meeting', 'production planning',
  'tea tasting', 'office small talk', 'news about the economy', 'business trip', 'restaurant',
  'family weekend', 'train announcement', 'shopping', 'friend chat', 'customer complaint', 'weather and seasons',
  'doctor appointment booking', 'hobby club', 'neighbourhood', 'online review of a product',
];
export const REGISTERS = ['formal', 'neutral', 'casual'] as const;
export const MEDIA = ['speech', 'chat', 'email', 'story', 'news'] as const;
