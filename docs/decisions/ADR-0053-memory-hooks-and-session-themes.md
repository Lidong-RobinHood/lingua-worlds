# ADR-0053: Memory hooks, theme of the day and media corner — pack capabilities `hooks` and `themes`

- Status: Proposed (implemented on the working branch; waiting for the owner's review, 4 Dec 2026)
- Concerns: LANGUAGE_PACK_SPEC §3.17 (memory aids), new §3.17c and §7 rows; ALGORITHMS §0, §8, §9 (new §9.7), §14; CONTENT_PIPELINE S7; UI_SPEC §3.3, §3.17a; PRIVACY_AND_LICENSES §5.3; owner request of 4 Dec 2026 ("get also creative with each lesson … reference from pop culture, movies, all the media, all the materials that will help to memorize or to learn").
- Number: first drafted as ADR-0052; renumbered because the word-details work took 0052.

## Decision
1. **Two optional, lazily loaded pack capabilities** (`packages/core/src/ports/pack.ts`): `hooks?: { load(): Promise<PackHook[]> }` and `themes?: { load(): Promise<PackThemes> }`. Core holds only pure helpers (`packages/core/src/memory/MemoryHooks.ts`) with no language knowledge; all wording is pack content. The spec's `memoryAids.mnemonicPool` (§3.17) stays as it is; packs without a pool feed the §14 rescue sheet from their mnemonic and scene hooks (`poolFromHooks`).
2. **Hooks**: 1–2 per seed unit, kinds mnemonic / media / culture / contrast / scene, in en, de and zh. Shipped: ja 54 hooks on 40 units, fr 65 on 42, es 82 on 68.
3. **Where they show (honest mastery, ALGORITHMS §8):** the new-item card, the feedback panel after a miss or an "almost", the Library unit page. Never while an answer is open (recall, pretest, notice, clean run) — so a pack hook is never a hint and needs no hint accounting. The learner's own saved hook keeps its existing place and rules (§14).
4. **Theme of the day (new ALGORITHMS §9.7):** one theme per local day ties the opener scene, the culture touch and the output together; the builder applies it only where the floor rules allow, and the property suites run with and without a theme. The output stays the verified copy-typed line; only its prompt text is playful. A theme may point back to one of the pack's own retellings or story chapters (wording only; no navigation yet).
5. **Media corner:** a named work with a level label and a two-line note under the culture touch. No links and no outbound call.
6. **Copyright boundary, enforced in the pipeline:** works, people and media are named and described in our own words. `pnpm content:hooks <pack>` blocks any quoted span longer than a short title (6 words / 14 CJK characters) unless a public-domain basis is recorded, and any link. No dialogue, lyrics, scenes, images, logos, character art or audio. Facts from general knowledge are stored as `factCheck: 'not-rechecked'` and labelled in the UI ("Fact not re-checked"); everything is "AI-drafted, unreviewed". Own content under PRIVACY_AND_LICENSES §5.3 (no ledger row); `content/hooks/PROVENANCE.md` per pack lists every work named.
7. **Parameter:** `MEMORY_HOOKS_SHOWN = 2` in `defaults.ts`; `ENGINE_PARAMS_VERSION` 4 → 5.
8. **No schema change, no DB change.** Hooks are keyed by the seed unit ids; nothing is stored about which hook was seen.

## Deliberately left out
- Quotations of any kind, including public-domain ones (the `pd` field exists but is unused): the triple test and a source edition could not be verified from the build network. Example: a famous Montaigne sentence on friendship was dropped from a French hook.
- Song lyrics, film or anime dialogue, catchphrases longer than a short title, character names used as characters, images and audio of third-party works.
- Links to streaming or shop pages; brand imitation in art (no art was added).
- Commute episodes: the theme is not applied there (car stays passive, golden rule 8).

## Open for the owner
- Is the tone right (playful, short), and are the media anchors the ones you know? Hooks you find unhelpful can simply be deleted from `generated/<pack>/hooks.json`.
- Facts are from general knowledge and not re-checked (years of films and songs, customs, etymologies). Accept the label until a native-speaker / reference check?
- Should hooks also be offered **before** an answer as a hint (counted as a hint, so the answer is weaker)? Not built.
- Should a theme's callback open the retelling or story chapter directly?
- Japanese: most opener scenes are longer than 5 s, so the theme scene leads only in the first session of the day there (the floor rule wins). Shorter theme scenes would need new audio.
