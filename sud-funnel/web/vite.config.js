import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Hosts allowed to reach the dev server besides localhost. The sandbox supplies the
// public host domain (e.g. "abc123.preview.example"); the preview proxy forwards
// "3000-<sandbox id>.<domain>", so the wildcard form is required.
const extraHosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)
  .map((h) => (h.startsWith('.') ? h : `.${h}`))

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: extraHosts,
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
