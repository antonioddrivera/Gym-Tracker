import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '192.168.60.102',
    // during development, send API calls to the server started with npm start
    proxy: { '/api': 'http://localhost:3000' }
  },
  preview: { host: '192.168.60.102' }
  //server: { host: 'localhost' }
})
