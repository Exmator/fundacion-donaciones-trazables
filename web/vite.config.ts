import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  envDir: '..', // usa el .env de la raíz
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
