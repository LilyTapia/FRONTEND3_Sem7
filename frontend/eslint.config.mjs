import nextPlugin from '@next/eslint-plugin-next'
import reactHooks from 'eslint-plugin-react-hooks'
import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'

const nextCoreWebVitals = nextPlugin.configs['core-web-vitals']

const sharedRules = {
  ...nextCoreWebVitals.rules,
  'react/no-unescaped-entities': 'off',
}

const sharedPlugins = {
  ...nextCoreWebVitals.plugins,
  'react-hooks': reactHooks,
}

export default [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'dist/**',
      'src/**',
      'index.html',
      'vite.config.js',
      'eslint.config.js',
    ],
  },
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    languageOptions: {
      ...nextCoreWebVitals.languageOptions,
      parserOptions: {
        ...(nextCoreWebVitals.languageOptions?.parserOptions || {}),
        ecmaVersion: 2022,
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: sharedPlugins,
    rules: sharedRules,
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ...nextCoreWebVitals.languageOptions,
      parser: tsParser,
      parserOptions: {
        ...(nextCoreWebVitals.languageOptions?.parserOptions || {}),
        ecmaVersion: 2022,
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
        projectService: true,
      },
    },
    plugins: {
      ...sharedPlugins,
      '@typescript-eslint': tsPlugin,
    },
    rules: sharedRules,
  },
]
