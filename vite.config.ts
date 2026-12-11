import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/stress-lab/',
  plugins: [react()],
  build: { target: 'safari15' },
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'], globals: true, exclude: ['**/node_modules/**', '**/dist/**','e2e/**'] },
})
