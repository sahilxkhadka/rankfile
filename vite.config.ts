import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative paths, so the build works at any address: a domain, a GitHub Pages folder or a file host.
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 700 } });
