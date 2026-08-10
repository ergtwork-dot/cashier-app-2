import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // Production build is served from a GitHub Pages project subpath
  // (https://poink1006.github.io/cashier-app-2/); dev stays at the root.
  base: command === 'build' ? '/cashier-app-2/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    open: true,
  },
}))
