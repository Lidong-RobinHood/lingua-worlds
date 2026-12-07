// ADR-0056 voice note of a journal line: optional, per entry, only after the learner asks for it. Record → listen →
// keep or discard. Nothing is graded (golden rule 6: speaking never feeds mastery here) and nothing leaves the device
// (golden rule 9): the recording goes to the journal's own store and into the learner's own backup files.
import { useEffect, useRef, useState } from 'react';
import { JOURNAL_VOICE } from '@lw/core';
import type { BlobLike } from '@lw/core';
import { useServices } from '../../state/services';
import { useJourney } from './context';

type State = { at: 'closed' | 'idle' | 'recording' | 'kept' } | { at: 'preview'; blob: BlobLike; durMs: number };

export function VoiceNote({ lang, entryId, profileId }: { lang: string; entryId: string; profileId: string }) {
  const s = useServices();
  const { tj } = useJourney();
  const [state, setState] = useState<State>({ at: 'closed' });
  const [note, setNote] = useState('');
  const began = useRef(0);
  const recording = useRef(false);
  useEffect(
    () => () => {
      // leaving while recording: stop the microphone, keep nothing
      if (recording.current) void s.recorder?.stop().catch(() => undefined);
    },
    [s],
  );
  if (!s.recorder) return null;
  const rec = s.recorder;

  async function start() {
    setNote('');
    try {
      await rec.start({ maxMs: JOURNAL_VOICE.maxMs });
      began.current = s.clock.now().getTime();
      recording.current = true;
      setState({ at: 'recording' });
    } catch {
      setNote(tj('journey.voice.noMic'));
    }
  }
  async function stop() {
    recording.current = false;
    try {
      const blob = await rec.stop();
      setState({ at: 'preview', blob, durMs: Math.min(JOURNAL_VOICE.maxMs, s.clock.now().getTime() - began.current) });
    } catch {
      setState({ at: 'idle' });
      setNote(tj('journey.voice.noMic'));
    }
  }
  async function keep(blob: BlobLike, durMs: number) {
    const ok = await s.journey.saveVoice({ profileId, lang, entryId, audio: blob, durMs });
    if (ok) {
      setState({ at: 'kept' });
      setNote(tj('journey.voice.kept'));
    } else {
      setState({ at: 'idle' });
      setNote(tj('journey.voice.tooLong', { n: Math.round(JOURNAL_VOICE.maxMs / 1000) }));
    }
  }

  if (state.at === 'closed')
    return (
      <div className="j-voice">
        <button type="button" className="linkbtn" data-testid="voice-add" onClick={() => setState({ at: 'idle' })}>
          {tj('journey.voice.add')}
        </button>
      </div>
    );
  return (
    <div className="j-voice" data-testid="voice-note" data-state={state.at}>
      {state.at !== 'kept' && <p className="j-quiet">{tj('journey.voice.help')}</p>}
      <div className="j-voice-row">
        {state.at === 'idle' && (
          <button type="button" className="btn" data-testid="voice-record" onClick={() => void start()}>
            {tj('journey.voice.record')}
          </button>
        )}
        {state.at === 'recording' && (
          <>
            <span className="j-rec">
              <i aria-hidden="true" /> {tj('journey.voice.recording')}
            </span>
            <button type="button" className="btn" data-testid="voice-stop" onClick={() => void stop()}>
              {tj('journey.voice.stop')}
            </button>
          </>
        )}
        {state.at === 'preview' && (
          <>
            {s.clips.playBlob && (
              <button type="button" className="btn" onClick={() => void s.clips.playBlob?.(state.blob)}>
                {tj('journey.voice.listen')}
              </button>
            )}
            <button type="button" className="btn btn-primary" data-testid="voice-keep" onClick={() => void keep(state.blob, state.durMs)}>
              {tj('journey.voice.keep')}
            </button>
            <button type="button" className="btn" data-testid="voice-discard" onClick={() => setState({ at: 'idle' })}>
              {tj('journey.voice.discard')}
            </button>
          </>
        )}
      </div>
      <p className="j-quiet" role="status">
        {note}
      </p>
    </div>
  );
}
