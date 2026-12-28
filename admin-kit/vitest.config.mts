import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

/** Unit tests for the pure modules (parsing, money, dates, formatting). Browser tests live elsewhere. */
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
  },
})
