import { getJSON, getResult, onResultsChange, record, setJSON, type Status } from './store';

type Attrs = Record<string, string | boolean | undefined>;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === 'text') node.textContent = String(v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children);
  return node;
}

export function button(label: string, onClick: () => void | Promise<void>, cls = ''): HTMLButtonElement {
  const b = el('button', { class: cls, type: 'button' }, label);
  b.addEventListener('click', () => {
    void onClick();
  });
  return b;
}

export function card(id: string, title: string, intro: string): HTMLElement {
  const body = el('div', { class: 'card-body' });
  const root = el(
    'details',
    { class: 'card', id: `card-${id}` },
    el('summary', {}, el('span', { class: 'card-title' }, title), el('span', { class: 'card-badge', id: `badge-${id}` })),
    el('p', { class: 'intro' }, intro),
    body,
  );
  document.getElementById('cards')!.append(root);
  return body;
}

const STATUS_TEXT: Record<Status, string> = {
  pass: 'pass',
  fail: 'fail',
  info: 'recorded',
  'n/a': 'n/a',
  pending: '—',
};

/** A result line filled in by code (automatic check). */
export function autoRow(parent: HTMLElement, id: string, label: string): (status: Status, detail?: string) => void {
  const status = el('span', { class: 'status' });
  const detail = el('span', { class: 'detail' });
  parent.append(el('div', { class: 'row' }, el('span', { class: 'label' }, label), status, detail));
  const paint = (): void => {
    const r = getResult(id);
    const s: Status = r?.status ?? 'pending';
    status.textContent = STATUS_TEXT[s];
    status.dataset.s = s;
    detail.textContent = r ? `${r.detail} (${r.mode})` : '';
  };
  paint();
  onResultsChange(paint);
  return (s, d = '') => record(id, label, s, d);
}

/** A result the owner judges by eye or ear: pass / fail / n.a. plus a note. */
export function manualRow(parent: HTMLElement, id: string, label: string, hint: string): void {
  const note = el('input', { type: 'text', placeholder: 'note (optional)', class: 'note', 'aria-label': `${label} note` });
  note.value = getResult(id)?.detail ?? '';
  const set = (s: Status): void => record(id, label, s, note.value.trim());
  const status = el('span', { class: 'status' });
  const paint = (): void => {
    const r = getResult(id);
    const s: Status = r?.status ?? 'pending';
    status.textContent = STATUS_TEXT[s];
    status.dataset.s = s;
  };
  paint();
  onResultsChange(paint);
  parent.append(
    el(
      'div',
      { class: 'row manual' },
      el('span', { class: 'label' }, label),
      status,
      el('p', { class: 'hint' }, hint),
      el(
        'div',
        { class: 'btns' },
        button('Pass', () => set('pass'), 'ok'),
        button('Fail', () => set('fail'), 'no'),
        button('n/a', () => set('n/a'), 'quiet'),
      ),
      note,
    ),
  );
}

/** Scrolling event log; optionally persisted so it can be read after unlocking the phone. */
export class Log {
  private lines: string[];
  readonly box: HTMLPreElement;
  constructor(
    parent: HTMLElement,
    private readonly key?: string,
  ) {
    this.lines = key ? getJSON<string[]>(key, []) : [];
    this.box = el('pre', { class: 'log' });
    this.box.textContent = this.lines.join('\n');
    parent.append(this.box, button('Clear log', () => this.clear(), 'quiet small'));
  }
  add(msg: string): void {
    const t = new Date();
    const stamp = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}:${String(t.getSeconds()).padStart(2, '0')}`;
    this.lines.push(`${stamp} ${msg}`);
    if (this.lines.length > 300) this.lines.splice(0, this.lines.length - 300);
    this.box.textContent = this.lines.join('\n');
    this.box.scrollTop = this.box.scrollHeight;
    if (this.key) setJSON(this.key, this.lines);
  }
  text(): string {
    return this.lines.join('\n');
  }
  clear(): void {
    this.lines = [];
    this.box.textContent = '';
    if (this.key) setJSON(this.key, []);
  }
}

export function errText(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}
