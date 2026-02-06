import nextPlugin from '@next/eslint-plugin-next'
import reactHooks from 'eslint-plugin-react-hooks'

const nextCoreWebVitals = nextPlugin.configs['core-web-vitals']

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
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ...nextCoreWebVitals.languageOptions,
      parserOptions: {
        ...(nextCoreWebVitals.languageOptions?.parserOptions || {}),
        ecmaVersion: 2022,
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      ...nextCoreWebVitals.plugins,
      'react-hooks': reactHooks,
    },
    rules: {
      ...nextCoreWebVitals.rules,
      'react/no-unescaped-entities': 'off',
    },
  },
]
