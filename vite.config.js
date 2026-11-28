import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Lists the images in public/images/gallery for the home page photo board.
// Restart the dev server after adding photos.
const galleryDir = new URL('./public/images/gallery/', import.meta.url)
const galleryPhotos = existsSync(galleryDir)
  ? readdirSync(galleryDir).filter((file) => /\.(avif|gif|jpe?g|png|webp)$/i.test(file)).sort()
  : []

// https://vite.dev/config/
export default defineConfig({
  define: { __GALLERY_PHOTOS__: JSON.stringify(galleryPhotos) },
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
