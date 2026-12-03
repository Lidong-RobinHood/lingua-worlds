// Results survive restarts so tests can be collected over several days.
// Shared origin (ADR-0035): every key carries the `lingua-worlds:` prefix.
export const PREFIX = 'lingua-worlds:spike:';

export type Status = 'pass' | 'fail' | 'info' | 'n/a' | 'pending';

export interface Result {
  id: string;
  label: string;
  status: Status;
  detail: string;
  at: string;
  mode: string;
}

const RESULTS_KEY = `${PREFIX}results`;
const listeners = new Set<() => void>();

export function displayMode(): string {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standalone ? 'installed' : 'browser';
}

export function loadResults(): Record<string, Result> {
  try {
    return JSON.parse(localStorage.getItem(RESULTS_KEY) ?? '{}') as Record<string, Result>;
  } catch {
    return {};
  }
}

export function record(id: string, label: string, status: Status, detail = ''): void {
  const all = loadResults();
  all[id] = { id, label, status, detail, at: new Date().toISOString(), mode: displayMode() };
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(all));
  } catch {
    /* storage full or blocked: result still shown on screen */
  }
  listeners.forEach((fn) => fn());
}

export function getResult(id: string): Result | undefined {
  return loadResults()[id];
}

export function clearResults(): void {
  localStorage.removeItem(RESULTS_KEY);
  listeners.forEach((fn) => fn());
}

export function onResultsChange(fn: () => void): void {
  listeners.add(fn);
}

export function getJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function setJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
