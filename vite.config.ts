import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base works cleanly on GitHub Pages (/hamdy.pr/), Vercel (/), and custom domains!
export default defineConfig({
  base: './',
  plugins: [react()],
})
