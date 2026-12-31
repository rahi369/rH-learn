import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Config for the build-time prerender bundle only:
 *   vite build --config vite.ssr.config.ts --ssr src/entry-server.tsx --outDir dist-ssr
 * No PWA/Tailwind plugins, and Auth/Firestore are aliased to light stubs so
 * Firebase + curriculum data packs stay out of the SSR bundle.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /.*\/context\/AuthContext$/,
        replacement: path.resolve(__dirname, 'src/prerender-stubs/auth-context.tsx'),
      },
      {
        find: /.*\/services\/firestoreService$/,
        replacement: path.resolve(__dirname, 'src/prerender-stubs/firestore-service.ts'),
      },
      { find: '@', replacement: path.resolve(__dirname, '.') },
    ],
  },
});
