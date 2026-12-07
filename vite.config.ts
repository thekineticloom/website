import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// During `npm run dev:full`, Cloudflare Pages Functions (the /api + /cdn backend)
// run on :8788 via wrangler and Vite proxies to them, so the admin works locally.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // expose on your LAN so you can test on a phone: http://<your-ip>:5173
    proxy: {
      '/api': 'http://localhost:8788',
      '/cdn': 'http://localhost:8788',
    },
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        // Files live in a versioned folder so a fresh deploy never collides with old cached files
        entryFileNames: 'assets/v2/[name]-[hash].js',
        chunkFileNames: 'assets/v2/[name]-[hash].js',
        assetFileNames: 'assets/v2/[name]-[hash][extname]',
        manualChunks(id) {
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion'
          if (id.includes('node_modules/react')) return 'react'
        },
      },
    },
  },
})
