// Canonical JSON (sorted object keys, no whitespace) for backup checksums (DATA_MODEL §6.1).
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? 'null' : canonicalJson(v))).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const parts = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`);
  return `{${parts.join(',')}}`;
}

/** SHA-256 hex digest. Injected (WebCrypto lives in providers, golden rule 3). */
export type Sha256Hex = (text: string) => Promise<string>;
