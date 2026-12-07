/* Lingua Worlds — "Journey" concept prototype. Mock data only; nothing is stored or sent. */
(function () {
'use strict';
var V = document.documentElement.getAttribute('data-v') || 'a';

/* ---------- content (prototype samples; the real app reads all of this from the language pack) ---------- */
var L = {
  ja: {
    name: '日本語', tl: 'ja', voice: 'ja-JP', country: 'Japan', level: 'B1', packLevel: 'N3',
    date: '12月7日（月）', line: 'Tōkaidō line',
    guide: { name: 'Haruko', tl: '春子さん', role: 'your neighbour in Kyoto — she runs a small tea stall' },
    today: 'kyoto',
    place: { name: 'Nishiki market street', tl: '錦市場', shop: 'the sweet shop', shopTl: '和菓子屋' },
    cities: [
      { id: 'sapporo', name: 'Sapporo', tl: '札幌', x: 1.5, y: 0.5, st: 'draft', side: 'r' },
      { id: 'tokyo', name: 'Tokyo', tl: '東京', x: 4, y: 5, st: 'visited', side: 'r', when: '11月28日' },
      { id: 'kyoto', name: 'Kyoto', tl: '京都', x: 4.6, y: 8.6, st: 'today', side: 'l' },
      { id: 'hiroshima', name: 'Hiroshima', tl: '広島', x: 6, y: 11, st: 'visited', side: 'l', when: '12月3日' },
      { id: 'fukuoka', name: 'Fukuoka', tl: '福岡', x: 7, y: 13, st: 'open', side: 'r' }
    ],
    mask: ['.##......', '.##......', '..#......', '..##.....', '...#.....', '...##....', '...##....', '....#....', '....##...', '....##...', '.....#...', '.....##..', '......#..', '......##.'],
    peaks: [[3, 6], [2, 3]],
    greet: { tl: 'おはよう！今日は錦市場に行こう。冬だけの甘いものがあるから、お店の人の話をよく聞いてね。', en: 'Morning! Let’s go to Nishiki market today. There are sweets you only get in winter, so listen carefully to the shopkeeper.' },
    listen: { who: 'Shopkeeper', tl: 'いらっしゃいませ。こちらのゆず餅は今日までの限定なんですよ。おひとつ、いかがですか。', en: 'Welcome. This yuzu mochi is a limited sweet — only until today. Would you like one?', q: 'Which did you hear?', opts: ['今日までの限定', '今日からの限定', '明日までの限定'], ans: 0, back: '限定 came back from your Tokyo trip.' },
    speak: { cue: 'Ask for two, to take away.', tl: 'じゃあ、二つください。持ち帰りでお願いします。', en: 'Then two, please. To take away.' },
    read: { sign: ['本日は', '午後五時にて', '閉店いたします'], en: 'Today we close at 5 pm.', q: 'What time does the shop close today? Type it.', ok: /5|５|五|17/, model: '午後五時 (5 pm)', sample: '5時' },
    culture: { title: 'Haruko’s tip', tl: '錦市場では、食べ歩きはしないで、お店の前で食べるんだよ。', en: 'At Nishiki market you don’t eat while walking — you eat in front of the shop.' },
    write: { prompt: 'One line for your journal: what did you buy, and who is it for?', model: '錦市場でゆず餅を二つ買った。一つは春子さんにあげるつもりだ。', en: 'I bought two yuzu mochi at Nishiki market. I plan to give one to Haruko.', keys: ['買'], pieces: ['錦市場で', 'ゆず餅を', '二つ', '買った。'] },
    entries: [
      { city: 'hiroshima', tl: 'お好み焼きは熱すぎて、舌をやけどしそうになった。', en: 'The okonomiyaki was so hot I nearly burned my tongue.' },
      { city: 'tokyo', tl: '東京駅で駅弁を買って、新幹線の中で食べた。', en: 'I bought a station lunch box at Tokyo Station and ate it on the Shinkansen.' }
    ],
    lib: { g: [['〜つもりだ', 'intend to …'], ['〜までの＋noun', '… that lasts until'], ['〜なんです', 'explaining tone']], w: [['限定', 'げんてい · limited'], ['持ち帰り', 'もちかえり · takeaway'], ['閉店', 'へいてん · closing (of a shop)']] }
  },
  fr: {
    name: 'Français', tl: 'fr', voice: 'fr-FR', country: 'France', level: 'B1', packLevel: 'B1',
    date: 'lundi 7 décembre', line: 'Ligne Paris – Lyon – Marseille',
    guide: { name: 'Margaux', tl: 'Margaux', role: 'your neighbour in Lyon — she knows every shop on the hill' },
    today: 'lyon',
    place: { name: 'Croix-Rousse hill', tl: 'la Croix-Rousse', shop: 'the bakery', shopTl: 'la boulangerie' },
    cities: [
      { id: 'paris', name: 'Paris', tl: 'Paris', x: 2.5, y: 1.5, st: 'visited', side: 'l', when: '24 novembre' },
      { id: 'strasbourg', name: 'Strasbourg', tl: 'Strasbourg', x: 6, y: 1, st: 'draft', side: 'l' },
      { id: 'lyon', name: 'Lyon', tl: 'Lyon', x: 5, y: 4, st: 'today', side: 'r' },
      { id: 'bordeaux', name: 'Bordeaux', tl: 'Bordeaux', x: 2, y: 5.5, st: 'open', side: 'l' },
      { id: 'marseille', name: 'Marseille', tl: 'Marseille', x: 6, y: 6.5, st: 'visited', side: 'l', when: '2 décembre' }
    ],
    mask: ['..####..', '.######.', '########', '########', '.#######', '.#######', '..######', '...####.'],
    peaks: [[7, 3], [7, 4], [3, 7]],
    greet: { tl: 'Salut ! Ce matin, je t’emmène à la boulangerie de la Croix-Rousse. Écoute bien la boulangère : elle parle vite, mais elle est adorable.', en: 'Hi! This morning I’m taking you to the bakery on the Croix-Rousse. Listen closely to the baker: she talks fast, but she’s lovely.' },
    listen: { who: 'Baker', tl: 'Bonjour ! Alors, il ne me reste plus de croissants, mais les pains au chocolat sortent du four dans cinq minutes. Vous voulez patienter ?', en: 'Hello! So, I have no croissants left, but the pains au chocolat come out of the oven in five minutes. Would you like to wait?', q: 'Which did you hear?', opts: ['dans cinq minutes', 'dans cent minutes', 'depuis cinq minutes'], ans: 0, back: '« il ne me reste plus de… » came back from your Paris trip.' },
    speak: { cue: 'Say you’ll wait, and that you’ll take two.', tl: 'Oui, je veux bien attendre. J’en prendrai deux, s’il vous plaît.', en: 'Yes, I’m happy to wait. I’ll take two, please.' },
    read: { sign: ['Fermeture exceptionnelle', 'lundi', 'Réouverture mardi à 7 h'], en: 'Exceptionally closed on Monday. Reopens Tuesday at 7 am.', q: 'On which day does the bakery reopen? Type it in French.', ok: /mardi/i, model: 'mardi', sample: 'mardi' },
    culture: { title: 'Margaux’s tip', tl: 'En entrant dans un magasin, on dit toujours « Bonjour » avant de demander quoi que ce soit.', en: 'When you walk into a shop, you always say “Bonjour” before asking for anything.' },
    write: { prompt: 'One line for your journal: what happened at the bakery?', model: 'Ce matin, j’ai attendu cinq minutes pour des pains au chocolat tout chauds. Ça valait la peine !', en: 'This morning I waited five minutes for piping-hot pains au chocolat. It was worth it!', keys: ['attend', 'pain'], pieces: ['Ce matin,', 'j’ai attendu', 'cinq minutes', 'pour des pains au chocolat.'] },
    entries: [
      { city: 'marseille', tl: 'Le vendeur m’a expliqué comment choisir un bon savon.', en: 'The seller explained to me how to choose a good soap.' },
      { city: 'paris', tl: 'J’ai demandé mon chemin à une dame très gentille près du canal Saint-Martin.', en: 'I asked a very kind lady near the Canal Saint-Martin for directions.' }
    ],
    lib: { g: [['il ne (me) reste plus de…', 'there is no … left'], ['le pronom « en »', 'j’en prendrai deux'], ['le futur simple', 'je prendrai, vous verrez']], w: [['patienter', 'to wait (polite)'], ['sortir du four', 'to come out of the oven'], ['la réouverture', 'reopening']] }
  },
  es: {
    name: 'Español', tl: 'es', voice: 'es-ES', country: 'Spain', level: 'A1', packLevel: 'A1',
    date: 'lunes, 7 de diciembre', line: 'Línea Madrid – Valencia',
    guide: { name: 'Carmen', tl: 'Carmen', role: 'your host in Valencia — she shops at the market every morning' },
    today: 'valencia',
    place: { name: 'Central Market', tl: 'el Mercado Central', shop: 'the fruit stall', shopTl: 'la frutería' },
    cities: [
      { id: 'bilbao', name: 'Bilbao', tl: 'Bilbao', x: 3, y: 0.5, st: 'draft', side: 'l' },
      { id: 'barcelona', name: 'Barcelona', tl: 'Barcelona', x: 7.5, y: 0.5, st: 'open', side: 'l' },
      { id: 'madrid', name: 'Madrid', tl: 'Madrid', x: 4, y: 3, st: 'visited', side: 'l', when: '4 de diciembre' },
      { id: 'valencia', name: 'Valencia', tl: 'Valencia', x: 7.5, y: 3, st: 'today', side: 'r' },
      { id: 'sevilla', name: 'Seville', tl: 'Sevilla', x: 3.5, y: 6, st: 'open', side: 'l' }
    ],
    mask: ['.#######.', '#########', '#########', '#########', '.########', '..######.', '...####..'],
    peaks: [[5, 0], [6, 0], [5, 5]],
    greet: { tl: '¡Hola! Hoy vamos al Mercado Central. Escucha a la frutera y pide naranjas.', en: 'Hi! Today we’re going to the Central Market. Listen to the fruit seller and ask for oranges.' },
    listen: { who: 'Fruit seller', tl: '¡Hola! ¿Qué te pongo? Hoy las naranjas están a dos euros el kilo.', en: 'Hi! What can I get you? Today the oranges are two euros a kilo.', q: 'Which did you hear?', opts: ['dos euros', 'doce euros', 'diez euros'], ans: 0, back: 'dos came back from your Madrid trip.' },
    speak: { cue: 'Ask for one kilo of oranges.', tl: 'Un kilo de naranjas, por favor.', en: 'A kilo of oranges, please.' },
    read: { sign: ['ABIERTO', 'de lunes a sábado', '7:30 – 15:00'], en: 'Open Monday to Saturday, 7:30 – 15:00.', q: 'Which day is the market closed? Type it in Spanish.', ok: /domingo/i, model: 'domingo', sample: 'domingo' },
    culture: { title: 'Carmen’s tip', tl: 'En el mercado no hay fila. Preguntas: «¿Quién es el último?»', en: 'There is no line at the market. You ask: “Who is last?” — and you go after that person.' },
    write: { prompt: 'One line for your journal: what do you buy today?', model: 'Hoy compro naranjas en el mercado. ¡Están muy ricas!', en: 'Today I buy oranges at the market. They are delicious!', keys: ['naranja'], pieces: ['Hoy', 'compro', 'naranjas', 'en el mercado.'] },
    entries: [
      { city: 'madrid', tl: 'Tomo un café con leche en la plaza. Hace sol.', en: 'I have a coffee with milk in the square. It is sunny.' }
    ],
    lib: { g: [['¿Qué te pongo?', 'what can I get you?'], ['estar a + price', 'están a dos euros'], ['los números 1–20', 'dos, doce, diez…']], w: [['la naranja', 'orange'], ['el kilo', 'kilo'], ['abierto / cerrado', 'open / closed']] }
  }
};

var S = { lang: 'ja', screen: 'journal', step: 0, sub: {}, done: {}, typed: {}, sel: null, sheet: false, libTab: 'g' };

/* ---------- isometric kit: plain SVG polygons, colours come from CSS variables ---------- */
var TW = 40, TH = 20, bb;
function P(x, y, z) { var p = [(x - y) * TW / 2, (x + y) * TH / 2 - (z || 0)]; if (bb) { bb[0] = Math.min(bb[0], p[0]); bb[1] = Math.min(bb[1], p[1]); bb[2] = Math.max(bb[2], p[0]); bb[3] = Math.max(bb[3], p[1]); } return p; }
function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
function pg(a, c) { return '<polygon class="' + c + '" points="' + pts(a) + '"/>'; }
function box(x, y, w, d, h, c, z) {
  z = z || 0;
  return pg([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], c + ' fl') +
    pg([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], c + ' fr') +
    pg([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c + ' ft');
}
function onL(o, u0, u1, v0, v1, c) { var Y = o.y + o.d, h = o.h; return pg([P(o.x + u0 * o.w, Y, v1 * h), P(o.x + u1 * o.w, Y, v1 * h), P(o.x + u1 * o.w, Y, v0 * h), P(o.x + u0 * o.w, Y, v0 * h)], c); }
function onR(o, u0, u1, v0, v1, c) { var X = o.x + o.w, h = o.h; return pg([P(X, o.y + u0 * o.d, v1 * h), P(X, o.y + u1 * o.d, v1 * h), P(X, o.y + u1 * o.d, v0 * h), P(X, o.y + u0 * o.d, v0 * h)], c); }
function house(o) {
  var s = box(o.x, o.y, o.w, o.d, o.h, o.wall || 'wall'), i, j;
  var rows = o.rows || 1, cols = o.cols || 2, v0 = o.door ? 0.5 : 0.25;
  for (i = 0; i < rows; i++) for (j = 0; j < cols; j++) {
    var a = (j + 0.25) / cols, b = (j + 0.75) / cols, c0 = v0 + (1 - v0) * (i + 0.2) / rows, c1 = v0 + (1 - v0) * (i + 0.75) / rows;
    s += onL(o, a, b, c0, c1, 'glass');
    if (j < 2) s += onR(o, a, b, c0, c1, 'glass dim');
  }
  if (o.door) s += onL(o, 0.38, 0.62, 0, 0.42, 'door');
  if (o.noren) s += onL(o, 0.3, 0.7, 0.3, 0.46, 'acc ft');
  if (o.glyph) s += onL(o, 0.12, 0.3, 0.1, 0.4, 'paper') + onL(o, 0.7, 0.88, 0.1, 0.4, 'paper');
  if (o.awning) s += box(o.x + 0.1, o.y + o.d, o.w - 0.2, 0.5, 2, 'acc', o.h * 0.44);
  var H = o.h;
  if (o.roof === 'gable') {
    var rh = o.rh || 12, e = 0.12, x0 = o.x - e, x1 = o.x + o.w + e, y0 = o.y - e, y1 = o.y + o.d + e, ym = o.y + o.d / 2;
    s += pg([P(x0, y0, H), P(x1, y0, H), P(x1, ym, H + rh), P(x0, ym, H + rh)], 'roof ft') +
      pg([P(o.x + o.w, o.y, H), P(o.x + o.w, o.y + o.d, H), P(o.x + o.w, ym, H + rh)], (o.wall || 'wall') + ' fr') +
      pg([P(x0, y1, H), P(x1, y1, H), P(x1, ym, H + rh), P(x0, ym, H + rh)], 'roof fl');
  } else if (o.roof === 'mansard') {
    s += box(o.x + 0.12, o.y + 0.12, o.w - 0.24, o.d - 0.24, 9, 'roof', H) + box(o.x + 0.5, o.y + 0.5, 0.3, 0.3, 7, 'wall2', H + 9);
  } else {
    s += box(o.x - 0.08, o.y - 0.08, o.w + 0.16, o.d + 0.16, 3, 'roof', H);
  }
  if (o.top) s += box(o.x + 0.2, o.y + 0.2, o.w - 0.4, o.d - 0.4, o.top, o.wall || 'wall', H + 3) + box(o.x + 0.1, o.y + 0.1, o.w - 0.2, o.d - 0.2, 3, 'roof', H + 3 + o.top);
  return s;
}
function tree(x, y, c) { var p = P(x, y, 30); return box(x - 0.07, y - 0.07, 0.14, 0.14, 16, 'trunk') + '<circle class="' + (c || 'leaf') + ' ft" cx="' + p[0] + '" cy="' + p[1] + '" r="13"/><circle class="' + (c || 'leaf') + ' hi" cx="' + (p[0] - 4) + '" cy="' + (p[1] - 5) + '" r="6"/>'; }
function lamp(x, y) { var a = P(x, y), b = P(x, y, 30); return '<line class="pole" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/><circle class="lampc" cx="' + b[0] + '" cy="' + b[1] + '" r="4"/>'; }
function torii(x, y) { return box(x, y, 0.16, 0.16, 34, 'acc') + box(x, y + 1.3, 0.16, 0.16, 34, 'acc') + box(x, y - 0.05, 0.16, 1.56, 3, 'acc', 25) + box(x - 0.04, y - 0.25, 0.24, 1.96, 5, 'acc', 34); }
function stall(x, y, fruit) {
  var s = box(x, y, 1.4, 0.8, 10, 'wood'), i;
  if (fruit) for (i = 0; i < 5; i++) { var p = P(x + 0.2 + i * 0.25, y + 0.5, 12); s += '<circle class="fruit" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; }
  return s + box(x, y + 0.75, 0.06, 0.06, 26, 'trunk') + box(x + 1.34, y + 0.75, 0.06, 0.06, 26, 'trunk') + box(x - 0.1, y - 0.1, 1.6, 1, 3, 'acc', 26);
}
function table(x, y) { var a = P(x, y), b = P(x, y, 11); return '<line class="pole" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/><ellipse class="paper" cx="' + b[0] + '" cy="' + b[1] + '" rx="9" ry="4.5"/>'; }
function signpost(x, y) { var b = P(x + 0.4, y, 18); return box(x + 0.36, y, 0.08, 0.08, 14, 'trunk') + pg([P(x, y + 0.05, 34), P(x + 0.8, y + 0.05, 34), P(x + 0.8, y + 0.05, 14), P(x, y + 0.05, 14)], 'paper signb') + '<path class="signl" d="M' + (b[0] - 6) + ' ' + (b[1] - 12) + 'l9 4.5M' + (b[0] - 6) + ' ' + (b[1] - 7) + 'l9 4.5M' + (b[0] - 6) + ' ' + (b[1] - 2) + 'l6 3"/>'; }
function person(x, y, c, k) {
  var p = P(x, y), s = k || 1, X = p[0], Y = p[1];
  return '<g class="person ' + c + '"><ellipse class="shadow" cx="' + X + '" cy="' + Y + '" rx="' + 8 * s + '" ry="' + 3.5 * s + '"/>' +
    '<path class="body" d="M' + (X - 6 * s) + ' ' + (Y - 1) + 'v' + (-13 * s) + 'a' + 6 * s + ' ' + 6 * s + ' 0 0 1 ' + 12 * s + ' 0v' + 13 * s + 'z"/>' +
    '<path class="scarf" d="M' + (X - 6 * s) + ' ' + (Y - 15 * s) + 'h' + 12 * s + 'v' + 3.5 * s + 'h' + (-12 * s) + 'z"/>' +
    '<circle class="head" cx="' + X + '" cy="' + (Y - 23 * s) + '" r="' + 5.5 * s + '"/>' +
    '<path class="hair" d="M' + (X - 5.5 * s) + ' ' + (Y - 23.5 * s) + 'a' + 5.5 * s + ' ' + 5.5 * s + ' 0 0 1 ' + 11 * s + ' 0z"/></g>';
}

var SCENES = {
  ja: function () {
    return [
      [3.6, house({ x: 0.3, y: 1.3, w: 2.7, d: 2.3, h: 26, roof: 'gable', rh: 14, door: 1, noren: 1, cols: 3 })],
      [3.61, house({ x: 3.4, y: 1.7, w: 2, d: 1.9, h: 22, roof: 'gable', rh: 11, door: 1, glyph: 1, wall: 'wall2' })],
      [3.62, house({ x: 5.8, y: 1.2, w: 1.9, d: 2.4, h: 22, roof: 'flat', top: 16, rows: 1, cols: 2 })],
      [5.3, lamp(0.5, 5.3)], [6.5, tree(1, 6.6, 'leaf2')], [7.2, tree(2.7, 7.2)], [6.4, tree(4.6, 6.6)],
      [5.9, torii(6.5, 5.7)], [7.4, tree(7.4, 7.3, 'leaf2')]
    ];
  },
  fr: function () {
    return [
      [3.6, house({ x: 0.3, y: 1.2, w: 2.7, d: 2.4, h: 44, roof: 'mansard', door: 1, awning: 1, rows: 2, cols: 3 })],
      [3.61, house({ x: 3.4, y: 1.7, w: 1.9, d: 1.9, h: 34, roof: 'mansard', door: 1, glyph: 1, rows: 2, cols: 2, wall: 'wall2' })],
      [3.62, house({ x: 5.7, y: 1.2, w: 2, d: 2.4, h: 50, roof: 'mansard', door: 1, awning: 1, rows: 3, cols: 2 })],
      [5.6, table(0.9, 5.6)], [5.7, table(1.8, 5.7)], [5.3, lamp(3.2, 5.3)],
      [6.6, tree(4.6, 6.7)], [6.5, tree(6.6, 6.5)], [7.2, tree(2.8, 7.3)]
    ];
  },
  es: function () {
    return [
      [3.6, house({ x: 0.3, y: 1, w: 3.1, d: 2.6, h: 26, roof: 'gable', rh: 13, door: 1, cols: 4 })],
      [3.61, house({ x: 3.8, y: 1.7, w: 1.7, d: 1.9, h: 26, roof: 'flat', door: 1, glyph: 1, wall: 'wall2' })],
      [3.62, house({ x: 6, y: 1.6, w: 1.5, d: 1.8, h: 50, roof: 'flat', top: 12, rows: 3, cols: 1 })],
      [5.7, stall(0.8, 5.7, 1)], [5.9, stall(2.9, 5.9, 1)],
      [6.6, tree(5.6, 6.7, 'leaf2')], [6.2, tree(7.1, 6.3, 'leaf2')], [7.4, tree(4.4, 7.5)]
    ];
  }
};
function sceneSVG(lang, o) {
  o = o || {}; bb = [1e9, 1e9, -1e9, -1e9];
  var s = '', x, y, N = 8, items = SCENES[lang]();
  s += box(0, 0, N, N, 12, 'slab', -12);
  for (y = 0; y < N; y++) for (x = 0; x < N; x++) s += pg([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], (y === 4 ? 'road' : ((x + y) % 2 ? 'land2' : 'land')) + ' ft tile');
  if (o.people !== false) { items.push([4.61, person(4.1, 4.6, 'guide', 1.25)], [4.2, person(1.6, 4.25, 'other')], [4.3, person(6.4, 4.4, 'other')]); items.push([5.2, signpost(5.2, 5.2)]); }
  items.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (i) { s += i[1]; });
  var A = { guide: P(4.1, 4.6, 40), book: P(4.4, 2.6, 40), sign: P(5.6, 5.25, 24), shop: P(1.6, 3.6, 12) };
  var pad = 8, vx = bb[0] - pad, vy = bb[1] - pad, vw = bb[2] - bb[0] + 2 * pad, vh = bb[3] - bb[1] + 2 * pad; bb = null;
  var an = {}; Object.keys(A).forEach(function (k) { an[k] = [((A[k][0] - vx) / vw * 100).toFixed(1), ((A[k][1] - vy) / vh * 100).toFixed(1)]; });
  return { svg: '<svg class="iso" viewBox="' + [vx, vy, vw, vh].join(' ') + '" role="img" aria-label="' + (o.label || 'Isometric street scene') + '">' + s + '</svg>', an: an };
}
function mapSVG(lang) {
  var d = L[lang], items = [], x, y; bb = [1e9, 1e9, -1e9, -1e9];
  d.mask.forEach(function (row, yy) { for (x = 0; x < row.length; x++) if (row[x] === '#') items.push([x + yy, box(x, yy, 1, 1, 7, (x + yy) % 2 ? 'land2' : 'land')]); });
  d.peaks.forEach(function (p) { x = p[0]; y = p[1]; var ap = P(x + 0.5, y + 0.5, 30); items.push([x + y + 0.5, pg([P(x, y + 1, 7), P(x + 1, y + 1, 7), ap], 'stone fl') + pg([P(x + 1, y, 7), P(x + 1, y + 1, 7), ap], 'stone fr') + pg([P(x + 0.32, y + 0.68, 21), P(x + 0.68, y + 0.68, 21), ap], 'snow')]); });
  var route = [];
  d.cities.forEach(function (c) {
    var z = 7, s = box(c.x - 0.35, c.y - 0.3, 0.3, 0.3, 10, 'wall', z) + box(c.x, c.y - 0.1, 0.32, 0.32, c.st === 'draft' ? 6 : 17, c.st === 'draft' ? 'ghost' : 'wall2', z) + box(c.x - 0.2, c.y + 0.15, 0.28, 0.28, 7, c.st === 'draft' ? 'ghost' : 'roof', z);
    if (c.st === 'today') { var a = P(c.x + 0.16, c.y + 0.06, z + 17), b = P(c.x + 0.16, c.y + 0.06, z + 34); s += '<line class="pole" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/><path class="flag" d="M' + b[0] + ' ' + b[1] + 'l11 4l-11 4z"/>'; }
    items.push([c.x + c.y + 0.3, s]); c.p = P(c.x, c.y, 16);
    if (c.st !== 'draft') route.push(c.p);
  });
  var s2 = ''; items.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (i) { s2 += i[1]; });
  s2 += '<polyline class="route" points="' + pts(route) + '"/>';
  var pad = 26, vx = bb[0] - pad - 20, vy = bb[1] - pad, vw = bb[2] - bb[0] + 2 * pad + 40, vh = bb[3] - bb[1] + 2 * pad; bb = null;
  d.cities.forEach(function (c) { c.px = ((c.p[0] - vx) / vw * 100).toFixed(1); c.py = ((c.p[1] - vy) / vh * 100).toFixed(1); });
  return '<svg class="iso map" viewBox="' + [vx, vy, vw, vh].join(' ') + '" role="img" aria-label="Isometric map of ' + d.country + '">' + s2 + '</svg>';
}

/* ---------- small pieces ---------- */
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function D() { return L[S.lang]; }
function city(id) { return D().cities.filter(function (c) { return c.id === id; })[0]; }
function tl(s, tag, cls) { return '<' + (tag || 'span') + ' lang="' + D().tl + '" class="tl ' + (cls || '') + '">' + esc(s) + '</' + (tag || 'span') + '>'; }
var IC = {
  journal: '<path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM6 18a2 2 0 0 1 2-2h11M10 8h5"/>',
  trip: '<path d="M4 7l5-2 6 2 5-2v12l-5 2-6-2-5 2zM9 5v12M15 7v12"/>',
  practice: '<path d="M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5M18 3v4h-4M6 21v-4h4"/>',
  library: '<path d="M5 4v16M9 4v16M5 4h4M5 20h4M13 5l5 15M13 5l3-1 5 15-3 1"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  play: '<path d="M8 5l11 7-11 7z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>'
};
function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; }
function ring(min, goal, big) {
  var r = 15, c = 2 * Math.PI * r, f = Math.min(1, min / goal);
  return '<div class="ring' + (big ? ' big' : '') + '" role="img" aria-label="' + min + ' of ' + goal + ' minutes today"><svg viewBox="0 0 40 40"><circle class="rt" cx="20" cy="20" r="' + r + '"/><circle class="rf" cx="20" cy="20" r="' + r + '" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 20 20)"/></svg><span><b>' + min + '</b> of ' + goal + ' min today</span></div>';
}
function minutes() { return S.done[S.lang] ? 9 : 0; }
function stamp(c, date) {
  var id = 'sp' + c.id + Math.random().toString(36).slice(2, 6);
  return '<svg class="stamp" viewBox="0 0 100 100" role="img" aria-label="Stamp: ' + esc(c.name) + '"><defs><path id="' + id + '" d="M50 50m-34 0a34 34 0 1 1 68 0a34 34 0 1 1-68 0"/></defs><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="41" class="thin"/><circle cx="50" cy="50" r="24" class="thin"/><text class="st-ring"><textPath href="#' + id + '" startOffset="6%">' + esc((c.name + ' · ' + D().country + ' · ').toUpperCase()) + '</textPath></text><text class="st-mid" x="50" y="' + (c.tl.length > 2 ? 51 : 55) + '" text-anchor="middle" lang="' + D().tl + '" style="font-size:' + (c.tl.length > 6 ? 8.5 : c.tl.length > 2 ? 11 : 19) + 'px">' + esc(c.tl) + '</text><text class="st-date" x="50" y="64" text-anchor="middle" lang="' + D().tl + '">' + esc(date || '') + '</text></svg>';
}
function avatar() { return '<svg class="avatar" viewBox="0 0 48 48" aria-hidden="true"><circle class="av-bg" cx="24" cy="24" r="23"/><path class="av-body" d="M8 46c1-11 7-15 16-15s15 4 16 15z"/><path class="av-scarf" d="M15 31c3 4 15 4 18 0l1 5c-5 4-15 4-20 0z"/><circle class="av-head" cx="24" cy="20" r="9.500"/><path class="av-hair" d="M14 20c-1-8 4-12 10-12s11 4 10 12c-3-5-7-7-12-6-3 1-6 3-8 6z"/><path class="av-face" d="M20.500 21v1.500M27.500 21v1.500M21 26c2 1.600 4 1.600 6 0"/></svg>'; }
function say(text) { try { var u = new SpeechSynthesisUtterance(text); u.lang = D().voice; u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* no voice here: the bubble still shows */ } }
function playBtn(text, label) { return '<button class="play" data-act="say" data-text="' + esc(text) + '" aria-label="' + (label || 'Play at natural speed') + '">' + icon('play') + '<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="spd">1.0×</span></button>'; }
function reveal(en) { return '<details class="mean"><summary>Show meaning</summary><p>' + esc(en) + '</p></details>'; }
function visited() { var d = D(); return d.cities.filter(function (c) { return c.st === 'visited' || (c.id === d.today && S.done[S.lang]); }); }
function stampsRow() {
  var d = D(), v = visited();
  return '<div class="stamps">' + v.map(function (c) { return '<div class="stampbox">' + stamp(c, c.when || d.date) + '</div>'; }).join('') + '</div><p class="quiet">' + v.length + ' stamp' + (v.length === 1 ? '' : 's') + ' in ' + d.country + '. A stamp says “I was there” — it is never taken away.</p>';
}
function entryList() {
  var d = D(), list = d.entries.slice();
  if (S.done[S.lang]) list.unshift({ city: d.today, tl: S.typed[S.lang] || d.write.model, en: d.write.en, mine: 1 });
  return list.map(function (e) { var c = city(e.city); return '<article class="entry"><div class="e-head"><b>' + tl(c.tl) + ' · ' + c.name + '</b><span>' + tl(c.when || d.date) + '</span></div><p class="hand">' + tl(e.tl) + '</p><p class="tr">' + esc(e.en) + '</p><span class="by">Written by you' + (e.mine ? ' · today' : '') + '</span></article>'; }).join('');
}
function todayCity() { return city(D().today); }

/* ---------- screens ---------- */
function journalA() {
  var d = D(), c = todayCity(), done = S.done[S.lang], sc = sceneSVG(S.lang, { people: false });
  return '<section class="page">' +
    '<p class="date">' + tl(d.date) + '</p><h1>' + (done ? 'Today’s page is written' : 'Today’s page') + '</h1>' +
    '<figure class="photo"><span class="tape" aria-hidden="true"></span>' + sc.svg + '<figcaption>' + tl(d.place.tl) + ' · ' + c.name + '</figcaption></figure>' +
    (done ? '<p class="hand big">' + tl(S.typed[S.lang] || d.write.model) + '</p><p class="tr">Your own line, from today’s trip.</p><div class="pin-stamp">' + stamp(c, d.date) + '</div>'
      : '<div class="note">' + avatar() + '<span class="who">' + tl(d.guide.tl) + ' — ' + d.guide.role + '</span><p class="hand">' + tl(d.greet.tl) + '</p>' + reveal(d.greet.en) + '</div>') +
    '<button class="primary" data-act="' + (done ? 'go:practice' : 'go:place') + '">' + (done ? 'Take a short walk' : 'Start today’s trip') + '<small>' + (done ? 'optional · 2 minutes of mixed review' : c.name + ' · ' + d.place.name + ' · about 10 minutes') + '</small></button>' +
    ring(minutes(), 10) +
    '<h2>Passport</h2>' + stampsRow() +
    '<h2>Earlier pages</h2>' + entryList() + '</section>';
}
function journalB() {
  var d = D(), c = todayCity(), done = S.done[S.lang], sc = sceneSVG(S.lang);
  return '<section class="world"><div class="pan" tabindex="0" aria-label="Your town in ' + c.name + '. Scroll sideways to look around."><div class="stage">' + sc.svg +
    '<button class="hot guide" style="left:' + sc.an.guide[0] + '%;top:' + sc.an.guide[1] + '%" data-act="go:place" aria-label="Go with ' + d.guide.name + '"><span>' + tl(d.guide.tl) + '</span></button>' +
    '<button class="hot book" style="left:' + sc.an.book[0] + '%;top:' + sc.an.book[1] + '%" data-act="go:library" aria-label="Bookshop: open the Library"><span>Bookshop</span></button>' +
    '</div></div>' +
    '<div class="bubble">' + avatar() + '<span class="who">' + tl(d.guide.tl) + '</span>' + playBtn(d.greet.tl) + '<p>' + tl(d.greet.tl) + '</p>' + reveal(d.greet.en) + '</div>' +
    (S.sheet ? '' : '<div class="place-chip"><b>' + tl(c.tl) + '</b> ' + c.name + ' · ' + d.place.name + '</div>') + '</section>' +
    '<section class="psheet' + (S.sheet ? ' open' : '') + '"><button class="handle" data-act="sheet" aria-expanded="' + (S.sheet ? 'true' : 'false') + '"><i aria-hidden="true"></i>My passport <span>' + visited().length + ' stamps</span></button>' +
    '<div class="psum">' + ring(minutes(), 10) + '</div>' +
    '<button class="primary" data-act="' + (done ? 'go:practice' : 'go:place') + '">' + (done ? 'Take a short walk' : 'Go with ' + d.guide.name) + '<small>' + (done ? 'optional · 2 minutes of mixed review' : d.place.name + ' · about 10 minutes') + '</small></button>' +
    (S.sheet ? '<div class="pbody"><h2>Stamps</h2>' + stampsRow() + '<h2>Journal</h2>' + entryList() + '</div>' : '') + '</section>';
}
function journalC() {
  var d = D(), c = todayCity(), done = S.done[S.lang], sc = sceneSVG(S.lang, { people: false }), prev = visited().filter(function (x) { return x.id !== c.id; })[0] || c;
  return '<section class="wallet"><p class="kicker">MON 7 DEC · ' + esc(d.line.toUpperCase()) + '</p>' +
    '<h1 class="mega">' + (done ? 'Arrived' : 'Next stop') + '<b>' + c.name + '</b>' + tl(c.tl, 'span', 'mega-tl') + '</h1>' +
    '<div class="window"><div class="sky" aria-hidden="true"></div>' + sc.svg + '<div class="poles" aria-hidden="true"></div></div>' +
    '<div class="ticket"><div class="t-main"><div class="t-row"><div><small>FROM</small><b>' + prev.name + '</b>' + tl(prev.tl) + '</div><div class="arrow" aria-hidden="true">→</div><div><small>TO</small><b>' + c.name + '</b>' + tl(c.tl) + '</div></div>' +
    '<div class="t-row three"><div><small>PLATFORM</small>' + d.place.name + '</div><div><small>WITH</small>' + d.guide.name + '</div><div><small>RIDE</small>~10 min</div></div></div>' +
    '<div class="t-stub">' + (done ? stamp(c, d.date) : '<span class="punch">Leaves<br>when<br>you do.</span>') + '</div></div>' +
    (done ? '<p class="hand big">' + tl(S.typed[S.lang] || d.write.model) + '</p>' : '') +
    '<button class="primary" data-act="' + (done ? 'go:practice' : 'go:place') + '">' + (done ? 'Take a short walk' : 'Board for ' + c.name) + '<small>' + (done ? 'optional · 2 minutes of mixed review' : 'listen · speak · read · write — one real situation') + '</small></button>' +
    ring(minutes(), 10) +
    '<h2>Ticket wallet</h2><div class="stubs">' + (function () {
      var list = d.entries.slice(); if (done) list.unshift({ city: d.today, tl: S.typed[S.lang] || d.write.model, en: d.write.en });
      return list.map(function (e) { var k = city(e.city); return '<article class="stubcard"><div class="sc-l"><small>' + tl(k.when || d.date) + '</small><b>' + k.name + '</b><p class="hand">' + tl(e.tl) + '</p><p class="tr">' + esc(e.en) + '</p></div><div class="sc-r">' + stamp(k, k.when || d.date) + '</div></article>'; }).join('');
    })() + '</div><p class="quiet">Every stub carries a line you wrote yourself. Stubs are never taken away.</p></section>';
}

var STL = { visited: 'Visited', today: 'Today’s trip', open: 'Open — go any time', draft: 'Not written yet' };
function trip() {
  var d = D(), m = mapSVG(S.lang), sel = city(S.sel || d.today), done = S.done[S.lang];
  var pins = d.cities.map(function (c) {
    return '<button class="pin ' + c.st + (c.id === sel.id ? ' sel' : '') + ' side-' + c.side + '" style="left:' + c.px + '%;top:' + c.py + '%" data-act="sel:' + c.id + '" aria-pressed="' + (c.id === sel.id) + '" aria-label="' + c.name + ': ' + STL[c.st] + '"><i aria-hidden="true"></i><span>' + tl(c.tl) + (c.tl === c.name ? '' : '<small>' + c.name + '</small>') + '</span></button>';
  }).join('');
  var info = { visited: 'You have a journal page from here. You can come back for a new situation — old words return in new places.', today: d.place.name + ' with ' + d.guide.name + '. One situation: you listen, answer, read a sign and write one line.', open: 'This city has situations at your level. Nothing is locked — you can go there instead of today’s trip.', draft: 'The lessons for this city are not written yet. It opens when the content exists — never for payment, never for a streak.' }[sel.st];
  var list = V === 'c' ? '<ol class="timetable">' + d.cities.map(function (c) { return '<li class="' + c.st + (c.id === sel.id ? ' sel' : '') + '"><button data-act="sel:' + c.id + '"><i aria-hidden="true"></i><b>' + c.name + '</b>' + tl(c.tl) + '<em>' + STL[c.st] + '</em></button></li>'; }).join('') + '</ol>' : '';
  var isToday = sel.id === d.today, can = sel.st !== 'draft';
  return '<section class="trip"><p class="kicker">' + (V === 'c' ? esc(d.line.toUpperCase()) : 'Your trip through') + '</p><h1>' + d.country + ' <span class="lvl">level ' + d.level + (d.packLevel !== d.level ? ' · ' + d.packLevel : '') + '</span></h1>' +
    '<div class="mapwrap' + (V === 'c' ? ' window' : '') + '">' + (V === 'c' ? '<div class="sky" aria-hidden="true"></div>' : '') + '<div class="mapstage">' + m + pins + '</div></div>' + list +
    '<div class="citycard"><div class="cc-head"><h2>' + tl(sel.tl) + (sel.tl === sel.name ? '' : ' ' + sel.name) + '</h2><span class="tag ' + sel.st + '">' + STL[sel.st] + '</span></div><p>' + info + '</p>' +
    (can ? '<button class="primary" data-act="' + (isToday && done ? 'go:journal' : 'go:place') + '">' + (isToday ? (done ? 'Read today’s page' : 'Go to ' + sel.name) : 'Visit ' + sel.name) + '<small>' + (isToday ? 'about 10 minutes' : 'prototype: opens today’s place') + '</small></button>' : '') +
    '</div><button class="rowlink" data-act="go:library">' + icon('library') + '<span><b>The bookshop</b><small>Every town has one. It opens your Library, A1 to C1.</small></span></button>' +
    '<p class="quiet">Cities appear as their lessons are written. The map never shows locks, prices or countdowns.</p></section>';
}

var STEPS = ['arrive', 'listen', 'speak', 'read', 'tip', 'write'], SK = ['Listen', 'Speak', 'Read', 'Write'], SKI = { listen: 0, speak: 1, read: 2, tip: 2, write: 3 };
function feedback(ok, txt) { return '<div class="fb ' + (ok ? 'ok' : 'retry') + '" role="status"><b>' + (ok ? 'Right.' : 'Almost.') + '</b> ' + txt + '</div>'; }
function place() {
  var d = D(), c = todayCity(), st = STEPS[S.step], sub = S.sub, sc = sceneSVG(S.lang, { label: d.place.name + ' in ' + c.name }), body = '', cur = SKI[st];
  var stepper = '<ol class="stepper" aria-label="The four skills in this situation">' + SK.map(function (n, i) { return '<li class="' + (cur === undefined ? '' : i < cur ? 'done' : i === cur ? 'now' : '') + '"' + (i === cur ? ' aria-current="step"' : '') + '>' + n + '</li>'; }).join('') + '</ol>';
  if (st === 'arrive') {
    body = '<p class="lead with-av">' + avatar() + tl(d.guide.tl) + ' <span>' + d.guide.role + '</span></p><div class="line">' + playBtn(d.greet.tl) + '<p class="tlbig">' + tl(d.greet.tl) + '</p></div>' + reveal(d.greet.en) +
      '<p class="quiet">Her voice comes first, at natural speed. You don’t need every word.</p><button class="primary" data-act="next">Walk to ' + d.place.shop + '</button>';
  } else if (st === 'listen') {
    body = '<p class="lead">' + d.listen.who + ' <span>at ' + tl(d.place.shopTl) + '</span></p><div class="line">' + playBtn(d.listen.tl, 'Play the ' + d.listen.who.toLowerCase()) + '<p class="hint">' + (sub.checked ? tl(d.listen.tl) : 'Listen first — the text appears after you answer.') + '</p></div>' +
      '<fieldset class="choices"><legend>' + d.listen.q + '</legend>' + d.listen.opts.map(function (o, i) { return '<button class="choice' + (sub.pick === i ? ' on' : '') + (sub.checked && i === d.listen.ans ? ' right' : '') + '" data-act="pick:' + i + '" aria-pressed="' + (sub.pick === i) + '"' + (sub.checked ? ' disabled' : '') + '>' + tl(o) + '</button>'; }).join('') + '</fieldset>' +
      (sub.checked ? feedback(sub.pick === d.listen.ans, (sub.pick === d.listen.ans ? '' : 'It was ' + tl(d.listen.opts[d.listen.ans]) + '. ') + esc(d.listen.en)) + '<p class="back">' + tl(d.listen.back) + '</p><button class="primary" data-act="next">Continue</button>'
        : '<label class="unsure"><input type="checkbox" data-act="unsure"' + (sub.unsure ? ' checked' : '') + '> I’m not sure</label><button class="primary" data-act="check"' + (sub.pick == null ? ' disabled aria-describedby="needpick"' : '') + '>Check</button>' + (sub.pick == null ? '<p class="quiet" id="needpick">Pick what you heard. The choices differ by one sound.</p>' : ''));
  } else if (st === 'speak') {
    var rec = sub.rec;
    body = '<p class="lead">Your turn <span>' + d.speak.cue + '</span></p>' + (rec === 'done' ? '<div class="line"><p class="tlbig">' + tl(d.speak.tl) + '</p></div>' + reveal(d.speak.en) : '<p class="quiet">Say it your own way, from memory. ' + d.guide.name + '’s line appears after you have spoken.</p>') +
      (rec === 'on' ? '<div class="meter" role="status" aria-label="Listening"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><button class="primary" data-act="recstop">Stop</button>'
        : rec === 'done' ? '<div class="pair"><button class="clip" data-act="noop">' + icon('play') + ' You · 0:04</button><button class="clip" data-act="say" data-text="' + esc(d.speak.tl) + '">' + icon('play') + ' ' + d.guide.name + '</button></div><p class="quiet">Compare the two by ear. This is not a pronunciation score, and speaking never holds back your progress.</p><button class="primary" data-act="next">Sounded like it</button><button class="link" data-act="rec">Try again</button>'
          : '<button class="primary mic" data-act="rec">' + icon('mic') + ' Tap and speak</button><button class="link" data-act="next">Not now — I can’t speak here</button>');
  } else if (st === 'read') {
    body = '<p class="lead">A sign on the door <span>read it before you leave</span></p><div class="signcard" lang="' + d.tl + '">' + d.read.sign.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>' +
      '<label class="field"><span>' + d.read.q + '</span><input type="text" id="ans" autocomplete="off" autocapitalize="off" value="' + esc(sub.val || '') + '"' + (sub.checked ? ' readonly' : '') + '></label>' +
      (sub.checked ? feedback(sub.ok, (sub.ok ? '' : 'The sign says ' + tl(d.read.model) + '. ') + esc(d.read.en)) + '<button class="primary" data-act="next">Continue</button>'
        : '<label class="unsure"><input type="checkbox" data-act="unsure"' + (sub.unsure ? ' checked' : '') + '> I’m not sure</label><button class="primary" data-act="checkread">Check</button><button class="link demo" data-act="fill:' + esc(d.read.sample) + '">Prototype helper: fill a sample answer</button>');
  } else if (st === 'tip') {
    body = '<p class="lead with-av">' + avatar() + d.culture.title + ' <span>how people do it here</span></p><div class="line">' + playBtn(d.culture.tl) + '<p class="tlbig">' + tl(d.culture.tl) + '</p></div><p class="tr">' + esc(d.culture.en) + '</p><p class="factnote">AI-drafted · fact not re-checked</p><button class="primary" data-act="next">Open my journal</button>';
  } else {
    body = '<p class="lead">Your journal line <span>' + d.write.prompt + '</span></p>' +
      '<label class="field"><span class="sr">Write in ' + d.name + '</span><textarea id="ans" rows="3" lang="' + d.tl + '"' + (sub.checked ? ' readonly' : '') + '>' + esc(sub.val || '') + '</textarea></label>' +
      (sub.pieces && !sub.checked ? '<div class="pieces" role="group" aria-label="Word pieces">' + d.write.pieces.map(function (p) { return '<button data-act="piece:' + esc(p) + '">' + tl(p) + '</button>'; }).join('') + '<p class="quiet">Word pieces are the easier step: a correct line counts as “hard” and never towards mastery.</p></div>' : '') +
      (sub.checked ? feedback(sub.ok, sub.ok ? 'This goes into your journal exactly as you wrote it.' : 'Compare with ' + d.guide.name + '’s line, then it goes into your journal as you wrote it.') + '<div class="model"><small>' + d.guide.name + ' would write</small><p>' + tl(d.write.model) + '</p><p class="tr">' + esc(d.write.en) + '</p></div><button class="primary" data-act="stamp">Stamp my passport</button>'
        : '<button class="primary" data-act="checkwrite">Check my line</button>' + (sub.pieces ? '' : '<button class="link" data-act="pieces">Easier: build it from word pieces</button>') + '<button class="link demo" data-act="fill:' + esc(d.write.model) + '">Prototype helper: fill a sample line</button>');
  }
  return '<section class="place"><div class="pl-top"><button class="iconbtn" data-act="go:journal" aria-label="End the trip">' + icon('close') + '</button><div class="pl-title"><b>' + tl(d.place.tl) + '</b><small>' + d.place.name + ' · ' + c.name + '</small></div>' + stepper + '</div>' +
    '<div class="scene' + (V === 'c' ? ' window' : '') + '">' + (V === 'c' ? '<div class="sky" aria-hidden="true"></div>' : '') + '<div class="stage">' + sc.svg +
    '<span class="mark guide' + (st === 'arrive' || st === 'tip' || st === 'speak' ? ' on' : '') + '" style="left:' + sc.an.guide[0] + '%;top:' + sc.an.guide[1] + '%" aria-hidden="true">' + tl(d.guide.tl) + '</span>' +
    '<span class="mark shop' + (st === 'listen' ? ' on' : '') + '" style="left:' + sc.an.shop[0] + '%;top:' + sc.an.shop[1] + '%" aria-hidden="true">' + tl(d.place.shopTl) + '</span>' +
    '<span class="mark sign' + (st === 'read' ? ' on' : '') + '" style="left:' + sc.an.sign[0] + '%;top:' + sc.an.sign[1] + '%" aria-hidden="true">sign</span>' +
    '</div></div><div class="sit">' + body + '</div></section>';
}
function stampScreen() {
  var d = D(), c = todayCity(), sc = sceneSVG(S.lang, { people: false });
  return '<section class="stampmoment"><p class="kicker">' + tl(d.date) + '</p><h1>' + c.name + ' is in your passport</h1>' +
    '<div class="passpage"><div class="bigstamp">' + stamp(c, d.date) + '</div>' +
    '<figure class="photo small"><span class="tape" aria-hidden="true"></span>' + sc.svg + '<figcaption>' + tl(d.place.tl) + '</figcaption></figure>' +
    '<p class="hand big">' + tl(S.typed[S.lang] || d.write.model) + '</p><span class="by">Written by you · your voice clip 0:04 is kept on this device</span>' +
    '<p class="gnote"><b>' + tl(d.guide.tl) + '</b> ' + tl(d.culture.tl) + '</p></div>' +
    '<ul class="facts"><li><b>9</b> minutes</li><li><b>6</b> recalled</li><li><b>2</b> new</li></ul>' + ring(9, 10) +
    '<p class="quiet">The stamp marks the visit. What you have truly mastered is checked later, on other trips, and shown honestly in Me.</p>' +
    '<button class="primary" data-act="finish">Close the journal</button></section>';
}
function library() {
  var d = D(), lv = ['A1', 'A2', 'B1', 'B2', 'C1'], rows = d.lib[S.libTab];
  return '<section class="library"><div class="shopfront" aria-hidden="true">' + (function () { bb = [1e9, 1e9, -1e9, -1e9]; var s = house({ x: 0, y: 0, w: 2.2, d: 1.8, h: 26, roof: 'gable', rh: 10, door: 1, glyph: 1, wall: 'wall2' }) + tree(-0.4, 1.9), v = [bb[0] - 18, bb[1] - 20, bb[2] - bb[0] + 24, bb[3] - bb[1] + 24]; bb = null; return '<svg viewBox="' + v.join(' ') + '" class="iso">' + s + '</svg>'; })() + '</div>' +
    '<p class="kicker">The bookshop in ' + todayCity().name + '</p><h1>Library</h1><p class="quiet">Everything from A1 to C1 is on the shelves. Nothing here is locked; browsing never changes your progress.</p>' +
    '<div class="seg" role="group" aria-label="Level">' + lv.map(function (x) { return '<button aria-pressed="' + (x === d.level) + '" data-act="noop">' + x + '</button>'; }).join('') + '</div>' +
    '<div class="seg two" role="group" aria-label="Shelf"><button aria-pressed="' + (S.libTab === 'g') + '" data-act="lib:g">Grammar</button><button aria-pressed="' + (S.libTab === 'w') + '" data-act="lib:w">Words</button></div>' +
    '<ul class="rows">' + rows.map(function (r) { return '<li><button data-act="noop"><b>' + tl(r[0]) + '</b><small>' + esc(r[1]) + '</small><span class="from">met in ' + todayCity().name + '</span></button></li>'; }).join('') + '</ul></section>';
}
function practice() {
  return '<section class="simple"><p class="kicker">Practice</p><h1>Short walks</h1><p class="quiet">Mixed review without a new place. Old words from every trip, in new sentences.</p>' +
    '<button class="primary" data-act="noop">Take a 2-minute walk<small>mixed review · guide’s voice first</small></button>' +
    '<ul class="rows"><li><button data-act="noop"><b>Commute player</b><small>Listen on the way — hands-free episodes</small></button></li><li><button data-act="noop"><b>Stories</b><small>Chapters set in the cities you visited</small></button></li><li><button data-act="noop"><b>Speaking corner</b><small>Record, compare, try again — never graded</small></button></li></ul></section>';
}
function me() {
  var d = D();
  return '<section class="simple"><p class="kicker">Me</p><h1>Honest progress</h1><ul class="facts wide"><li><b>38</b> mastered <small>checked twice, a week apart</small></li><li><b>112</b> learning</li><li><b>4</b> need a refresh</li></ul>' + ring(minutes(), 10, 1) +
    '<ul class="rows"><li><button data-act="noop"><b>My languages</b><small>' + d.name + ' is current</small></button></li><li><button data-act="noop"><b>Daily minutes</b><small>10 minutes — change any time</small></button></li><li><button data-act="noop"><b>Settings</b><small>Sound, reading aids, backup</small></button></li></ul></section>';
}

/* ---------- shell ---------- */
var TABS = [['journal', 'Journal'], ['trip', 'Trip'], ['practice', 'Practice'], ['library', 'Library'], ['me', 'Me']];
function render(keepFocus) {
  var el = document.getElementById('app'), full = S.screen === 'place' || S.screen === 'stamp';
  var view = { journal: V === 'b' ? journalB : V === 'c' ? journalC : journalA, trip: trip, place: place, stamp: stampScreen, library: library, practice: practice, me: me }[S.screen]();
  var top = full ? '' : '<header class="top"><div class="langs" role="group" aria-label="Language">' + Object.keys(L).map(function (k) { return '<button lang="' + k + '" aria-pressed="' + (k === S.lang) + '" data-act="lang:' + k + '">' + L[k].name + '</button>'; }).join('') + '</div></header>';
  var tabs = full ? '' : '<nav class="tabs" aria-label="Main">' + TABS.map(function (t) { return '<button data-act="go:' + t[0] + '"' + (S.screen === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[0]) + '<span>' + t[1] + '</span></button>'; }).join('') + '</nav>';
  document.documentElement.setAttribute('data-lang', S.lang);
  document.documentElement.setAttribute('data-screen', S.screen);
  el.innerHTML = top + '<main id="main" tabindex="-1">' + view + '</main>' + tabs;
  if (!keepFocus) { window.scrollTo(0, 0); var m = document.getElementById('main'); m.scrollTop = 0; }
  if (V === 'b' && S.screen === 'journal') { var pan = el.querySelector('.pan'); if (pan) pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2; }
}
function val() { var a = document.getElementById('ans'); return a ? a.value : ''; }
function act(a, t) {
  var p = a.split(':'), k = p[0], v = p.slice(1).join(':'), d = D(), sub = S.sub, keep = false;
  if (k === 'go') { S.screen = v; if (v === 'place') { S.step = 0; S.sub = {}; } S.sel = null; }
  else if (k === 'lang') { S.lang = v; S.sel = null; if (S.screen === 'place' || S.screen === 'stamp') S.screen = 'journal'; }
  else if (k === 'sel') { S.sel = v; keep = true; }
  else if (k === 'sheet') { S.sheet = !S.sheet; keep = true; }
  else if (k === 'lib') { S.libTab = v; keep = true; }
  else if (k === 'say') { say(t.getAttribute('data-text')); t.classList.add('playing'); setTimeout(function () { t.classList.remove('playing'); }, 2600); return; }
  else if (k === 'next') { S.step++; S.sub = {}; }
  else if (k === 'pick') { sub.pick = +v; keep = true; }
  else if (k === 'unsure') { sub.unsure = t.checked; return; }
  else if (k === 'check') { sub.checked = true; keep = true; }
  else if (k === 'rec') { sub.rec = 'on'; keep = true; setTimeout(function () { if (S.sub === sub && sub.rec === 'on') { sub.rec = 'done'; render(true); } }, 2200); }
  else if (k === 'recstop') { sub.rec = 'done'; keep = true; }
  else if (k === 'fill') { sub.val = v; keep = true; }
  else if (k === 'piece') { sub.val = (val() + (d.tl === 'ja' ? '' : ' ') + v).trim(); keep = true; }
  else if (k === 'pieces') { sub.val = val(); sub.pieces = true; keep = true; }
  else if (k === 'checkread') { sub.val = val(); if (!sub.val.trim()) return; sub.ok = d.read.ok.test(sub.val); sub.checked = true; keep = true; }
  else if (k === 'checkwrite') { sub.val = val(); if (!sub.val.trim()) return; sub.ok = d.write.keys.every(function (x) { return sub.val.toLowerCase().indexOf(x) >= 0; }); sub.checked = true; S.typed[S.lang] = sub.val.trim(); keep = true; }
  else if (k === 'stamp') { S.screen = 'stamp'; }
  else if (k === 'finish') { S.done[S.lang] = true; S.screen = 'journal'; }
  else if (k === 'noop') { return; }
  render(keep);
}
document.addEventListener('click', function (e) { var t = e.target.closest('[data-act]'); if (t && !t.disabled && t.type !== 'checkbox') act(t.getAttribute('data-act'), t); });
document.addEventListener('change', function (e) { var t = e.target.closest('input[type=checkbox][data-act]'); if (t) act(t.getAttribute('data-act'), t); });
/* deep links for review and screenshots: #screen=place&lang=fr&step=2&done=1&sheet=1&sub=checked */
location.hash.slice(1).split('&').forEach(function (kv) {
  var p = kv.split('='), k = p[0], v = decodeURIComponent(p[1] || '');
  if (k === 'screen') S.screen = v; if (k === 'lang' && L[v]) S.lang = v; if (k === 'step') S.step = +v; if (k === 'sheet') S.sheet = true;
  if (k === 'done') { S.done[S.lang] = true; }
  if (k === 'sub') v.split(',').forEach(function (x) { var q = x.split(':'); S.sub[q[0]] = q[1] === undefined ? true : isNaN(q[1]) ? q[1] : +q[1]; });
});
if (S.screen === 'stamp' || S.done[S.lang]) S.typed[S.lang] = L[S.lang].write.model;
render();
})();
