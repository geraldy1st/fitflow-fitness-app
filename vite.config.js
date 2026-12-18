import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Netlify serves at the domain root; the project Pages site uses a subpath.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()]
});
