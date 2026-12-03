// UUIDv7 from the injected Clock + Rng (DATA_MODEL §0): time-ordered, deterministic in tests.
import type { Clock, Rng } from '../ports/platform';

const hex = (n: number, width: number): string => n.toString(16).padStart(width, '0');

export function uuidv7(clock: Clock, rng: Rng): string {
  const ms = clock.now().getTime();
  const rand = (bits: number): number => Math.floor(rng.next() * 2 ** bits);
  const timeHi = Math.floor(ms / 2 ** 16); // 32 bits
  const timeLo = ms % 2 ** 16; // 16 bits
  const verRandA = 0x7000 | rand(12);
  const varRandB = 0x8000 | rand(14);
  return `${hex(timeHi, 8)}-${hex(timeLo, 4)}-${hex(verRandA, 4)}-${hex(varRandB, 4)}-${hex(rand(24), 6)}${hex(rand(24), 6)}`;
}
