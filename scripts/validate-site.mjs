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
