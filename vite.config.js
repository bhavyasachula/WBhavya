import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// `vite build --mode preview` makes one self-contained HTML file
export default defineConfig(({ mode }) => ({ plugins: [react(), tailwind(), mode === 'preview' && viteSingleFile()] }))
