// vitest.config.ts
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    // Only unit tests by default. Auth-gate tests need the dev server running.
    // Run them separately: npx vitest run tests/integration/auth-gates.test.ts
    include: ['tests/unit/**/*.test.ts'],
    server: {
      deps: {
        // Mock server-only so Vitest can import server modules directly
        inline: ['server-only'],
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
      'server-only': path.resolve(__dirname, 'tests/__mocks__/server-only.ts'),
    },
  },
})
