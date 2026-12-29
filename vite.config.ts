import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const basePath = (process.env.VITE_BASE_PATH || '/').trim() || '/';

export default defineConfig({
  base: basePath,
  plugins: [react()],
});
