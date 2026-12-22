// ADR-0098: the shared shape of a pack's chat reading test (learner line -> expected kind of reaction), used by the pack tests.
import type { ChatKind } from './chatTypes';
export type ChatProbe = readonly [line: string, expected: ChatKind | readonly ChatKind[]];
