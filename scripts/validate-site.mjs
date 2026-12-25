import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const dist = path.join(root, 'dist');
const htmlFiles = fs.readdirSync(dist).filter((name) => name.endsWith('.html')).sort();
const errors = [];
const warnings = [];

const exists = (file) => fs.existsSync(path.resolve(dist, file.split('#')[0].split('?')[0]));

const forbiddenPhrases = [
  /Rethabile\s+Thoso/i,
  /Gaopalelwe\s+Sebeela/i,
  /Three\s+disciplines/i,
  /Chief\s+Technology\s+Officer/i,
  /Chief\s+Operating\s+Officer/i,
  /Chief\s+Executive\s+Officer/i,
  /github\.com\/Sankofa-Digital-Studio/i
];

for (const name of htmlFiles) {
  const source = fs.readFileSync(path.join(dist, name), 'utf8');
  if (!/<html\s+lang="en-ZA"/i.test(source)) errors.push(`${name}: missing en-ZA language`);
  if (!/<meta\s+name="viewport"/i.test(source)) errors.push(`${name}: missing viewport meta`);
  if (!/<title>[^<]+<\/title>/i.test(source)) errors.push(`${name}: missing title`);
  if (!/<main(?:\s|>)/i.test(source)) errors.push(`${name}: missing main landmark`);
  if (name !== '404.html' && !/class="skip-link"/i.test(source)) errors.push(`${name}: missing skip link`);
  const isRedirectStub = /http-equiv="refresh"/i.test(source);
  if (name !== '404.html' && !isRedirectStub && !/data-theme-switcher/i.test(source)) errors.push(`${name}: missing live theme switcher`);
  if (!isRedirectStub && !/sankofa-ui-theme/.test(source)) errors.push(`${name}: missing anti-FOUC theme bootstrap script`);

  const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicateIds.length) errors.push(`${name}: duplicate ids ${[...new Set(duplicateIds)].join(', ')}`);

  for (const match of source.matchAll(/<(?:a|link)\b[^>]*\bhref="([^"]+)"/g)) {
    const href = match[1];
    if (/^(?:https?:|mailto:|tel:|#)/i.test(href)) continue;
    const target = href.startsWith('/') ? href.slice(1) : href;
    if (!exists(target)) errors.push(`${name}: missing link target ${href}`);
  }

  for (const match of source.matchAll(/<(?:img|script)\b[^>]*\bsrc="([^"]+)"/g)) {
    const src = match[1];
    if (/^https?:/i.test(src)) continue;
    if (!exists(src)) errors.push(`${name}: missing asset ${src}`);
  }

  for (const match of source.matchAll(/<img\b([^>]*)>/g)) {
    if (!/\balt="[^"]*"/i.test(match[1])) errors.push(`${name}: image missing alt attribute`);
  }

  if (/lorem ipsum/i.test(source)) errors.push(`${name}: contains placeholder text`);
  for (const rx of forbiddenPhrases) {
    if (rx.test(source)) errors.push(`${name}: contains forbidden/stale reference matching ${rx}`);
  }
}

const workHtml = fs.readFileSync(path.join(dist, 'work.html'), 'utf8');
const projectCardCount = (workHtml.match(/data-project-card/g) || []).length;
if (projectCardCount !== 14) errors.push(`work.html: expected 14 project cards, found ${projectCardCount}`);

const skillsHtml = fs.readFileSync(path.join(dist, 'skills.html'), 'utf8');
const skillCardCount = (skillsHtml.match(/data-skill-card/g) || []).length;
if (skillCardCount < 10) errors.push(`skills.html: expected >=10 skill cards, found ${skillCardCount}`);

const routes = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const pilotRoutes = ['/pilot-studio', '/pilot-studio.html'];
const publicPilotRewrite = routes.rewrites?.find(({ source }) => source === '/pilot-studio');
if (routes.outputDirectory !== 'dist' || publicPilotRewrite?.destination !== '/pilot-studio.html' ||
    routes.redirects?.some(({ source }) => pilotRoutes.includes(source))) {
  errors.push('vercel.json: both Pilot Studio URLs must serve the public portfolio');
}

