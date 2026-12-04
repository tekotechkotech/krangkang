import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [dts({ rollupTypes: false })],
  build: {
    emptyOutDir: true,
    lib: {
      entry: {
        krangkang: resolve(__dirname, 'src/index.ts'),
        exporter: resolve(__dirname, 'src/exporter/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) =>
        format === 'es' ? `${entryName}.es.js` : `${entryName}.cjs`,
    },
  },
});
