// ADR-0095, Settings → AI: "Download a language model (optional)". The exception, not the default: collapsed behind
// one row, the first line says the built-in partner needs no download. One row per catalogue entry with its name,
// the storage it takes, the languages it was tried in, one plain line on strengths and limits, and its state. A
// download starts only from the sheet's button; a model on the device always has "Remove" (it frees everything).
// Nothing here is stored or requested before that tap.
import { useCallback, useEffect, useRef, useState } from 'react';
import { LOCAL_RUNTIME_BYTES, LocalModelError } from '@lw/core';
import type { DeviceProfile, LocalModelEntry } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import type { LocalModelRow } from '../../app/aiFacade';
import { useTModels } from './useTModels';
import type { ModelsKey, TModels } from './useTModels';
import './models.css';

const SUMMARY: Record<LocalModelEntry['summary'], ModelsKey> = { best: 'models.summary.best', balanced: 'models.summary.balanced', smallest: 'models.summary.smallest' };
const WHY: Record<string, ModelsKey> = { 'no-engine': 'models.why.noEngine', 'no-f16': 'models.why.noF16', 'gpu-buffer': 'models.why.gpuBuffer', memory: 'models.why.memory', phone: 'models.why.phone', storage: 'models.why.storage' };
const ERR: Record<string, ModelsKey> = { offline: 'models.err.offline', blocked: 'models.err.blocked', http: 'models.err.http', checksum: 'models.err.checksum', 'no-space': 'models.err.noSpace', unsupported: 'models.err.unsupported' };
const mb = (bytes: number) => Math.round(bytes / 1_000_000);

function langNames(codes: readonly string[], ui: string): string {
  try {
    const dn = new Intl.DisplayNames([ui], { type: 'language' });
    return codes.map((c) => dn.of(c) ?? c).join(', ');
  } catch {
    return codes.join(', ');
  }
}

