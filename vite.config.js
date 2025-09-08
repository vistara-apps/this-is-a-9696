import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: {
      buffer: 'buffer',
      process: 'process/browser',
      util: 'util',
      events: 'events',
    },
  },
  optimizeDeps: {
    include: ['buffer', 'process', 'events'],
    exclude: ['@rainbow-me/rainbowkit', 'wagmi', 'viem'],
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          crypto: ['@rainbow-me/rainbowkit', 'wagmi', 'viem'],
        },
      },
    },
  },
})
