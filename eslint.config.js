import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import pluginQuery from '@tanstack/eslint-plugin-query';
import { builtinRules } from 'eslint/use-at-your-own-risk';

/** @type {import('eslint').Linter.Config[]} */
export default [
  { files: ['**/*.{js,mjs,cjs,ts,tsx}'] },
  { ignores: ['**/ios/', '**/android/', '**/.expo/', '**/coverage/'] },
  { languageOptions: { globals: globals.node } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Babel, Metro and Tailwind load these configs as CommonJS
    files: ['apps/mobile/*.config.js'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['apps/mobile/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat.recommended,
  },
  ...pluginQuery.configs['flat/recommended'].map((config) => ({
    ...config,
    files: ['apps/mobile/**/*.{ts,tsx}'],
  })),
  {
    files: ['apps/mobile/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "Property[key.name='queryKey'] > ArrayExpression",
          message: 'Use a key from fetcher/queryKeys.ts.',
        },
      ],
    },
  },
  {
    // UI code reaches the API only through the query and mutation hooks
    files: ['apps/mobile/{app,components,features,utils,util-screens,hooks}/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': ['error', 'fetch'],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/fetcher/fetcher', '**/fetcher/fetches'],
              message: 'Use a hook from fetcher/queries or fetcher/mutations.',
            },
          ],
        },
      ],
    },
  },
  {
    // A second copy of no-restricted-syntax, so styling can warn while the queryKey rule errors
    files: ['apps/mobile/**/*.{js,ts,tsx}'],
    ignores: [
      'apps/mobile/tailwind.config.js',
      'apps/mobile/globalStyles.ts',
      'apps/mobile/**/{theme,tokens}/**',
      'apps/mobile/**/{theme,tokens}.{js,ts}',
    ],
    plugins: {
      local: { rules: { 'no-restricted-style': builtinRules.get('no-restricted-syntax') } },
    },
    rules: {
      // TODO: error once the screens are on tokens
      'local/no-restricted-style': [
        'warn',
        {
          selector: 'Literal[value=/^#([0-9a-f]{3,8})$/i]',
          message: 'Use a color token from tailwind.config.js instead of a hex color.',
        },
        {
          selector: "Property[key.name='fontFamily'], Property[key.value='fontFamily']",
          message:
            'Use a font-light, font-sans, font-semibold or font-bold class instead of fontFamily.',
        },
      ],
    },
  },
  {
    // TODO: back to errors once Phase 5 rebuilds the post screens
    files: ['apps/mobile/app/(tabs)/post/**'],
    rules: {
      'no-restricted-syntax': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/use-memo': 'warn',
    },
  },
];
