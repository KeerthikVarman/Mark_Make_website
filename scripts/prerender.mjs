import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrEntry = path.join(rootDir, 'dist-ssr', 'entry-server.js');
const htmlPath = path.join(distDir, 'index.html');

async function prerender() {
  const { render } = await import(pathToFileURL(ssrEntry).href);
  const { html, jsonLd } = render();
  const template = fs.readFileSync(htmlPath, 'utf-8');

  const jsonLdTag = `<script type="application/ld+json">\n${jsonLd}\n    </script>`;
  const finalHtml = template
    .replace('<!--JSONLD_PLACEHOLDER-->', jsonLdTag)
    .replace('<!--SSR_OUTLET-->', html);

  fs.writeFileSync(htmlPath, finalHtml, 'utf-8');
  // Validate serialized JSON-LD before finishing build
  JSON.parse(jsonLd);
  console.log('[prerender] Injected full semantic HTML + validated JSON-LD into dist/index.html');

  // Clean temporary SSR bundle
  fs.rmSync(path.join(rootDir, 'dist-ssr'), { recursive: true, force: true });
}

prerender().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
