import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Adjust target backend URL if needed:
const BACKEND = process.env.VITE_API_BASE || 'http://localhost:5000'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true }
    }
  }
})
