// LANGUAGE_PACK_SPEC §3.16 world for fr (ADR-0014): fr-cafe, Pigeon, carnet. One theme, one mascot (park list).
// Mascot copy and collectible phrases: AI-drafted, unreviewed. No guilt copy (UI_SPEC §11). Phrases are stored
// without typographic spaces; the pack's display typography adds them (UI_SPEC §6).
import type { WorldDefinition } from '@lw/core';

export const world: WorldDefinition = {
  id: 'fr',
  name: { en: 'Café', de: 'Café', zh: '咖啡馆' },
  defaultTheme: 'fr-cafe',
  themes: [
    {
      id: 'fr-cafe',
      modes: ['light', 'dark'],
      aaTable: 'docs/worlds/AA-fr-cafe.md',
      chrome: { light: { themeColor: '#233a5e', bg: '#f7f1e8' }, dark: { themeColor: '#1a1714', bg: '#1a1714' } },
    },
  ],
  mascots: [{ id: 'pigeon', name: 'Pigeon', expressions: ['neutral', 'happy', 'wow', 'oops-kind', 'thinking', 'sleepy'] }],
  defaultMascot: 'pigeon',
  progressMetaphor: {
    id: 'carnet',
    name: { en: 'Carnet', de: 'Carnet', zh: '小本子' },
    collectibles: [
      { id: 'fr-carnet-cafe', category: 'speaking', phrase: 'Un café, s’il vous plaît.', backText: { en: 'A coffee, please.', de: 'Einen Kaffee, bitte.', zh: '请来一杯咖啡。' } },
      { id: 'fr-carnet-croissant', category: 'vocab', phrase: 'Deux croissants, s’il vous plaît.', backText: { en: 'Two croissants, please.', de: 'Zwei Croissants, bitte.', zh: '请来两个羊角面包。' } },
      { id: 'fr-carnet-baguette', category: 'culture', phrase: 'On achète le pain à la boulangerie.', backText: { en: 'You buy bread at the bakery.', de: 'Brot kauft man in der Bäckerei.', zh: '面包要在面包店买。' } },
      { id: 'fr-carnet-velo', category: 'grammar', phrase: 'Je vais au travail à vélo.', backText: { en: 'I go to work by bike.', de: 'Ich fahre mit dem Rad zur Arbeit.', zh: '我骑自行车上班。' } },
      { id: 'fr-carnet-livre', category: 'reading', phrase: 'J’aime lire le soir.', backText: { en: 'I like reading in the evening.', de: 'Ich lese gern am Abend.', zh: '我喜欢晚上看书。' } },
      { id: 'fr-carnet-radio', category: 'listening', phrase: 'J’écoute la radio le matin.', backText: { en: 'I listen to the radio in the morning.', de: 'Ich höre morgens Radio.', zh: '我早上听收音机。' } },
      { id: 'fr-carnet-fromage', category: 'vocab', phrase: 'Un peu de fromage, merci.', backText: { en: 'A little cheese, thank you.', de: 'Ein bisschen Käse, danke.', zh: '来一点奶酪，谢谢。' } },
      { id: 'fr-carnet-lampadaire', category: 'reading', phrase: 'La rue est calme ce soir.', backText: { en: 'The street is quiet tonight.', de: 'Die Straße ist heute Abend ruhig.', zh: '今晚街上很安静。' } },
      { id: 'fr-carnet-carte', category: 'grammar', phrase: 'Je t’écris de Lyon.', backText: { en: 'I am writing to you from Lyon.', de: 'Ich schreibe dir aus Lyon.', zh: '我从里昂给你写信。' } },
      { id: 'fr-carnet-parapluie', category: 'listening', phrase: 'Il pleut, prends ton parapluie.', backText: { en: 'It is raining, take your umbrella.', de: 'Es regnet, nimm deinen Schirm mit.', zh: '下雨了，带上你的伞。' } },
      { id: 'fr-carnet-macaron', category: 'culture', phrase: 'Bon appétit.', backText: { en: 'Said before a meal: enjoy your meal.', de: 'Vor dem Essen: Guten Appetit.', zh: '饭前用语：祝你胃口好。' } },
      { id: 'fr-carnet-tour', category: 'variety', phrase: 'Bienvenue à Paris.', backText: { en: 'Welcome to Paris.', de: 'Willkommen in Paris.', zh: '欢迎来到巴黎。' } },
    ],
  },
  transition: 'flip',
  copy: {
    greet: { en: ['Bonjour! A coffee and a few minutes?', 'Take a seat. Shall we begin?'], de: ['Bonjour! Ein Kaffee und ein paar Minuten?', 'Setz dich. Wollen wir anfangen?'], zh: ['你好！来杯咖啡，学几分钟？', '请坐，我们开始吧？'] },
    correct: { en: ['Très bien!', 'Smooth as a café crème.'], de: ['Très bien!', 'Wie ein Café crème.'], zh: ['很好！', '顺得像一杯奶咖。'] },
    almost: { en: ['Almost — see what changed.', 'Close. One more sip and it sticks.'], de: ['Fast — schau, was anders ist.', 'Knapp. Noch ein Schluck, dann sitzt es.'], zh: ['差一点——看看哪里不同。', '很接近了，再来一次就记住了。'] },
    sessionEnd: { en: ['À bientôt!', 'A new page in the carnet.'], de: ['À bientôt!', 'Eine neue Seite im Carnet.'], zh: ['回头见！', '小本子又添了一页。'] },
    empty: { en: ['An empty table — it fills up as you go.'], de: ['Ein leerer Tisch — er füllt sich mit der Zeit.'], zh: ['空桌子——会慢慢坐满的。'] },
    welcomeBack: { en: ['Welcome back!'], de: ['Willkommen zurück!'], zh: ['欢迎回来！'] },
    worldLoaded: { en: ['Bienvenue au café!'], de: ['Willkommen im Café!'], zh: ['欢迎来到咖啡馆！'] },
  },
  loadTheme: () => import('./themes/fr-cafe.css'),
  loadArt: () => import('./art').then((m) => m.art),
  culturalReviewNote: 'packages/packs/fr/src/world/CULTURAL_REVIEW.md',
};
