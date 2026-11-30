import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Archivos de public/ (iconos y manifests), con ruta relativa
function publicFiles(dir = 'public'): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(f =>
    f.isDirectory() ? publicFiles(join(dir, f.name)) : [relative('public', join(dir, f.name))]);
}

// Genera sw.js a partir de src/sw.js con la lista de archivos de la compilación.
// La versión de la caché es un hash del contenido, así cambia sola en cada versión nueva.
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const assets = ['./', ...Object.keys(bundle), ...publicFiles()];
      const hash = createHash('sha256');
      for (const out of Object.values(bundle)) hash.update(out.type === 'chunk' ? out.code : out.source);
      for (const f of publicFiles()) hash.update(readFileSync(join('public', f)));
      const source = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 10))
        .replace('__ASSETS__', JSON.stringify(assets));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',  // rutas relativas: funciona en cualquier carpeta o dominio
  plugins: [react(), serviceWorker()],
});
