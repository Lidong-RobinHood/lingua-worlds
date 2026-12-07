// LANGUAGE_PACK_SPEC §3.1 (ja, basic): closed-class words (particles, copula pieces) that always count as known for
// coverage (ALGORITHMS §7). Tap-lookup in ja texts matches the longest unit form over characters; deinflection
// (Yomitan-style chains) needs the build-time tokens and comes with them. Self-written list (own content, CC BY 4.0).

// ADR-0052 addendum: the everyday sentence-final and linking particles of beginner level are closed class too (よ, って,
// けど, たら …). Particles that are study targets at higher levels (ばかり, ほど, さえ, こそ …) stay out.
const CLOSED = new Set('は が を に へ で と の も や か ね よ な から まで より です だ ます ん って ば し じゃ けど けれど たり たら なら だけ しか など くらい ぐらい でも なあ さ わ'.split(' '));

export function alwaysKnown(surface: string): boolean {
  return CLOSED.has(surface);
}
