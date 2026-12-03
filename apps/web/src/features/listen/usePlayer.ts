// Clip playback state for the listening, dictation and shadowing screens: speed, "listened to the end", and
// whether the platform could play the clip at all (e.g. no AAC decoder) — all through the ClipPlayer port.
import { useCallback, useState } from 'react';
import type { ReaderText } from '@lw/core';
import { useServices } from '../../state/services';

export const SPEEDS = [0.75, 1, 1.25] as const;
export type Speed = (typeof SPEEDS)[number];

export function usePlayer(lang: string | undefined, text: ReaderText | undefined) {
  const s = useServices();
  const [rate, setRate] = useState<Speed>(1);
  const [listened, setListened] = useState(false);
  const [failed, setFailed] = useState(false);
  const [plays, setPlays] = useState(0);
  const playable = !!lang && !!text?.audio && s.clips.has(lang, text.audio.clipHash);
  const play = useCallback(
    async (at?: number) => {
      if (!lang || !text?.audio) return false;
      setPlays((n) => n + 1);
      const ok = await s.clips.play(lang, text.audio.clipHash, { rate: at ?? rate, onEnded: () => setListened(true) });
      if (!ok) setFailed(true);
      return ok;
    },
    [s, lang, text, rate],
  );
  return { playable, play, rate, setRate, listened, failed, plays };
}
