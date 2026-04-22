
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react-swc';
  import path from 'path';

function stripVersionSuffixPlugin() {
  return {
    name: 'strip-version-suffix',
    async resolveId(source: string, importer: string | undefined) {
      // Some generated files import dependencies like "pkg@1.2.3".
      // Rewrite those specifiers back to "pkg" so Vite can resolve from node_modules.
      const match = source.match(/^(.+)@\d+(?:\.\d+){1,3}(?:[-+].+)?$/);
      if (!match) return null;

      const rewritten = match[1];
      return this.resolve(rewritten, importer, { skipSelf: true });
    },
  };
}

  export default defineConfig({
  plugins: [stripVersionSuffixPlugin(), react()],
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      target: 'esnext',
      outDir: 'build',
    },
    server: {
      port: 3000,
      open: true,
    },
  });