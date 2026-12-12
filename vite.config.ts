import { fileURLToPath, URL } from 'node:url'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    // Must run before the React plugin so generated routes exist when JSX is compiled.
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Lets `npm run dev` alone reach the Promethium backend (../Promethium/sbin/dev RUN).
    // sbin/build_dev adds an nginx proxy in front that does the same routing the K8s ingress does.
    proxy: {
      '/api/': {
        target: 'http://localhost:7230',
        changeOrigin: true,
      },
    },
  },
})
