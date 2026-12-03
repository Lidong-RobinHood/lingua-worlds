import './style.css';
import { audioCard } from './cards/audio';
import { extrasCard, wakeLockCard } from './cards/extras';
import { inputCard } from './cards/input';
import { installCard } from './cards/install';
import { networkCard } from './cards/network';
import { recorderCard } from './cards/recorder';
import { speechCard } from './cards/speech';
import { storageCard } from './cards/storage';
import { clearResults, displayMode, getJSON, loadResults, onResultsChange } from './store';

const SPIKE_VERSION = '0.1.0';

function envLine(): string {
  return `Spike v${SPIKE_VERSION} · mode: ${displayMode()} · ${navigator.userAgent}`;
}

function resultsText(): string {
  const results = Object.values(loadResults()).sort((a, b) => a.id.localeCompare(b.id));
  const lines = results.map((r) => `${r.id}\t${r.status}\t${r.mode}\t${r.at}\t${r.label}\t${r.detail}`);
  const audioLog = getJSON<string[]>('audio.log', []).slice(-60);
  return [
    '# Lingua Worlds M0 spike results',
    envLine(),
    `exported ${new Date().toISOString()}`,
    '',
    'id\tstatus\tmode\tat\tlabel\tdetail',
    ...lines,
    '',
    '# audio log (last 60 lines)',
    ...audioLog,
  ].join('\n');
}

const CARD_OF: Record<string, string> = {
  install: 'install', storage: 'storage', audio: 'audio', ms: 'audio', es: 'audio', wakelock: 'wakelock',
  rec: 'recorder', speech: 'speech', input: 'input', fonts: 'input', cors: 'network', offline: 'network',
  extras: 'extras', a11y: 'extras', battery: 'extras',
};

function paintBadges(): void {
  const counts: Record<string, number> = {};
  const results = Object.values(loadResults());
  for (const r of results) {
    const c = CARD_OF[r.id.split('.')[0]!] ?? '';
    counts[c] = (counts[c] ?? 0) + 1;
  }
  document.querySelectorAll<HTMLElement>('.card-badge').forEach((b) => {
    const n = counts[b.id.replace('badge-', '')] ?? 0;
    b.textContent = n ? `${n} recorded` : '';
  });
  const badge = document.getElementById('done-count');
  if (badge) badge.textContent = `${results.length} results recorded on this phone (${displayMode()} mode)`;
}

document.getElementById('env')!.textContent = envLine();
document.getElementById('env')!.insertAdjacentHTML('afterend', '<p id="done-count" class="sub"></p>');

installCard();
storageCard();
audioCard();
wakeLockCard();
recorderCard();
speechCard();
inputCard();
networkCard();
extrasCard();
paintBadges();
onResultsChange(paintBadges);

const out = document.getElementById('results-out') as HTMLPreElement;
document.getElementById('copy-results')!.addEventListener('click', async () => {
  const text = resultsText();
  out.hidden = false;
  out.textContent = text;
  try {
    await navigator.clipboard.writeText(text);
    out.textContent = `Copied to clipboard ✓\n\n${text}`;
  } catch {
    out.textContent = `Copy failed: select the text below and copy it by hand.\n\n${text}`;
  }
});
document.getElementById('share-results')!.addEventListener('click', async () => {
  try {
    await navigator.share({ title: 'LW spike results', text: resultsText() });
  } catch {
    /* cancelled or unsupported */
  }
});
document.getElementById('clear-results')!.addEventListener('click', () => {
  if (confirm('Delete all stored spike results on this phone?')) clearResults();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
    /* recorded in card 8 */
  });
}
