// ADR-0072 listening exercises: pack data and plan task types (no logic; shared by ports and session).
export type Glosses = Record<string, string>;
export type ListenQuestion =
  | { format: 'choice'; q: Glosses; options: Glosses[]; answer: number }
  | { format: 'typed'; q: Glosses; accept: Record<string, string[]>; /** target-language forms, right in every app language (owner 16 Dec) */ tl?: string[] }
  | { format: 'tl-choice'; q: string; options: string[]; answer: number };
/** Pack data (`content/listen/listen.json`), AI-drafted until reviewed. */
export interface PackListen {
  meaning: { contextId: string; unitId: string; wrong: Glosses[] }[];
  scenes: { sceneId: string; questions: ListenQuestion[] }[];
}
export interface ListenAudio {
  clipHash: string;
  durMs: number;
}
export interface ListenContext {
  text: string;
  gloss: Glosses;
  audio?: ListenAudio;
}
export type ListenTask =
  | { kind: 'meaning'; id: string; unitId: string; contextId: string; text: string; gloss: string; audio: ListenAudio; options: string[]; answer: number; lang: string }
  | ({ kind: 'question'; id: string; sceneId: string; text: string; audio: ListenAudio; q: string; qLang: string } & (
      | { format: 'choice' | 'tl-choice'; options: readonly string[]; answer: number }
      | { format: 'typed'; accept: readonly string[] }
    ));

