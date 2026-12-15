import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Single-file build so the prototype can be previewed as one HTML page.
// For production hosting (step 3) drop viteSingleFile and deploy dist/ normally.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
})
