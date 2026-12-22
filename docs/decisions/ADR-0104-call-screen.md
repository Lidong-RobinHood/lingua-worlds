# ADR-0104 — The call screen: talking to the story guide like on a video call

- Status: Accepted (owner, 22 Dec 2026: "yes build the big built-in chat for all languages"; approved look: the Call prototype
  `proto/tpl.html`; "only suggest a line if I can't keep going, also I don't want to make it too easy"; "should not be too real")
- Context: ADR-0093 (partner, help steps), ADR-0098 (free chat, `PartnerRunner`), ADR-0097 (hosted, not installed), ADR-0103 (lazy
  start-up), ADR-0062 (story guide), UI_SPEC §3.8c; golden rules 1, 3, 6, 9, 11, 14

## Decision
1. **The call replaces the chat layout.** `#/partner` (and the old `#/partner/chat`) opens the call screen for the current language
   (`?lang=` overrides). Before the call: the portrait, the guide's name, one gold button "Call <name>", one quiet row "Situations" and
   one quiet row "How <name> answers" (the engine line, the details, the optional on-device model download and the link to Settings › AI:
   nothing of the old chat page is lost). The prepared dialogues moved to `#/partner/situations` (the old list without its chat card);
   "How do I say…?" stays where it was. Free talk (`ChatEngine`, or `ChatModel` when the learner has a model) is the default of the call.
2. **One logic, two views.** `features/call/useChatTalk.ts` is the former chat's state machine (engine, model, help clock, voice, end);
   the call and its text version ("Type", with the message list, accent bar, meaning toggle, "New topic") are two views of it.
3. **Help is core's `HelpSteps`, unchanged** (≈ 10 / 22 / 36 s, misses, "I'm stuck"; nothing is suggested up front). Three things
   are new and only in the view: the wait starts when she has finished speaking (`helpClockRunning`: not while she speaks, a model thinks
   or the learner speaks), step 1 is she says it again **more slowly** (`CALL.slowRate`, clip rate or device-voice rate), and any key or
   word starts the wait again (`touchHelp`, as before).
4. **Subtitles** are off at first; a tap shows what she said, a second tap its meaning. With no sound (no clip, no device voice, or the
   platform refused to play) they come on by themselves with one calm line (`callSubtitles`). A danger line (`care.danger`) is always
   shown as text with its meaning in the app language, whatever the switch says.
5. **After the call** one short end: what the call was about (`ChatEngine.topicsSeen()`), up to three of her lines worth keeping
   (`callEnd`: lines just before a helped reply first, then the shortest; tap a word to keep it), one button "Call <name> again", the
   transcript one tap away. No score, no counts. **Nothing about mastery changes** (ADR-0093 §5, ADR-0098 §5): no ReviewEvent, no card,
   the talk lives in memory.
6. **Honest.** The first call says once, in one short line, that she is a character with prepared lines (`PagePort.readPref`, written
   with `savePref`). "Are you real?", sad news and danger are answered by `ChatEngine` as before.
7. **The face** is a generic pack asset `portrait` (`PackPortrait`: base picture, depth map, optional mouth and blink layers, face boxes,
   optional device-voice hints). Built by `tools/content-pipeline/py/portrait_kit.py` from the painted base picture, its crop json, a
   depth map (or one run of a monocular depth network) and the painted mouth/blink frames; WebP files with content-hash names in
   `packages/packs/<lang>/portrait/`, served at `portraits/<lang>/…` by `apps/web/build/packPortraits.ts`, **outside the start-up code
   and the precache** (`globIgnores`), fetched when a call opens and kept in `lingua-worlds-portraits` (CacheFirst, 16 entries).
   `Portrait.tsx` draws them (WebGL with the depth turn and breathing, a flat 2D canvas without WebGL or after a lost context); core's
   `FaceMotion` (pure, injected seconds) gives the numbers. Offline without the picture: the drawn `GuidePortrait` and the talk works.
   She stays the illustrated poster figure (painted with FLUX.2 klein 4B, DESIGN_PROVENANCE).
8. **Voice.** The existing route: a recorded clip, else the device voice (`pickVoice` takes the one the pack's `voiceHints` prefer).
   The mouth follows the real loudness: `ClipPlayer.envelope` decodes the clip in an `OfflineAudioContext` (no audio graph is attached to
   the one shared `<audio>` element, so iOS playback, the lock screen and the car player behave as before) and `position()` gives the
   time; for a device voice (no measurable level) a plausible rhythm is used. One `<audio>` element, started by the tap on "Call".
9. **Speaking** uses the existing speech route (`SpeakBox`, dictate mode): the recogniser the learner enabled, the on-device one
   if installed, else the learner's provider; with none (iPhone Home Screen app without a recogniser) "Speak" opens the text version
   with one calm line and a link to set speaking up, never a dead button. What was understood is shown for 2.5 s (`CALL.sendAfterMs`)
   with one tap to correct it, then sent: recognition errors must not look like learner errors (ADR-0034).
10. **Battery, pausing, release.** At most 30 frames a second; the drawing stops after 6 s without speech or touch and wakes on speech,
    touch or a nod; a still portrait under reduced motion; `PagePort` (provider `webPage`, `Services.page`) tells the call when the
    app goes to the background: voice, clock, drawing and the wait for help pause. Leaving releases the voice, the microphone (SpeakBox)
    and the WebGL context.
11. **Budgets.** All call code, its strings (`call.*` in the partner string chunk) and the pictures are lazy and outside the precache;
    nothing is added to the start-up chunk except the small `PagePort` plumbing (`webPage`).

## Consequences and open points
- Without recorded clips (none of the chat lines is rendered yet) every voice is a device voice: the mouth moves by rhythm, not level.
- The WebGL shader is the approved prototype's; the 2D fallback has a slight shift instead of the depth turn.
- Subtitle lines are plain text with the meaning on a second tap; tap-a-word and reading aids are in the text version and after the call.
- All three kits (es, fr, ja) have mouth and blink layers (checked frame by frame in the running app).
- Licence rows: the pictures (FLUX.2 klein 4B, Apache-2.0) and the depth network used for the depth maps (Depth Anything V2 Small,
  Apache-2.0, file identified by sha256) are in the ledger.
- Release flag: with `FREE_TALK` off (`VITE_FREE_TALK=off`, ADR-0105) `/partner` is the situations list as before and there is no call
  and no free chat; with it on the call is the front door. Practice's "Call <name>" leads to `/partner` in both.
- The text version shows a small round head, the talk so far, and her last line whole (with its meaning on a tap) right above the input;
  after a danger or despair line her calm line and its meaning come first, the learner's sentence is not repeated, and Speak is quiet.
- "Worth keeping" lists only statements of hers that answer the learner (no greeting, name, stock question, closing); nothing if none.
