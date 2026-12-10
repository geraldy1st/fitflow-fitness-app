import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // FitFlow is deployed at the domain root on Netlify and GitHub Pages.
  base: '/',
  plugins: [react()]
});
