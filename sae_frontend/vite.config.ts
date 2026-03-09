import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Icons from 'unplugin-icons/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    Icons({
      compiler: 'vue3',
      autoInstall:true
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  // @ts-expect-error: Vitest section not part of Vite's types
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    include: ['src/**/*.test.{js,ts}']
  },
  server: {
    proxy: {
      '/api-nexus': {
        target: 'https://api.nexusportal.tech/external',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-nexus/, '')
      },
      '/api': {
        target: 'http://backend:8000', // backend correspond au docker
        changeOrigin: true,
      }
    }
  }
})
