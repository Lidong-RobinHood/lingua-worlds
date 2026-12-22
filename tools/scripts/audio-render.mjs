// `pnpm audio:render <pack>` (CONTENT_PIPELINE §7, M1 minimal): job list → render (Python, uv) → re-assemble so
// contexts and floor lines carry `audio: {clipHash, durMs}`. Needs: ffmpeg, uv; ja: a VOICEVOX engine on
// VOICEVOX_URL (docker run -p 50021:50021 voicevox/voicevox_engine:cpu-latest); fr: KOKORO_DIR with the model files.
import { execFileSync } from 'node:child_process';

const pack = process.argv[2];
if (!pack) throw new Error('usage: pnpm audio:render <pack>');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { stdio: 'inherit', cwd });
const cp = new URL('../content-pipeline/', import.meta.url).pathname;
// assemble first: the job list is read from the pack content, so edited lines must be there before rendering
run('node', ['src/seed/assemble.ts', pack], cp);
run('node', ['src/pd/assemble.ts', pack], cp);
run('node', ['src/corner/assemble.ts', pack], cp);
run('node', ['src/dialogue/assemble.ts', pack], cp);
run('node', ['src/chat/assemble.ts', pack], cp);
run('node', ['src/audio/jobs.ts', pack], cp);
run('uv', ['run', 'py/render_audio.py', pack], cp);
run('node', ['src/seed/assemble.ts', pack], cp);
run('node', ['src/pd/assemble.ts', pack], cp);
run('node', ['src/corner/assemble.ts', pack], cp);
run('node', ['src/dialogue/assemble.ts', pack], cp);
run('node', ['src/chat/assemble.ts', pack], cp);
