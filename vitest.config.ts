import { defineConfig } from 'vitest/config';

// Projects: unit (default `pnpm test`, includes the ES fixture pack), golden, prop (fast-check).
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['packages/**/test/**/*.test.ts', 'apps/web/src/**/*.test.{ts,tsx}', 'tools/**/test/**/*.test.ts'],
          exclude: ['**/node_modules/**', '**/*.golden.test.ts', '**/*.prop.test.ts'],
          environment: 'node',
          testTimeout: 60_000, // whole-pack tests take 5-15 s alone; CI and shared machines are slower
        },
      },
      { test: { name: 'golden', include: ['packages/**/*.golden.test.ts'], environment: 'node' } },
      { test: { name: 'prop', include: ['packages/**/*.prop.test.ts'], environment: 'node' } },
    ],
    coverage: { provider: 'v8', include: ['packages/*/src/**', 'packages/packs/*/src/**'] },
  },
});
