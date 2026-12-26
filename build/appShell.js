import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Build the worker after Vite has written the final HTML, hashed chunks and public files.
export function appShell() {
  return {
    name: 'hand-boss-app-shell',
    apply: 'build',
    async writeBundle({ dir }, bundle) {
      const worker = await readFile(new URL('../src/pwa/serviceWorker.js', import.meta.url), 'utf8');
      const manifest = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8'));
      const urls = new Set([
        '/index.html',
        '/manifest.json',
        ...manifest.icons.map(icon => icon.src),
        // Manual play uses procedural actors. Only load optional camera and GLB code on demand.
        ...Object.keys(bundle)
          .filter(file => /\.(js|css)$/.test(file) && !['mediapipe','three-addons'].includes(bundle[file].name))
          .map(file => '/' + file)
      ]);
      const shell = [...urls].sort();
      const version = createHash('sha256').update(worker);
      for (const url of shell) {
        version.update(url).update(await readFile(join(dir, url)));
      }
      await writeFile(join(dir, 'sw.js'), [
        `const VERSION = '${version.digest('hex').slice(0, 16)}';`,
        `const SHELL = ${JSON.stringify(shell)};`,
        worker
      ].join('\n'));
    }
  };
}
