import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  ssgOptions: {
    script: 'async',
    formatting: 'minify',
    includedRoutes(paths) {
      const dynamicWorkRoutes = [
        '/works/muscletech',
        '/works/mahnoor-azher',
        '/works/rm-healthcare',
        '/works/abdullah-bin-shahbaz',
        '/works/khadija-fabrics',
        '/works/mep-experts',
      ]
      return [
        ...paths.filter((p) => !p.includes(':')),
        ...dynamicWorkRoutes,
      ]
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/gsap')) return 'gsap'
          if (id.includes('node_modules/lenis')) return 'lenis'
          if (id.includes('node_modules/vue-router')) return 'router'
        },
      },
    },
  },
})
