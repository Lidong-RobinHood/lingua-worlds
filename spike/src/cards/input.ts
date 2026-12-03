import { Log, autoRow, card, el, manualRow } from '../ui';

const FIELDS: [string, string, string][] = [
  ['ja', '日本語 (kana → kanji)', 'type: たべます → 食べます, then Enter'],
  ['fr', 'Français (long-press accents)', 'type: élève, garçon, où, être'],
  ['es', 'Español (long-press accents)', 'type: ¿Dónde está el niño? ¡Olé!'],
];

function codepoints(s: string): string {
  return [...s]
    .filter((c) => c.charCodeAt(0) > 0x7f)
    .map((c) => `${c}=U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`)
    .join(' ');
}

export function inputCard(): void {
  const body = card(
    'input',
    '7 · Keyboard input (Japanese IME, accents) & fonts',
    'Type in each field with the phone keyboard. The log shows whether Enter arrived while the Japanese keyboard was still converting (it must be ignored then) and which accent characters were produced.',
  );
  const log = new Log(body);
  const imeRow = autoRow(body, 'input.ime-enter', 'Enter during IME conversion detected and ignored');
  const accentRow = autoRow(body, 'input.accents', 'Accent characters produced');

  for (const [lang, label, hint] of FIELDS) {
    const input = el('input', {
      type: 'text',
      lang,
      autocapitalize: 'off',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: hint,
      'aria-label': label,
    });
    input.addEventListener('compositionstart', () => log.add(`${lang}: composition start`));
    input.addEventListener('compositionend', () => log.add(`${lang}: composition end "${input.value}"`));
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (e.isComposing || e.keyCode === 229) {
        log.add(`${lang}: Enter IGNORED (isComposing=${e.isComposing}, keyCode=${e.keyCode})`);
        if (lang === 'ja') imeRow('pass', `Enter during conversion seen (isComposing=${e.isComposing}, keyCode=${e.keyCode}) and ignored`);
        return;
      }
      e.preventDefault();
      const v = input.value;
      log.add(`${lang}: SUBMIT "${v}" NFC-same=${v === v.normalize('NFC')} ${codepoints(v)}`);
      if (lang !== 'ja' && /[^\x00-\x7f]/.test(v)) accentRow('info', `${lang}: ${codepoints(v)} (NFC=${v === v.normalize('NFC')})`);
      if (lang === 'ja' && /[一-鿿]/.test(v)) log.add('ja: kanji submitted after conversion');
    });
    body.append(el('label', { class: 'field block' }, label, input));
  }
  manualRow(
    body,
    'input.ime-manual',
    'Japanese: Enter confirms conversion without submitting',
    'Pass if pressing Enter to confirm a kanji choice did NOT produce a SUBMIT line, and a second Enter did.',
  );

  body.append(
    el('p', { class: 'hint' }, 'Glyph check: the same characters with lang="ja" and lang="zh". Japanese forms should look Japanese (e.g. 直 and 骨 differ).'),
    el(
      'div',
      { class: 'glyphs' },
      el('div', {}, 'ja: ', el('span', { lang: 'ja', class: 'big' }, '直 骨 角 写 今 刃')),
      el('div', {}, 'zh: ', el('span', { lang: 'zh-Hans', class: 'big' }, '直 骨 角 写 今 刃')),
    ),
  );
  manualRow(body, 'fonts.ja', 'Japanese glyph forms correct (lang="ja")', 'Pass if the ja line uses Japanese glyph shapes (on many phones the two lines differ slightly).');
}
