import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// viteSingleFile() makes `npm run build` emit ONE dist/index.html that works offline
// (double-click to open). Remove it from `plugins` for a normal multi-file build.
export default defineConfig({ base: './', plugins: [react(), viteSingleFile()] });
