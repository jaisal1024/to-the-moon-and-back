// eslint.config.js
// ESLint flat config for this project.
// Fully replaces the legacy `.eslintrc.json`.

const { fixupConfigRules, fixupPluginRules } = require('@eslint/compat');
const nextConfig = require('eslint-config-next');
const simpleImportSort = require('eslint-plugin-simple-import-sort');
const storybook = require('eslint-plugin-storybook');
const unusedImports = require('eslint-plugin-unused-imports');
const tseslint = require('typescript-eslint');

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  // Base Next.js + TypeScript config (includes @next/next, @typescript-eslint, import, etc.)
  ...fixupConfigRules(nextConfig),

  // Project-wide JS/TS rules layered on top of Next's config.
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    languageOptions: {
      parser: tseslint.parser,
    },
    plugins: {
      '@typescript-eslint': fixupPluginRules(tseslint.plugin),
      'simple-import-sort': fixupPluginRules(simpleImportSort),
      'unused-imports': fixupPluginRules(unusedImports),
    },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'import/first': 'error',
      'import/newline-after-import': 'error',
      'import/no-duplicates': 'error',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
        },
      ],
    },
  },

  // TypeScript-specific override for unused vars.
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },

  // Storybook: story-file rules, and lint the .storybook config directory (dot-directories are skipped by default).
  ...storybook.configs['flat/recommended'],

  // Project-specific ignores.
  {
    ignores: [
      '!.storybook',
      'storybook-static/**',
      '.claude/**',
      '.cursor/**',
      'dist/**',
      'src/gql/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
];
