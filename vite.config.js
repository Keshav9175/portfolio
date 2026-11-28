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
})
