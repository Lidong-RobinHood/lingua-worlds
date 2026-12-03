// FilePort inside the Capacitor shells (ARCHITECTURE §7, §9; ADR-0043). `<a download>` does nothing in the iOS
// and Android web views, so a backup is written to the app's cache folder and handed to the system share sheet
// (Files, Drive, AirDrop, mail …). Picking a file keeps the web `<input type=file>`, which both web views support.
// The plugin shapes are structural (the subset of @capacitor/filesystem and @capacitor/share that is used), so this
// adapter is tested with fakes and never imports Capacitor itself.
import type { BlobLike, FileLike, FilePort } from '@lw/core';

export interface FilesystemLike {
  writeFile(o: { path: string; data: string; directory: string; recursive?: boolean }): Promise<{ uri: string }>;
}
export interface ShareLike {
  share(o: { title?: string; dialogTitle?: string; files?: string[] }): Promise<unknown>;
}

/** @capacitor/filesystem `Directory.Cache`: the OS may clear it, which is fine for a file that was just shared. */
export const CACHE_DIRECTORY = 'CACHE';
const EXPORT_FOLDER = 'lingua-worlds-export';

export class NativeFilePort implements FilePort {
  constructor(
    private readonly fs: FilesystemLike,
    private readonly sharer: ShareLike,
    private readonly picker: Pick<FilePort, 'pickFile'>,
  ) {}

  async saveFile(name: string, data: BlobLike): Promise<'saved' | 'shared' | 'cancelled'> {
    const safe = name.replace(/[\\/:*?"<>|]/g, '_') || 'export';
    const { uri } = await this.fs.writeFile({
      path: `${EXPORT_FOLDER}/${safe}`,
      data: bytesToBase64(new Uint8Array(await data.arrayBuffer())),
      directory: CACHE_DIRECTORY,
      recursive: true,
    });
    try {
      await this.sharer.share({ title: safe, dialogTitle: safe, files: [uri] });
      return 'shared';
    } catch (e) {
      // Both plugins reject with "Share canceled" when the learner closes the sheet.
      if (/cancel/i.test(e instanceof Error ? e.message : String(e))) return 'cancelled';
      throw e;
    }
  }

  pickFile(accept: string[]): Promise<FileLike | null> {
    return this.picker.pickFile(accept);
  }
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Standard base64 (RFC 4648, with padding); pure so it runs the same in tests and in both web views. */
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + B64[(n >> 6) & 63]! + B64[n & 63]!;
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i]! << 16;
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + '==';
  } else if (rest === 2) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8);
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + B64[(n >> 6) & 63]! + '=';
  }
  return out;
}
