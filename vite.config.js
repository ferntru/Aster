import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
const servidor = process.env.ASTER_SERVIDOR || 'http://localhost:3001'

export default defineConfig({
  plugins: [react()],
  server: {
    // La página pide los datos, las fotos y la IA al servidor de Aster (server/index.js)
    proxy: {
      '/api': servidor,
      '/fotos': servidor,
    },
  },
})