export function LocalModels() {
  const { ai } = useServices();
  const { profile } = useProfile();
  const { lang } = useI18n();
  const t = useTModels();
  const pid = profile?.id ?? '';
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<LocalModelRow[] | null>(null);
  const [device, setDevice] = useState<DeviceProfile | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<LocalModelRow | null>(null);
  const [note, setNote] = useState<{ id: string; text: string } | null>(null);
  const ctl = useRef<Record<string, { abort: AbortController; run?: Promise<void> }>>({});
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // reads the device and the cache only; the list is not read at all until the learner opens it
  const refresh = useCallback(async () => {
    if (!pid) return;
    const r = await ai.localModels.list(pid, progressRef.current);
    setRows(r.rows);
    setDevice(r.device);
  }, [ai, pid]);
  useEffect(() => {
    if (open) void refresh();
  }, [open, refresh]);

  if (!pid) return null;
  const replaced = (row: LocalModelRow) => rows?.find((r) => r.entry.id !== row.entry.id && (r.state.kind === 'ready' || r.state.kind === 'in-use'))?.entry;

  function start(row: LocalModelRow) {
    const run = begin(row);
    const slot = ctl.current[row.entry.id];
    if (slot) slot.run = run;
  }

  async function begin(row: LocalModelRow) {
    const id = row.entry.id;
    const old = replaced(row);
    setSheet(null);
    setNote(null);
    const c = new AbortController();
    ctl.current[id] = { abort: c };
    setProgress((p) => ({ ...p, [id]: 0 }));
    try {
      await ai.localModels.download(pid, id, (p) => setProgress((x) => ({ ...x, [id]: (p.doneBytes / p.totalBytes) * 100 })), c.signal);
      // one model at a time: the replaced one goes once the new one is ready
      if (old) await ai.localModels.remove(pid, old.id);
      await ai.localModels.select(pid, id);
    } catch (e) {
      if (!c.signal.aborted) setNote({ id, text: t(ERR[e instanceof LocalModelError ? e.code : ''] ?? 'models.err.other') });
    } finally {
      delete ctl.current[id];
      const { [id]: _gone, ...rest } = progressRef.current;
      progressRef.current = rest; // set now: the refresh below must not see the finished download as running
      setProgress(rest);
      await refresh();
    }
  }

  async function cancel(id: string) {
    ctl.current[id]?.abort.abort();
    await ctl.current[id]?.run?.catch(() => undefined);
    // partial and temporary files go with it: a cancelled download leaves nothing on the device
    await ai.localModels.remove(pid, id);
    setNote({ id, text: t('models.removed') });
    await refresh();
  }

  return (
    <details className="lm-fold card" open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)} data-testid="local-models">
      <summary>{t('models.row')}</summary>
      <div className="stack">
        <p data-testid="lm-first">
          <strong>{t('models.first')}</strong>
        </p>
        <p className="muted small">{t('models.intro')}</p>
        {open && rows && (
          <ul className="lm-list">
            {rows.map((row) => (
              <Row key={row.entry.id} row={row} device={device} ui={lang} t={t} busy={Object.keys(progress).length > 0} note={note?.id === row.entry.id ? note.text : undefined} onAsk={() => setSheet(row)} onCancel={() => void cancel(row.entry.id)} onUse={() => void ai.localModels.select(pid, row.entry.id).then(refresh)} onRemove={() => void ai.localModels.remove(pid, row.entry.id).then(() => (setNote({ id: row.entry.id, text: t('models.removed') }), refresh()))} />
            ))}
          </ul>
        )}
        {sheet && (
          <div className="card stack" role="dialog" aria-modal="true" aria-labelledby="lm-sheet-title" data-testid="lm-sheet">
            <h4 id="lm-sheet-title">{t('models.sheet.title', { name: sheet.entry.name })}</h4>
            <p>{t('models.sheet.what', { mb: mb(sheet.bytes), rt: mb(LOCAL_RUNTIME_BYTES) })}</p>
            <p>{t('models.sheet.from', { source: sheet.entry.repo.split('/')[0] ?? '', vendor: sheet.entry.vendor, licence: sheet.entry.licence })}</p>
            <p>{t('models.sheet.wifi')}</p>
            <p>{t('models.sheet.privacy')}</p>
            <p>{t('models.sheet.remove')}</p>
            {replaced(sheet) && <p>{t('models.sheet.replace', { old: replaced(sheet)!.name })}</p>}
            <div className="lm-acts">
              <button type="button" className="btn btn-primary" onClick={() => start(sheet)}>
                {t('models.sheet.confirm', { mb: mb(sheet.bytes + LOCAL_RUNTIME_BYTES) })}
              </button>
              <button type="button" className="btn" onClick={() => setSheet(null)}>
                {t('models.sheet.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>
    </details>
  );
}

function Row({ row, device, ui, t, busy, note, onAsk, onCancel, onUse, onRemove }: { row: LocalModelRow; device: DeviceProfile | null; ui: string; t: TModels; busy: boolean; note: string | undefined; onAsk(): void; onCancel(): void; onUse(): void; onRemove(): void }) {
  const { entry, state } = row;
  const free = device?.freeStorageMb;
  const stateText =
    state.kind === 'missing' ? t('models.state.missing') : state.kind === 'downloading' ? t('models.state.downloading', { pct: state.percent }) : state.kind === 'ready' ? t('models.state.ready') : state.kind === 'in-use' ? t('models.state.inUse') : t('models.state.notPossible');
  return (
    <li className="card stack" data-testid={`lm-${entry.id}`} data-state={state.kind}>
      <div className="lm-row-head">
        <h4>{entry.name}</h4>
        <span className="badge" data-tone={state.kind === 'in-use' || state.kind === 'ready' ? undefined : 'quiet'} role="status">
          {stateText}
        </span>
      </div>
      <p className="small">{t('models.size', { mb: mb(row.bytes + LOCAL_RUNTIME_BYTES) })}</p>
      <p className="muted small">{free === undefined ? t('models.freeUnknown') : t('models.free', { mb: free })}</p>
      <p className="muted small">{t('models.langs', { langs: langNames(entry.languages, ui) })}</p>
      <p className="small">{t(SUMMARY[entry.summary])}</p>
      {state.kind === 'not-possible' && (
        <p className="small" data-testid={`lm-why-${entry.id}`}>
          {t(WHY[state.reason]!, { need: state.needMb ?? 0, have: state.haveMb ?? 0 })} {t('models.why.builtIn')}
        </p>
      )}
      {state.kind === 'downloading' && <progress className="lm-bar" max={100} value={state.percent} aria-label={entry.name} />}
      {note && (
        <p className="small" role="status">
          {note}
        </p>
      )}
      <div className="lm-acts">
        {state.kind === 'missing' && (
          <button type="button" className="btn" disabled={busy} onClick={onAsk}>
            {t('models.download')}
          </button>
        )}
        {state.kind === 'downloading' && (
          <button type="button" className="btn" onClick={onCancel}>
            {t('models.cancel')}
          </button>
        )}
        {state.kind === 'ready' && (
          <button type="button" className="btn" onClick={onUse}>
            {t('models.use')}
          </button>
        )}
        {(state.kind === 'ready' || state.kind === 'in-use') && (
          <button type="button" className="linkbtn" onClick={onRemove}>
            {t('models.remove')}
          </button>
        )}
      </div>
    </li>
  );
}
