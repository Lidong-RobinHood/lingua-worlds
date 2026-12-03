import { autoRow, button, card, el, errText, manualRow } from '../ui';

interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
  addEventListener(t: 'release', fn: () => void): void;
}

export function wakeLockCard(): void {
  const body = card('wakelock', '4 · Wake Lock (desk session)', 'Tap the button and leave the phone alone for longer than its auto-lock time. The screen should stay on.');
  const row = autoRow(body, 'wakelock.request', 'navigator.wakeLock.request("screen")');
  let sentinel: WakeLockSentinelLike | null = null;
  const nav = navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<WakeLockSentinelLike> } };
  const request = async (): Promise<void> => {
    if (!nav.wakeLock) return row('fail', 'API missing');
    try {
      sentinel = await nav.wakeLock.request('screen');
      sentinel.addEventListener('release', () => status.textContent = 'Wake lock released.');
      status.textContent = 'Wake lock active.';
      row('pass', 'granted');
    } catch (e) {
      row('fail', errText(e));
    }
  };
  const status = el('p', { class: 'hint' }, 'No wake lock.');
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && sentinel?.released) void request(); // re-acquire after coming back
  });
  body.append(el('div', { class: 'btns' }, button('Keep screen on', request), button('Release', () => void sentinel?.release())), status);
  manualRow(body, 'wakelock.manual', 'Screen stayed on past auto-lock', 'Pass if the screen did not dim/lock while the wake lock was active (note your auto-lock setting).');
}

export function extrasCard(): void {
  const body = card('extras', '9 · Extras (record only)', 'Small facts for later milestones. Nothing here blocks M0.');

  const wc = autoRow(body, 'extras.webcodecs', 'WebCodecs AudioEncoder Opus');
  void (async () => {
    const w = window as unknown as { AudioEncoder?: { isConfigSupported(c: object): Promise<{ supported: boolean }> } };
    if (!w.AudioEncoder) return wc('info', 'AudioEncoder missing');
    try {
      const r = await w.AudioEncoder.isConfigSupported({ codec: 'opus', sampleRate: 48000, numberOfChannels: 1, bitrate: 32000 });
      wc('info', `opus supported=${r.supported}`);
    } catch (e) {
      wc('info', errText(e));
    }
  })();

  const dev = autoRow(body, 'extras.device', 'Device facts');
  const n = navigator as Navigator & { deviceMemory?: number };
  dev('info', `cores ${navigator.hardwareConcurrency ?? '?'}, memory ${n.deviceMemory ?? '?'} GB, screen ${screen.width}×${screen.height}@${devicePixelRatio}`);

  body.append(
    el('p', { class: 'hint' }, 'Screen-reader sample (VoiceOver / TalkBack should switch voice per line):'),
    el('p', { lang: 'ja', class: 'tl' }, '駅はどこですか。'),
    el('p', { lang: 'fr', class: 'tl' }, 'Où est la gare ?'),
    el('p', { lang: 'es', class: 'tl' }, '¿Dónde está la estación?'),
  );
  manualRow(body, 'a11y.voices', 'Screen reader uses the right voice per language', 'Turn on VoiceOver/TalkBack and swipe over the three lines. Pass if each is read in its own language voice.');
  manualRow(body, 'battery.30min', 'Battery drain of a 30-min locked episode', 'Write "start % → end %" in the note, then tap Pass (or n/a).');
}
