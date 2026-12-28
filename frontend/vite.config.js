import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  devtools:
    mode === 'test'
      ? false
      : {
          // Remove this `apply` property to enable devtools for build as well
          apply: 'serve',
        },
  plugins: [react()],
  test: {
    globals: true,
    isolate: false,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    clearMocks: true,
  },
}))
