import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/roommates': 'http://localhost:3002',
      '/chores': 'http://localhost:3002',
      '/assign': 'http://localhost:3002',
      '/assignments': 'http://localhost:3002',
      '/reset': 'http://localhost:3002',
    },
  },
})