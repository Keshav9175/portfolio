import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss(),],
  // Pre-bundle every Firebase entry together when the dev server starts. Found
  // one at a time, they can end up with two copies of firebase/app, and the
  // page fails with "Service firestore/lite is not available".
  optimizeDeps: {
    include: [
      'firebase/app',
      'firebase/firestore/lite',
      'firebase/firestore',
      'firebase/auth',
      'firebase/storage',
      'firebase/analytics',
    ],
  },
})
