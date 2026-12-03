import { getResult } from '../store';
import { Log, autoRow, button, card, el, errText, manualRow } from '../ui';

const TYPES = ['audio/mp4', 'audio/mp4;codecs=mp4a.40.2', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/wav'];

export function recorderCard(): void {
  const body = card(
    'recorder',
    '5 · Recording & self-compare (offline spoken route)',
    'Listen to the model sentence, record yourself saying it, play both, then mark "matched" or "not yet". Nothing leaves the phone.',
  );
  const log = new Log(body);
  const formats = autoRow(body, 'rec.formats', 'MediaRecorder formats');
  const recRow = autoRow(body, 'rec.record', 'Record + play back');
  const route = autoRow(body, 'rec.self-compare', 'Self-compare marked');

  if (typeof MediaRecorder === 'undefined') formats('fail', 'MediaRecorder missing');
  else formats('info', TYPES.filter((t) => MediaRecorder.isTypeSupported(t)).join(', ') || 'none of the tested types');

  const model = el('audio', { controls: true, src: './audio/es_05.m4a', preload: 'none' });
  const mine = el('audio', { controls: true });
  body.append(
    el('p', { lang: 'es', class: 'tl' }, 'Me gustaría un café con leche, por favor.'),
    el('div', { class: 'pair' }, el('span', {}, 'Model: '), model),
    el('div', { class: 'pair' }, el('span', {}, 'You: '), mine),
  );

  let rec: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let chunks: Blob[] = [];
  let tapAt = 0;
  let startAt = 0;

  const start = async (): Promise<void> => {
    try {
      tapAt = performance.now();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
      rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstart = () => {
        startAt = performance.now();
        log.add(`recording (${rec?.mimeType}), ${Math.round(startAt - tapAt)} ms after tap`);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: rec?.mimeType });
        const secs = ((performance.now() - startAt) / 1000).toFixed(1);
        mine.src = URL.createObjectURL(blob);
        stream?.getTracks().forEach((t) => t.stop());
        log.add(`stopped: ${secs} s, ${(blob.size / 1024).toFixed(0)} KB`);
        recRow('info', `${rec?.mimeType}, ${secs} s, ${(blob.size / 1024).toFixed(0)} KB, start latency ${Math.round(startAt - tapAt)} ms`);
      };
      rec.start();
    } catch (e) {
      recRow('fail', errText(e));
    }
  };
  body.append(
    el(
      'div',
      { class: 'btns' },
      button('● Record', start, 'primary'),
      button('■ Stop', () => {
        if (rec?.state === 'recording') rec.stop();
      }),
      button('Matched', () => route('pass', `matched${getResult('rec.record') ? '' : ' (no recording yet)'}`), 'ok'),
      button('Not yet', () => route('pass', 'not yet (route works)'), 'quiet'),
    ),
  );
  manualRow(body, 'rec.playback', 'Recording plays back clearly', 'Pass if your recording plays back and you can hear yourself clearly next to the model clip.');
}
