import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // extra hostnames the dev server answers to (e.g. behind a reverse proxy), comma-separated,
  // set in .env.local so they stay out of the repo; not prefixed VITE_, so never sent to the browser
  const env = loadEnv(mode, process.cwd(), '')
  const allowedHosts = (env.DEV_ALLOWED_HOSTS ?? '').split(',').map(h => h.trim()).filter(Boolean)

  return {
    plugins: [react(), tailwindcss()],
    server: {
      // listen on all interfaces so the dev server can be opened from a phone on the same network
      host: true,
      allowedHosts,
      // during development, send API calls to the server started with npm start
      proxy: { '/api': 'http://localhost:3000' }
    },
    preview: { host: true }
  }
})
