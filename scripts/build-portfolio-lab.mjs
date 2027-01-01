import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Visual Template Library v1.1.0 (annotated tag, 2026-12-20).
const revision = '3e446b5f3e4b08c9a70670ba64e29308bd73ef28';
const packageVersion = '0.2.0';
const remote = 'https://github.com/Sankofa-Digital-Studio/sankofa-visual-template-library.git';
const root = fileURLToPath(new URL('../', import.meta.url));
const workspace = await mkdtemp(path.join(tmpdir(), 'sankofa-portfolio-lab-'));
const library = path.join(workspace, 'library');
const consumer = path.join(workspace, 'consumer');
const npm = (args) => execFileSync(process.platform === 'win32' ? 'cmd.exe' : 'npm',
  process.platform === 'win32' ? ['/d', '/c', 'npm', ...args] : args, {
  cwd: library,
  stdio: 'inherit',
});
const git = (args) => execFileSync('git', args, { cwd: library, stdio: 'inherit' });
const link = (target, destination) => symlink(target, destination, 'junction');

try {
  await mkdir(library);
  git(['init', '--quiet']);
  git(['fetch', '--quiet', '--depth=1', process.env.SANKOFA_LIBRARY_SOURCE || remote, revision]);
  git(['checkout', '--quiet', '--detach', revision]);

  if (process.env.SANKOFA_LOCAL_NODE_MODULES) {
    await link(path.resolve(process.env.SANKOFA_LOCAL_NODE_MODULES), path.join(library, 'node_modules'));
  } else {
    npm(['ci', '--no-fund']);
  }
  npm(['run', 'ui:check']);
  npm(['run', 'ui:build']);
  npm(['pack', '--ignore-scripts', '--workspace', '@sankofa/ui']);

  const packages = (await readdir(library)).filter((name) => name.endsWith('.tgz'));
  assert.deepEqual(packages, [`sankofa-ui-${packageVersion}.tgz`]);
  const archive = path.join(library, packages[0]);
  const contents = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' })
    .trim().split(/\r?\n/).sort();
  assert.deepEqual(contents, ['package/dist/index.js', 'package/dist/styles.css', 'package/package.json']);
  const modules = path.join(consumer, 'node_modules');
  const installed = path.join(modules, '@sankofa', 'ui');
  await mkdir(installed, { recursive: true });
  execFileSync('tar', ['-xf', archive, '--strip-components=1', '-C', installed]);
  const manifest = JSON.parse(await readFile(path.join(installed, 'package.json'), 'utf8'));
  assert.equal(manifest.name, '@sankofa/ui');
  assert.equal(manifest.version, packageVersion);
  assert.equal(manifest.private, true);

  for (const name of ['react', 'react-dom', 'lucide-react']) {
    await link(path.join(library, 'node_modules', name), path.join(modules, name));
  }
  await cp(path.join(root, 'src', 'portfolio-lab.jsx'), path.join(consumer, 'portfolio-lab.jsx'));
  await mkdir(path.join(consumer, 'data'));
  await cp(path.join(root, 'src', 'data', 'portfolio-evidence.json'), path.join(consumer, 'data', 'portfolio-evidence.json'));
  const { build } = await import(pathToFileURL(path.join(library, 'node_modules', 'vite', 'dist', 'node', 'index.js')).href);
  const [{ output }] = await build({
    root: consumer,
    configFile: false,
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    oxc: { jsx: { runtime: 'automatic' } },
    build: {
      write: false,
      minify: true,
      cssCodeSplit: false,
      lib: {
        entry: path.join(consumer, 'portfolio-lab.jsx'),
        name: 'SankofaPortfolioLab',
        formats: ['iife'],
        cssFileName: 'portfolio-lab',
      },
    },
  });
  const script = output.find(({ type }) => type === 'chunk');
  const css = output.find(({ fileName }) => fileName.endsWith('.css'));
  assert.ok(script?.code && css?.source, 'The portfolio lab build must emit JavaScript and CSS');
  const assets = path.join(root, 'dist', 'assets');
  await mkdir(path.join(assets, 'js'), { recursive: true });
  await mkdir(path.join(assets, 'css'), { recursive: true });
  await writeFile(path.join(assets, 'js', 'portfolio-lab.js'), script.code);
  await writeFile(path.join(assets, 'css', 'portfolio-lab.css'), css.source);
  console.log(`Built the portfolio lab from @sankofa/ui ${manifest.version} at ${revision}.`);
} finally {
  assert.equal(path.dirname(path.resolve(workspace)), path.resolve(tmpdir()));
  await rm(workspace, { recursive: true, force: true });
}
