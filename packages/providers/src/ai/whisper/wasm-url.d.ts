// Vite serves this import as the file's URL (the WebAssembly runtime is fetched on the learner's tap, ADR-0055).
declare module 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url' {
  const url: string;
  export default url;
}
declare module 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url' {
  const url: string;
  export default url;
}
declare module 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url' {
  const url: string;
  export default url;
}
