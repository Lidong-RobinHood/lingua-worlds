// LANGUAGE_PACK_SPEC §3.16 world for es (ADR-0014): es-azulejo, Lola la Salamanquesa (a gecko), the mosaic.
// One theme, one mascot (park list). Mascot copy and tile phrases: AI-drafted, unreviewed (es-ES, ADR-0018).
// No guilt copy (UI_SPEC §11).
import type { WorldDefinition } from '@lw/core';

export const world: WorldDefinition = {
  id: 'es',
  name: { en: 'Azulejo', de: 'Azulejo', zh: '瓷砖' },
  defaultTheme: 'es-azulejo',
  themes: [
    {
      id: 'es-azulejo',
      modes: ['light', 'dark'],
      aaTable: 'docs/worlds/AA-es-azulejo.md',
      chrome: { light: { themeColor: '#1d4e9e', bg: '#f5f8fc' }, dark: { themeColor: '#0f1626', bg: '#0f1626' } },
    },
  ],
  mascots: [{ id: 'lola', name: 'Lola la Salamanquesa', expressions: ['neutral', 'happy', 'wow', 'oops-kind', 'thinking', 'sleepy'] }],
  defaultMascot: 'lola',
  progressMetaphor: {
    id: 'mosaic',
    name: { en: 'Mosaic', de: 'Mosaik', zh: '马赛克' },
    collectibles: [
      { id: 'es-tile-sol', category: 'speaking', phrase: '¡Buenos días!', backText: { en: 'Good morning!', de: 'Guten Morgen!', zh: '早上好！' } },
      { id: 'es-tile-naranja', category: 'vocab', phrase: 'Un zumo de naranja, por favor.', backText: { en: 'An orange juice, please.', de: 'Einen Orangensaft, bitte.', zh: '请来一杯橙汁。' } },
      { id: 'es-tile-abanico', category: 'culture', phrase: 'Hace mucho calor en agosto.', backText: { en: 'It is very hot in August.', de: 'Im August ist es sehr heiß.', zh: '八月非常热。' } },
      { id: 'es-tile-guitarra', category: 'listening', phrase: 'Escucha esta canción.', backText: { en: 'Listen to this song.', de: 'Hör dir dieses Lied an.', zh: '听听这首歌。' } },
      { id: 'es-tile-aceituna', category: 'vocab', phrase: 'Me gustan las aceitunas.', backText: { en: 'I like olives.', de: 'Ich mag Oliven.', zh: '我喜欢橄榄。' } },
      { id: 'es-tile-estrella', category: 'grammar', phrase: 'Ya he terminado.', backText: { en: 'I have already finished.', de: 'Ich bin schon fertig.', zh: '我已经做完了。' } },
      { id: 'es-tile-ola', category: 'listening', phrase: 'Vamos a la playa.', backText: { en: "Let's go to the beach.", de: 'Gehen wir an den Strand.', zh: '我们去海滩吧。' } },
      { id: 'es-tile-luna', category: 'reading', phrase: 'La luna sale a las nueve.', backText: { en: 'The moon rises at nine.', de: 'Der Mond geht um neun auf.', zh: '月亮九点升起。' } },
      { id: 'es-tile-flor', category: 'culture', phrase: '¡Que aproveche!', backText: { en: 'Enjoy your meal!', de: 'Guten Appetit!', zh: '请慢用！' } },
      { id: 'es-tile-limon', category: 'grammar', phrase: 'Si quieres, vamos juntos.', backText: { en: 'If you like, we can go together.', de: 'Wenn du willst, gehen wir zusammen.', zh: '如果你愿意，我们一起去。' } },
      { id: 'es-tile-pajaro', category: 'reading', phrase: 'Leo un poco cada día.', backText: { en: 'I read a little every day.', de: 'Ich lese jeden Tag ein bisschen.', zh: '我每天读一点。' } },
      { id: 'es-tile-concha', category: 'variety', phrase: '¡Bienvenidos a Sevilla!', backText: { en: 'Welcome to Seville!', de: 'Willkommen in Sevilla!', zh: '欢迎来到塞维利亚！' } },
    ],
  },
  transition: 'wipe',
  copy: {
    greet: { en: ['¡Hola! A few sunny minutes?', 'The tiles are warm. Shall we start?'], de: ['¡Hola! Ein paar sonnige Minuten?', 'Die Fliesen sind warm. Fangen wir an?'], zh: ['你好！来几分钟阳光学习？', '瓷砖晒暖了，我们开始吧？'] },
    correct: { en: ['¡Muy bien!', 'Another tile in place.'], de: ['¡Muy bien!', 'Wieder eine Fliese gelegt.'], zh: ['很好！', '又铺好了一块瓷砖。'] },
    almost: { en: ['Almost — look at the difference.', 'Close. It will fit next time.'], de: ['Fast — schau dir den Unterschied an.', 'Knapp. Nächstes Mal passt es.'], zh: ['差一点——看看区别。', '很接近了，下次就对上了。'] },
    sessionEnd: { en: ['¡Hasta pronto!', 'The mosaic grows a little.'], de: ['¡Hasta pronto!', 'Das Mosaik wächst ein Stück.'], zh: ['回头见！', '马赛克又多了一点。'] },
    empty: { en: ['A blank wall — the tiles come as you go.'], de: ['Eine leere Wand — die Fliesen kommen mit der Zeit.'], zh: ['一面空墙——瓷砖会慢慢铺上。'] },
    welcomeBack: { en: ['Welcome back!'], de: ['Willkommen zurück!'], zh: ['欢迎回来！'] },
    worldLoaded: { en: ['¡Bienvenidos al azulejo!'], de: ['Willkommen in der Azulejo-Welt!'], zh: ['欢迎来到瓷砖世界！'] },
  },
  loadTheme: () => import('./themes/es-azulejo.css'),
  loadArt: () => import('./art').then((m) => m.art),
  culturalReviewNote: 'packages/packs/es/src/world/CULTURAL_REVIEW.md',
};
