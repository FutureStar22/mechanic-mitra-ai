import path from 'path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, fileURLToPath(new URL('../backend', import.meta.url)), '');
    if (!env.PROXY_HEADER) throw new Error('Set PROXY_HEADER in backend/.env.local');
    return {
      define: {
        // This is just generic value for the GEMINI API key.
        // This is not used at all, and can be ignored!
        'process.env.API_KEY' : JSON.stringify('api-key-this-is-not-used-can-be-ignored!'),
      },
      server: {
        host: '127.0.0.1',
        port: 5173,
        strictPort: true,
        proxy: {
          //Target your Node.js backend
          '/api-proxy': {target: 'http://127.0.0.1:5000', headers: {'X-App-Proxy': env.PROXY_HEADER}},
          '/ws-proxy': {target: 'ws://127.0.0.1:5000', ws: true},
        },
      },
      plugins: react(),
      resolve: {
        alias: {
          '@': path.dirname(fileURLToPath(import.meta.url)),
        }
      }
    };
});
