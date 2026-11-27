import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  console.log('[build-css:infectosepsis] Compiling unified Tailwind v4 stylesheet...');

  let compile;
  try {
    ({ compile } = await import('@tailwindcss/node'));
  } catch {
    const rootTw = pathToFileURL(path.resolve(__dirname, '../node_modules/@tailwindcss/node/dist/index.mjs')).href;
    ({ compile } = await import(rootTw));
  }

  function scanFiles(dir) {
    let files = [];
    for (const item of fs.readdirSync(dir)) {
      const full = path.join(dir, item);
      if (fs.statSync(full).isDirectory()) {
        if (item !== 'node_modules' && item !== '.git') {
          files = files.concat(scanFiles(full));
        }
      } else if (/\.(tsx|ts|html|jsx|js)$/.test(item)) {
        files.push(full);
      }
    }
    return files;
  }

  const allFiles = scanFiles(path.resolve(__dirname, 'src')).concat([path.resolve(__dirname, 'index.html')]);
  const candidates = new Set();

  for (const f of allFiles) {
    const text = fs.readFileSync(f, 'utf8');
    const tokens = text.match(/[\w\-\:\[\]\/\.\%\#]+/g) || [];
    for (const t of tokens) {
      if (t.length > 1 && !t.startsWith('//')) {
        candidates.add(t);
      }
    }
  }

  console.log(`[build-css:infectosepsis] Extracted ${candidates.size} Tailwind tokens from ${allFiles.length} files.`);

  const inputCss = fs.readFileSync(path.resolve(__dirname, 'src/index.css'), 'utf8');
  const compiler = await compile(inputCss, {
    base: __dirname,
    onDependency: () => {}
  });

  const compiledCss = compiler.build([...candidates]);
  console.log(`[build-css:infectosepsis] Generated CSS: ${compiledCss.length} bytes.`);

  const assetsDir = path.resolve(__dirname, 'assets');
  if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });
  fs.writeFileSync(path.join(assetsDir, 'infectosepsis.css'), compiledCss, 'utf8');

  const distCss = path.resolve(__dirname, '../dist/infectosepsis/assets/infectosepsis.css');
  if (fs.existsSync(path.dirname(distCss))) {
    fs.writeFileSync(distCss, compiledCss, 'utf8');
    console.log('[build-css:infectosepsis] Synced CSS to dist/infectosepsis/assets/!');
  }

  console.log('[build-css:infectosepsis] ✓ Complete.');
}

run().catch(err => {
  console.error('[build-css:infectosepsis] Error:', err);
  process.exit(1);
});
