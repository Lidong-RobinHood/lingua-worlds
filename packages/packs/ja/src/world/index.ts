// LANGUAGE_PACK_SPEC §3.16 world for ja (ADR-0014): Kitsu-tan and the stamp book. One mascot (park list); the colour
// theme went with ADR-0048 (owner decision 9 Dec 2026): colours and reading type come from the journey data.
// Collectible phrases: AI-drafted, unreviewed. No guilt copy (UI_SPEC §11).
import type { WorldDefinition } from '@lw/core';

export const world: WorldDefinition = {
  id: 'ja',
  mascots: [{ id: 'kitsu-tan', name: 'Kitsu-tan', expressions: ['neutral', 'happy', 'wow', 'oops-kind', 'thinking', 'sleepy'] }],
  defaultMascot: 'kitsu-tan',
  progressMetaphor: {
    id: 'stamp-book',
    name: { en: 'Stamp book', de: 'Stempelheft', zh: '印章册' },
    collectibles: [
      { id: 'ja-stamp-sakura', category: 'culture', phrase: 'お花見に行きましょう。', backText: { en: "Let's go cherry-blossom viewing.", de: 'Gehen wir Kirschblüten anschauen.', zh: '我们去赏樱吧。' } },
      { id: 'ja-stamp-train', category: 'listening', phrase: '次は東京です。', backText: { en: 'The next stop is Tokyo.', de: 'Nächster Halt: Tokio.', zh: '下一站是东京。' } },
      { id: 'ja-stamp-onigiri', category: 'vocab', phrase: 'おにぎりをください。', backText: { en: 'A rice ball (onigiri), please.', de: 'Einen Reisball (Onigiri), bitte.', zh: '请给我一个饭团。' } },
      { id: 'ja-stamp-tea', category: 'speaking', phrase: 'いただきます。', backText: { en: 'Said before eating: thank you for the food.', de: 'Vor dem Essen: danke für das Essen.', zh: '开动了（饭前用语）。' } },
      { id: 'ja-stamp-mountain', category: 'reading', phrase: '山に登りました。', backText: { en: 'I climbed a mountain.', de: 'Ich bin auf einen Berg gestiegen.', zh: '我爬了山。' } },
      { id: 'ja-stamp-wave', category: 'listening', phrase: '海が好きです。', backText: { en: 'I like the sea.', de: 'Ich mag das Meer.', zh: '我喜欢大海。' } },
      { id: 'ja-stamp-lantern', category: 'culture', phrase: 'お祭りは楽しいですね。', backText: { en: "Festivals are fun, aren't they?", de: 'Feste machen Spaß, nicht wahr?', zh: '祭典真有意思啊。' } },
      { id: 'ja-stamp-fan', category: 'grammar', phrase: '暑いですね。', backText: { en: "It's hot, isn't it?", de: 'Heiß heute, nicht wahr?', zh: '好热啊。' } },
      { id: 'ja-stamp-moon', category: 'reading', phrase: '月がきれいですね。', backText: { en: "The moon is beautiful, isn't it?", de: 'Der Mond ist schön, nicht wahr?', zh: '月亮真美啊。' } },
      { id: 'ja-stamp-umbrella', category: 'vocab', phrase: '傘を忘れました。', backText: { en: 'I forgot my umbrella.', de: 'Ich habe meinen Schirm vergessen.', zh: '我忘了带伞。' } },
      { id: 'ja-stamp-bamboo', category: 'grammar', phrase: '少しずつ上手になります。', backText: { en: 'Little by little you get better.', de: 'Nach und nach wird man besser.', zh: '一点一点地进步。' } },
      { id: 'ja-stamp-cat', category: 'variety', phrase: 'よろしくお願いします。', backText: { en: 'Nice to meet you (and thanks in advance).', de: 'Freut mich (und danke im Voraus).', zh: '请多关照。' } },
    ],
  },
  transition: 'fade',
  loadArt: () => import('./art').then((m) => m.art),
  culturalReviewNote: 'packages/packs/ja/src/world/CULTURAL_REVIEW.md',
};
