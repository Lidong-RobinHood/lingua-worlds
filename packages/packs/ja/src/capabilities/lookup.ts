// LANGUAGE_PACK_SPEC §3.1 (ja, basic): closed-class words (particles, copula pieces) that always count as known for
// coverage (ALGORITHMS §7). Tap-lookup in ja texts matches the longest unit form over characters; deinflection
// (Yomitan-style chains) needs the build-time tokens and comes with them. Self-written list (own content, CC BY 4.0).

const CLOSED = new Set('は が を に へ で と の も や か ね よ な から まで より です だ ます'.split(' '));

export function alwaysKnown(surface: string): boolean {
  return CLOSED.has(surface);
}
