import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { metadados } from './metadados.js'

export default defineConfig({
  // caminhos relativos: o build funciona em qualquer hospedagem, inclusive em subpasta
  base: './',
  // link de compartilhamento e ficha do Google, a partir de src/dados/grano.js
  plugins: [react(), { name: 'grano-metadados', transformIndexHtml: () => metadados() }],
  // o OneDrive transforma node_modules em atalhos de nuvem; sem isto o build perde os imports
  resolve: { preserveSymlinks: true },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
})
