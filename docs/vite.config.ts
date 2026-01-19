import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  base: '/react-flaggy/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'react-flaggy': path.resolve(__dirname, '../src/index.ts'),
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
})
