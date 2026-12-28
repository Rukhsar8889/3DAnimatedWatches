import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    // Raises the warning threshold from 500kB to 1000kB (1MB)
    chunkSizeWarningLimit: 1000,
  },
})
