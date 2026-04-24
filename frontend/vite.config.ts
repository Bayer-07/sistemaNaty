import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 21997,
    proxy: {
      '/api': {
        target: 'http://localhost:13131',
        changeOrigin: true,
      },
    },
  },
})
