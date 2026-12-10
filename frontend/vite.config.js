import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Para GitHub Pages: VITE_BASE=/BikeStore/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    port: parseInt(process.env.VITE_PORT || '5173'),
    host: process.env.VITE_HOST || '0.0.0.0',
    strictPort: true,
    // Configuración especial para Docker Desktop en Windows
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      clientPort: 5173,
      overlay: false,
    },
    // Polling es necesario en Docker Desktop para Windows
    watch: {
      usePolling: true,
    },
  },
})
