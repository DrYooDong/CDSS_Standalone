const path = require('path');
const fs = require('fs');

let esbuild;
try {
  esbuild = require('esbuild');
} catch {
  try {
    esbuild = require(path.resolve(__dirname, '../node_modules/esbuild'));
  } catch {
    esbuild = require('C:/Users/nguye/AppData/Roaming/npm/node_modules/esbuild');
  }
}

let jspdfPath;
try {
  jspdfPath = require.resolve('jspdf/dist/jspdf.umd.min.js');
} catch {
  const candidate1 = path.resolve(__dirname, '../node_modules/jspdf/dist/jspdf.umd.min.js');
  const candidate2 = path.resolve(__dirname, 'node_modules/jspdf/dist/jspdf.umd.min.js');
  if (fs.existsSync(candidate1)) {
    jspdfPath = candidate1;
  } else if (fs.existsSync(candidate2)) {
    jspdfPath = candidate2;
  }
}

const ignoreCssPlugin = {
  name: 'ignore-css',
  setup(build) {
    build.onResolve({ filter: /\.css$/ }, args => ({ path: args.path, namespace: 'ignore-css' }));
    build.onLoad({ filter: /.*/, namespace: 'ignore-css' }, () => ({ contents: '', loader: 'js' }));
  }
};

(async () => {
  try {
    console.log('[build-infectosepsis] Compiling unified InfectoSepsis CDSS v5.0 bundles...');

    const assetsDir = path.resolve(__dirname, 'assets');
    if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

    const aliasConfig = jspdfPath ? { jspdf: jspdfPath } : {};

    // 1. ES Module bundle
    await esbuild.build({
      entryPoints: [path.resolve(__dirname, 'src/main.tsx')],
      bundle: true,
      outfile: path.join(assetsDir, 'infectosepsis.esm.js'),
      format: 'esm',
      platform: 'browser',
      jsx: 'automatic',
      minify: false,
      plugins: [ignoreCssPlugin],
      alias: aliasConfig,
      define: {
        'process.env.NODE_ENV': '"production"'
      }
    });
    console.log('✓ Compiled assets/infectosepsis.esm.js (ESM)');

    // 2. IIFE standalone bundle for offline file:/// fallback
    await esbuild.build({
      entryPoints: [path.resolve(__dirname, 'src/main.tsx')],
      bundle: true,
      outfile: path.join(assetsDir, 'infectosepsis.iife.js'),
      format: 'iife',
      platform: 'browser',
      jsx: 'automatic',
      minify: false,
      plugins: [ignoreCssPlugin],
      alias: aliasConfig,
      define: {
        'process.env.NODE_ENV': '"production"'
      }
    });
    console.log('✓ Compiled assets/infectosepsis.iife.js (IIFE)');

    // 3. Sync to dist/infectosepsis/assets if dist already exists
    const distAssets = path.resolve(__dirname, '../dist/infectosepsis/assets');
    if (fs.existsSync(distAssets)) {
      fs.copyFileSync(path.join(assetsDir, 'infectosepsis.esm.js'), path.join(distAssets, 'infectosepsis.esm.js'));
      fs.copyFileSync(path.join(assetsDir, 'infectosepsis.iife.js'), path.join(distAssets, 'infectosepsis.iife.js'));
      console.log('✓ Synced JS bundles to dist/infectosepsis/assets/');
    }

    console.log('[build-infectosepsis] ✓ All InfectoSepsis CDSS bundles built successfully!');
  } catch (err) {
    console.error('[build-infectosepsis] Bundle error:', err);
    process.exit(1);
  }
})();
