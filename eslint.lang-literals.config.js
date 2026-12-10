// `pnpm lint:lang-literals` (ARCHITECTURE A1, CLAUDE.md golden rule 1): no language-code literals in
// core, providers, and apps/web features/ui/components/state. Tests and fixtures are excluded.
import tseslint from 'typescript-eslint';

const CODES = '(ja|fr|es|zh|de|en|pt|ja-JP|fr-FR|es-ES|es-419|es-MX|es-US|pt-BR|pt-PT|zh-Hans|zh-Hant|de-DE|en-US|en-GB)';
const MSG = 'Language literal outside packs/language-data (golden rule 1). Read it from the pack manifest.';

export default tseslint.config(
  { ignores: ['**/test/**', '**/*.test.ts', '**/*.test.tsx', '**/fixtures/**'] },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=/^${CODES}$/]`, message: MSG },
        { selector: `TemplateElement[value.raw=/^${CODES}$/]`, message: MSG },
        { selector: `TSLiteralType > Literal[value=/^${CODES}$/]`, message: MSG },
      ],
    },
  },
);
