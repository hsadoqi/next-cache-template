import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'
import { defineConfig, globalIgnores } from 'eslint/config'

const dbOnlyThroughDal = {
  group: ['@/server/db', '@/server/db/*', '**/server/db', '**/server/db/*'],
  message: 'Reach the database through src/server/dal.',
}
const noServerInUi = {
  group: ['@/server', '@/server/*', '**/server', '**/server/*'],
  message: 'UI and lib code cannot import server code.',
}

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ['src/**'],
    ignores: ['src/server/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [dbOnlyThroughDal] }],
    },
  },
  {
    // A later block replaces the rule, so this one repeats the database pattern
    files: ['src/components/**', 'src/lib/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [dbOnlyThroughDal, noServerInUi] },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'drizzle/**',
    'next-env.d.ts',
    'node_modules/**',
    '.history/**',
    '.remember/**',
    '.serena/**',
    '.vscode/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
  ]),
])
