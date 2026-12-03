// Vite asset imports used by the world (bundled by the app; read as text in tests).
declare module '*.svg?raw' {
  const svg: string;
  export default svg;
}
declare module '*.css';
