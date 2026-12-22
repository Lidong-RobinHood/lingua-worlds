// ADR-0099: the story-guide model is served by our own site in parts of at most 50 MB (`manifest.json` made by
// tools/scripts/split-guide-model.mjs). This pure helper turns a manifest into the list of requests, the total size the
// learner is told before the tap, and the check that joined parts match the whole file. No browser API here: the worker
// does the fetching, hashing and joining.
export interface GuidePart {
  name: string;
  bytes: number;
  sha256: string;
}
export interface GuideFileEntry {
  path: string;
  bytes: number;
  sha256: string;
  parts: readonly GuidePart[];
}
export interface GuideManifest {
  id: string;
  version: number;
  totalBytes: number;
  partBytes: number;
  files: readonly GuideFileEntry[];
}

/** One request per part, in order; `url` is relative to the model's folder on our own site (same origin). */
export function guideRequests(m: GuideManifest, baseUrl: string): { url: string; file: string; index: number; bytes: number; sha256: string }[] {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return m.files.flatMap((f) => f.parts.map((p, index) => ({ url: base + p.name, file: f.path, index, bytes: p.bytes, sha256: p.sha256 })));
}

/** Sanity check of a manifest before anything is downloaded: sizes add up, parts are small enough, hashes look like SHA-256. */
export function validateGuideManifest(m: GuideManifest): string[] {
  const problems: string[] = [];
  const hex = /^[0-9a-f]{64}$/;
  let total = 0;
  for (const f of m.files) {
    const sum = f.parts.reduce((t, p) => t + p.bytes, 0);
    if (sum !== f.bytes) problems.push(`${f.path}: parts add up to ${sum}, file says ${f.bytes}`);
    if (!hex.test(f.sha256)) problems.push(`${f.path}: bad file hash`);
    for (const p of f.parts) {
      if (p.bytes > m.partBytes) problems.push(`${p.name}: ${p.bytes} bytes is over the part limit ${m.partBytes}`);
      if (!hex.test(p.sha256)) problems.push(`${p.name}: bad part hash`);
    }
    total += f.bytes;
  }
  if (total !== m.totalBytes) problems.push(`files add up to ${total}, manifest says ${m.totalBytes}`);
  return problems;
}
