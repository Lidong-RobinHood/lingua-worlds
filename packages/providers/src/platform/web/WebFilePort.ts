// FilePort for browsers (ARCHITECTURE §7): save = <a download>, pick = <input type=file>. iOS opens the share sheet
// for downloads; the Web Share API path (share) is used when files can be shared.
import type { BlobLike, FileLike, FilePort } from '@lw/core';

export class WebFilePort implements FilePort {
  async saveFile(name: string, data: BlobLike): Promise<'saved' | 'shared' | 'cancelled'> {
    const url = URL.createObjectURL(data as Blob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return 'saved';
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }
  }

  pickFile(accept: string[]): Promise<FileLike | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept.join(',');
      input.style.display = 'none';
      let done = false;
      const finish = (f: FileLike | null) => {
        if (done) return;
        done = true;
        input.remove();
        resolve(f);
      };
      input.addEventListener('change', () => finish(input.files?.[0] ?? null));
      input.addEventListener('cancel', () => finish(null));
      document.body.appendChild(input);
      input.click();
    });
  }
}
