// Core has no DOM types (ARCHITECTURE A2). These structural types match the browser's Blob, File and
// AbortSignal, so providers can pass the real objects through.
export interface BlobLike {
  readonly size: number;
  readonly type: string;
  arrayBuffer(): Promise<ArrayBuffer>;
  text(): Promise<string>;
}
export interface FileLike extends BlobLike {
  readonly name: string;
}
export interface AbortSignalLike {
  readonly aborted: boolean;
}
