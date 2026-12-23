declare const __APP_VERSION__: string;
/** ADR-0097: language → version of its hosted sentence pieces (set by the build; absent in tests: sentences are then bundled). */
declare const __HOSTED_CONTENT__: Record<string, string> | undefined;