const pilotPage = fs.readFileSync(path.join(dist, 'pilot-studio.html'), 'utf8');
if (!/<section\b[^>]*\bid="pathways"/i.test(pilotPage) ||
    /https:\/\/[^/"\s]+\.chatgpt\.site/i.test(pilotPage)) {
  errors.push('pilot-studio.html: rebuild the public portfolio without the owner archive link');
}

const labPage = fs.readFileSync(path.join(dist, 'design-system.html'), 'utf8');
if (!labPage.includes('id="portfolio-lab-fallback"')) {
  errors.push('design-system.html: the project evidence must be readable without the lab script');
}
if (!labPage.includes('https://sankofa-visual-template-library.vercel.app')) {
  errors.push('design-system.html: must include a direct link to the Sankofa Visual Template Library');
}
if (process.argv.includes('--require-portfolio-lab')) {
  if (!labPage.includes('id="portfolio-lab-mount"') || !labPage.includes('assets/js/portfolio-lab.js')) {
    errors.push('design-system.html: the production build must include the shared component lab');
  }
  const bundlePath = path.join(dist, 'assets', 'js', 'portfolio-lab.js');
  const bundle = fs.existsSync(bundlePath) ? fs.readFileSync(bundlePath, 'utf8') : '';
  for (const marker of ['filter-toolbar', 'status-badge', 'workflow-system-map', 'direct-contact-panel']) {
    if (!bundle.includes(marker)) {
      errors.push(`assets/js/portfolio-lab.js: expected reusable component integration for ${marker}`);
    }
  }
}

const cssPath = path.join(dist, 'assets', 'css', 'styles.css');
const cssText = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
for (const theme of ['executive', 'daylight', 'spatial']) {
  if (!cssText.includes(`[data-theme="${theme}"]`)) {
    errors.push(`assets/css/styles.css: missing theme block [data-theme="${theme}"]`);
  }
}

const srgbLuminance = (hex) => {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrastRatio = (a, b) => {
  const [l1, l2] = [srgbLuminance(a), srgbLuminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const contrastChecks = [
  ['executive ink/hero', '#F8FAF9', '#0B1412'],
  ['executive muted/hero', '#A6B8B2', '#0B1412'],
  ['executive btn', '#0B1412', '#D6A647'],
  ['executive paper', '#0B1412', '#FFFFFF'],
  ['executive paper muted', '#4A5954', '#FFFFFF'],
  ['executive light accent', '#0D6E52', '#FFFFFF'],
  ['daylight ink/canvas', '#09090B', '#FAFAFA'],
  ['daylight muted/canvas', '#52525B', '#FAFAFA'],
  ['daylight btn', '#FFFFFF', '#09090B'],
  ['daylight accent', '#0F6B4E', '#FFFFFF'],
  ['spatial ink/canvas', '#F4F5F6', '#08090A'],
  ['spatial muted/canvas', '#9CA3AF', '#08090A'],
  ['spatial btn', '#08090A', '#F4F5F6'],
  ['spatial accent', '#34D399', '#08090A'],
];
for (const [label, fg, bg] of contrastChecks) {
  const ratio = contrastRatio(fg, bg);
  if (ratio < 4.5) {
    errors.push(`theme contrast: ${label} (${fg} on ${bg}) is ${ratio.toFixed(2)}:1 (< 4.5:1)`);
  }
}

const hosting = JSON.parse(fs.readFileSync(path.join(root, '.openai', 'hosting.json'), 'utf8'));
if (!hosting.project_id) errors.push('.openai/hosting.json: missing project_id');
if (hosting.static?.directory !== 'dist') errors.push('.openai/hosting.json: static directory must be dist');

console.log(`Checked ${htmlFiles.length} HTML files (${projectCardCount} showcased projects, ${skillCardCount} skill cards).`);
for (const warning of warnings) console.warn(`WARN ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`ERROR ${error}`);
  process.exit(1);
}
console.log('Static site validation passed.');
