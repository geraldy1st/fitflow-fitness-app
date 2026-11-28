import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/fitflow-fitness-app/',
  plugins: [react()]
});
