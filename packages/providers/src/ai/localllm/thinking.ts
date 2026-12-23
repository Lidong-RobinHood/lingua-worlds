// Qwen3-family models may write a "thinking" block before the answer. The learner never sees it.
/** Removes `<think>…</think>` blocks (also an unfinished one at the end) and surrounding blank lines. */
export function stripThinking(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/<think>[\s\S]*$/, '')
    .replace(/^\s+/, '')
    .replace(/\s+$/, '');
}

/** For a stream: feeds raw deltas, returns what may be shown now (nothing while inside a thinking block). */
export class ThinkingFilter {
  private raw = '';
  private emitted = '';
  push(delta: string): string {
    this.raw += delta;
    let v = this.raw.replace(/<think>[\s\S]*?<\/think>/g, '');
    const open = v.indexOf('<think>');
    if (open >= 0) v = v.slice(0, open);
    else
      for (let k = 6; k >= 1; k--)
        if (v.endsWith('<think>'.slice(0, k))) {
          v = v.slice(0, v.length - k); // a tag may be starting: hold it back
          break;
        }
    v = v.replace(/^\s+/, '');
    if (!v.startsWith(this.emitted)) return '';
    const out = v.slice(this.emitted.length);
    this.emitted = v;
    return out;
  }
}
