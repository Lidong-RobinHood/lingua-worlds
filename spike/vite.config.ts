import { defineConfig } from 'vite';

// Relative base by default; CI sets VITE_BASE=/lingua-worlds/spike/ (ADR-0035).
export default defineConfig({
  base: process.env.VITE_BASE ?? './',
  build: { target: 'es2020', assetsInlineLimit: 0 },
});
