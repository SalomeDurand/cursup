import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Icons from 'unplugin-icons/vite'
import fs from 'fs'

let httpsConfig: { key: Buffer; cert: Buffer } | undefined;
if (fs.existsSync('/certs/localhost.key') && fs.existsSync('/certs/localhost.crt')) {
  httpsConfig = {
    key: fs.readFileSync('/certs/localhost.key'),
    cert: fs.readFileSync('/certs/localhost.crt'),
  }
} else {
  console.warn('Certificats HTTPS non trouvés, démarrage en HTTP')
}


export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      vue(),
      vueDevTools(),
      Icons({
        compiler: 'vue3',
        autoInstall: true,
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './vitest.setup.js',
      include: ['src/**/*.test.{js,ts}'],
      resolve: {
        alias: {
          '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
      },
      coverage: {
        provider: 'v8',
        reporter: ['lcov'],
        reportsDirectory: './coverage',
        include: ['src/**/*.{js,ts,vue}'],
      },
    },
    server: {
      host: '0.0.0.0',
      port: 8080,
      https: httpsConfig,
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'https://localhost:8000',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, '/api'),
        },
      },
    },
  }
})
