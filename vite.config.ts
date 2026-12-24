import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ base: './', build: { rollupOptions: { input: ['index.html', 'app.html'] } }, plugins: [react(), tailwindcss()] })
