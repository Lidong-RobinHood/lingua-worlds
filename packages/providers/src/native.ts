// Native adapters for the Capacitor shells (ROADMAP M8; ARCHITECTURE §9; ADR-0043). The composition root imports
// this entry lazily and only when `nativePlatform()` reports a shell, so the web/PWA bundle never loads Capacitor.
// The native plugin code comes from apps/mobile's dependencies (@capacitor/filesystem, @capacitor/share); here the
// plugins are bound by name through the Capacitor bridge.
import { registerPlugin } from '@capacitor/core';
import type { FilePort } from '@lw/core';
import { NativeFilePort } from './platform/native/NativeFilePort';
import type { FilesystemLike, ShareLike } from './platform/native/NativeFilePort';

export * from './platform/native/NativeFilePort';
export * from './platform/native/KeychainKeyVault';

export interface NativeAdapters {
  files: FilePort;
}

/** Adapters that replace their web counterparts inside a shell; everything else keeps the web adapter. */
export function nativeAdapters(web: { files: Pick<FilePort, 'pickFile'> }): NativeAdapters {
  return {
    files: new NativeFilePort(registerPlugin<FilesystemLike>('Filesystem'), registerPlugin<ShareLike>('Share'), web.files),
  };
}
