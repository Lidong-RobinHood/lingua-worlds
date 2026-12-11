// ESLint flat config. Architecture rules: ARCHITECTURE §2 (A2 browser APIs, A4 determinism).
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const BROWSER_GLOBALS = [
  'window', 'self', 'navigator', 'document', 'fetch', 'XMLHttpRequest', 'indexedDB', 'localStorage',
  'sessionStorage', 'caches', 'crypto', 'AudioContext', 'speechSynthesis', 'MediaRecorder', 'Notification',
  'Audio', 'location', 'history',
].map((name) => ({ name, message: 'Browser APIs only in packages/providers (ARCHITECTURE A2).' }));

const DETERMINISM = [
  { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: 'Use the injected Clock (A4).' },
  { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'Use the injected Clock (A4).' },
  { selector: "MemberExpression[object.name='Math'][property.name='random']", message: 'Use the injected Rng (A4).' },
];

export default tseslint.config(
  { ignores: ['**/dist/**', '_site/**', '_vercel/**', 'packs-dist/**', '**/node_modules/**', 'spike/**', '.claude/**', 'docs/**', '**/coverage/**', '**/playwright-report/**', '**/test-results/**', 'tools/content-pipeline/py/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  { files: ['**/*.{js,mjs,cjs}'], languageOptions: { globals: globals.node } },
  {
    files: ['packages/core/src/**/*.ts', 'packages/curriculum-schema/src/**/*.ts', 'packages/language-data/src/**/*.ts', 'packages/packs/*/src/**/*.ts'],
    rules: { 'no-restricted-globals': ['error', ...BROWSER_GLOBALS], 'no-restricted-syntax': ['error', ...DETERMINISM] },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/app/bootstrap.ts'],
    rules: { 'no-restricted-globals': ['error', ...BROWSER_GLOBALS] },
  },
  { files: ['packages/providers/src/**/*.ts', 'apps/web/src/app/bootstrap.ts'], languageOptions: { globals: globals.browser } },
  // UI_SPEC §4.1 pre-paint script: a classic script outside the bundle (like bootstrap.ts, it may touch the DOM)
  { files: ['apps/web/public/boot-world.js'], languageOptions: { globals: globals.browser, sourceType: 'script' } },
  { files: ['**/test/**', '**/*.test.ts', '**/*.test.tsx', 'apps/web/e2e/**'], rules: { 'no-restricted-syntax': 'off' } },
);
