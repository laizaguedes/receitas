import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Publicado no GitHub Pages em https://laizaguedes.github.io/receitas/
  base: '/receitas/',
})
