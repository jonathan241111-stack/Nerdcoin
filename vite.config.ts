import path from "path"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import https from 'https'

// Create HTTPS agent for stable connections
const httpsAgent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 30000,
  maxSockets: 50,
  maxFreeSockets: 10,
  timeout: 60000
})

const LANG = process.env.VITE_LANG || 'nl'

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_APP_LANG': JSON.stringify(LANG)
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: `dist/${LANG}`,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, `index-${LANG}.html`)
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api/bitvavo': {
        target: 'https://api.bitvavo.com/v2',
        changeOrigin: true,
        agent: httpsAgent,
        timeout: 8000,
        rewrite: (path) => path.replace(/^\/api\/bitvavo/, ''),
        secure: false,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Origin': 'http://localhost:5173'
        }
      },
      '/api/coingecko': {
        target: 'https://api.coingecko.com/api/v3',
        changeOrigin: true,
        agent: httpsAgent,
        timeout: 8000,
        rewrite: (path) => path.replace(/^\/api\/coingecko/, ''),
        secure: false,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Origin': 'http://localhost:5173'
        }
      },
      '/api/kraken': {
        target: 'https://api.kraken.com/0/public',
        changeOrigin: true,
        agent: httpsAgent,
        timeout: 8000,
        rewrite: (path) => path.replace(/^\/api\/kraken/, ''),
        secure: false,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Origin': 'http://localhost:5173'
        }
      }
    }
  }
})