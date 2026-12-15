import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // listen on all interfaces so the dev server can be opened from a phone on the same network
    host: true,
    // during development, send API calls to the server started with npm start
    proxy: { '/api': 'http://localhost:3000' }
  },
  preview: { host: true }
})
