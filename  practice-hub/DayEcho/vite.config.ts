import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // db.json is rewritten on every task change; don't let Vite full-reload the page for it.
    watch: { ignored: ['**/data/**'] },
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
