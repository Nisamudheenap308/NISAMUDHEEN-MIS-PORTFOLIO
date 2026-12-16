import { defineConfig, type Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

function copyStaticPortfolioAssets(): Plugin {
  return {
    name: 'copy-static-portfolio-assets',
    closeBundle() {
      const rootDir = process.cwd();
      const outDir = path.resolve(rootDir, 'dist');
      const items = ['css', 'js', 'robots.txt', 'vercel.json'];

      for (const item of items) {
        const srcPath = path.resolve(rootDir, item);
        const destPath = path.resolve(outDir, item);
        if (!fs.existsSync(srcPath)) continue;
        fs.cpSync(srcPath, destPath, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [copyStaticPortfolioAssets()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
});
