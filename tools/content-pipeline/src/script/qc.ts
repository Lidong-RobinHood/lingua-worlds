// ADR-0077 script course: QC and assembly of the AI-drafted course data (generated/<pack>/kana.json-style groups).
export interface CourseSrcChar {
  char: string;
  romaji: string;
  /** Extra accepted spellings for this character only, merged on top of the romaji-keyed alternates (e.g. を "wo"). */
  accept?: string[];
  mnemonic: Record<string, string>;
  word: { text: string; romaji: string; gloss: Record<string, string> };
}
export interface CourseSrcGroup {
  id: string;
  script: string;
  label: Record<string, string>;
  chars: CourseSrcChar[];
}
export interface CourseFinding {
  code: 'dup-group' | 'dup-char' | 'empty' | 'lang' | 'word' | 'script';
  at: string;
  detail?: string;
}

export function qcCourse(i: { groups: readonly CourseSrcGroup[]; langs: readonly string[]; scripts: readonly string[] }): CourseFinding[] {
  const out: CourseFinding[] = [];
  const gs = new Set<string>();
  const cs = new Set<string>();
  for (const g of i.groups) {
    if (gs.has(g.id)) out.push({ code: 'dup-group', at: g.id });
    gs.add(g.id);
    if (!i.scripts.includes(g.script)) out.push({ code: 'script', at: g.id, detail: g.script });
    if (!g.chars.length) out.push({ code: 'empty', at: g.id });
    for (const l of i.langs) if (!g.label[l]?.trim()) out.push({ code: 'lang', at: g.id, detail: `label ${l}` });
    for (const c of g.chars) {
      const at = `${g.id}/${c.char}`;
      if (cs.has(c.char)) out.push({ code: 'dup-char', at });
      cs.add(c.char);
      if (!c.romaji.trim() || !c.word.text.trim() || !c.word.romaji.trim()) out.push({ code: 'empty', at });
      if (!c.word.text.includes(c.char)) out.push({ code: 'word', at, detail: c.word.text });
      for (const l of i.langs) {
        if (!c.mnemonic[l]?.trim()) out.push({ code: 'lang', at, detail: `mnemonic ${l}` });
        if (!c.word.gloss[l]?.trim()) out.push({ code: 'lang', at, detail: `word ${l}` });
      }
    }
  }
  return out;
}

/** Pack shape (core `ScriptCourse`): `romaji` → `sound`, plus accepted alternative spellings: the romaji-keyed
 * alternates first, then the character's own `accept` (deduplicated, never the sound itself). */
export function assembleCourse(groups: readonly CourseSrcGroup[], scripts: { id: string; name: Record<string, string> }[], alternates: Readonly<Record<string, readonly string[]>>) {
  return {
    scripts,
    groups: groups.map((g) => ({
      id: g.id,
      script: g.script,
      label: g.label,
      chars: g.chars.map((c) => {
        const accept = [...new Set([...(alternates[c.romaji] ?? []), ...(c.accept ?? [])])].filter((x) => x !== c.romaji);
        return { char: c.char, sound: c.romaji, ...(accept.length ? { accept } : {}), mnemonic: c.mnemonic, word: { text: c.word.text, sound: c.word.romaji, gloss: c.word.gloss } };
      }),
    })),
  };
}
