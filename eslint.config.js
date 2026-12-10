import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import pluginQuery from '@tanstack/eslint-plugin-query';

/** @type {import('eslint').Linter.Config[]} */
export default [
  { files: ['**/*.{js,mjs,cjs,ts,tsx}'] },
  { ignores: ['**/ios/', '**/android/', '**/.expo/', '**/coverage/'] },
  { languageOptions: { globals: globals.node } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['frontend/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat.recommended,
  },
  ...pluginQuery.configs['flat/recommended'].map((config) => ({
    ...config,
    files: ['frontend/**/*.{ts,tsx}'],
  })),
  {
    files: ['frontend/**/*.{ts,tsx}'],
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
    files: ['frontend/{app,components,utils,util-screens,hooks}/**/*.{ts,tsx}'],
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
    // TODO: back to errors once rewritten (profile + signup in Phase 2 step 5-6, post in Phase 5)
    files: [
      'frontend/app/(tabs)/profile/UpperProfileInfo.tsx',
      'frontend/utils/profile-utils/EditProfileModal.tsx',
      'frontend/fetcher/queries/useGetSignedPfpUploadUrlQuery.ts',
      'frontend/app/signup/index.tsx',
      'frontend/app/(tabs)/post/**',
    ],
    rules: {
      'no-restricted-syntax': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/use-memo': 'warn',
    },
  },
];
