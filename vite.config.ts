import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` makes the hosted app (dist/, served by server/ with sign-in, sync and live AI).
// `npm run build:preview` makes one self-contained HTML page for the Claude artifact preview (demo mode).
const noInstallLinks: Plugin = {
  name: 'preview-no-install-links',
  // The single-file preview has no other files to point at
  transformIndexHtml: (html) => html.replace(/\s*<link rel="(manifest|apple-touch-icon|icon)"[^>]*>/g, ''),
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'preview' ? [viteSingleFile(), noInstallLinks] : [])],
  build: { chunkSizeWarningLimit: 1200 },
  server: { proxy: { '/api': 'http://localhost:8787', '/auth': 'http://localhost:8787' } },
}))
