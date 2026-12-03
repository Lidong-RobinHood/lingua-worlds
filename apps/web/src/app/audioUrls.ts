// Build-time URLs of every pre-rendered pack clip (not precached by the service worker; cached on first play).
import { groupClipUrls } from '@lw/providers';

const glob = import.meta.glob<string>('../../../../packages/packs/*/audio/*.m4a', { query: '?url', import: 'default', eager: true });
export const CLIP_URLS = groupClipUrls(glob);
