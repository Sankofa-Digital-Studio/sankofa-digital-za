import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const srcDir = path.join(root, 'src');
const distDir = path.join(root, 'dist');

const site = JSON.parse(fs.readFileSync(path.join(srcDir, 'data', 'site.json'), 'utf8'));
const projects = JSON.parse(fs.readFileSync(path.join(srcDir, 'data', 'projects.json'), 'utf8'));
const skillsData = JSON.parse(fs.readFileSync(path.join(srcDir, 'data', 'skills.json'), 'utf8'));
const portfolioEvidence = JSON.parse(fs.readFileSync(path.join(srcDir, 'data', 'portfolio-evidence.json'), 'utf8'));
const withPortfolioLab = process.argv.includes('--with-portfolio-lab');

const projectsById = Object.fromEntries(projects.map((p) => [p.id, p]));

const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const themeSwitcherMarkup = (compact = false) => `<div class="theme-switcher${compact ? ' theme-switcher-compact' : ''}" role="group" aria-label="Interface theme" data-theme-switcher>
  <span class="theme-switcher-label">Theme</span>
  <button type="button" class="theme-option" data-theme-option="executive" aria-pressed="true">Executive</button>
  <button type="button" class="theme-option" data-theme-option="daylight" aria-pressed="false">Daylight</button>
  <button type="button" class="theme-option" data-theme-option="spatial" aria-pressed="false">Spatial</button>
</div>`;

const THEME_BOOTSTRAP_SCRIPT = `<script>(function(){try{var v={executive:['#0B1412','dark light'],daylight:['#FAFAFA','light'],spatial:['#08090A','dark']},q=new URLSearchParams(location.search).get('theme'),s=localStorage.getItem('sankofa-ui-theme'),t=(q&&v[q])?q:((s&&v[s])?s:'executive');document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]'),c=document.querySelector('meta[name="color-scheme"]');if(m)m.content=v[t][0];if(c)c.content=v[t][1];}catch(e){document.documentElement.dataset.theme='executive';}})();</script>`;

const portfolioLab = `
  <section class="section section-stone" id="portfolio-lab" aria-labelledby="portfolio-lab-heading">
    <div class="container">
      <div class="portfolio-lab-top-row">
        <div>
          <h2 id="portfolio-lab-heading">Project evidence &amp; live template components</h2>
          ${withPortfolioLab ? '<p>Customized for Sankofa Digital ZA using 5 shared components from <a class="gold-link" href="https://sankofa-visual-template-library.vercel.app" target="_blank" rel="noopener noreferrer">Sankofa Visual Template Library ↗</a> (Button, FilterToolbar, StatusBadge, WorkflowSystemMap, and DirectContactPanel).</p>' : '<p>Explore project maturity evidence and <a class="gold-link" href="https://sankofa-visual-template-library.vercel.app" target="_blank" rel="noopener noreferrer">open the Sankofa Visual Template Library PWA ↗</a>.</p>'}
        </div>
        ${themeSwitcherMarkup(true)}
      </div>
      <div id="portfolio-lab-fallback">
        <ul class="portfolio-lab-cards">
          ${portfolioEvidence.map(({ name, maturity, summary, templateId, templateLabel }) => `<li>
            <p class="portfolio-lab-maturity">${esc(maturity)}</p>
            <h3>${esc(name)}</h3>
            <p>${esc(summary)}</p>
            ${templateId ? `<p style="margin-top:0.65rem;"><a href="https://sankofa-visual-template-library.vercel.app/?component=${encodeURIComponent(templateId)}" target="_blank" rel="noopener noreferrer">View ${esc(templateLabel)} ↗</a></p>` : ''}
          </li>`).join('')}
        </ul>
      </div>
      ${withPortfolioLab ? '<div id="portfolio-lab-mount" hidden></div>' : ''}
    </div>
  </section>`;

const renderHeader = (activeHref, isInner = true) => `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress-container" aria-hidden="true"><div id="scrollProgressBar" class="scroll-progress-bar"></div></div>
  <header class="site-header${isInner ? ' inner-header' : ''}" data-header>
    <div class="container nav-shell">
      <a class="brand" href="index.html" aria-label="${esc(site.brand.name)}">
        <img class="brand-logo-svg" src="assets/icons/logo-mark.svg" alt="" width="40" height="40">
        <span class="brand-copy">
          <strong>${esc(site.brand.shortName)}</strong>
          <small>${esc(site.brand.suffix)}</small>
        </span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" data-menu-toggle>
        <span></span><span></span><span></span>
        <span class="sr-only">Open menu</span>
      </button>
      <nav id="primary-nav" class="primary-nav" aria-label="Primary navigation" data-nav>
        ${site.nav
          .map(
            (item) =>
              `<a href="${item.href}"${activeHref === item.href ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`
          )
          .join('')}
      </nav>
      <a class="button button-small nav-cta" href="contact.html">Start a Project <span aria-hidden="true">→</span></a>
    </div>
  </header>`;

const renderFooter = () => `
  <button id="backToTopBtn" class="back-to-top" type="button" aria-label="Scroll back to top">↑</button>
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-col">
        <a class="brand" href="index.html">
          <img class="brand-logo-svg" src="assets/icons/logo-mark.svg" alt="" width="40" height="40">
          <span class="brand-copy"><strong>${esc(site.brand.shortName)}</strong><small>${esc(site.brand.suffix)}</small></span>
        </a>
        <p style="margin-top:0.9rem;">Led by Executive Director ${esc(site.leadership.name)}. Warm websites for local businesses and resilient software systems built for South African realities.</p>
      </div>
      <div class="footer-col">
        <h3>Explore</h3>
        <div class="footer-links">
          <a href="work.html">Our Work (14 Projects)</a>
          <a href="skills.html">Skills Matrix</a>
          <a href="pilot-studio.html">Pilot Studio</a>
          <a href="design-system.html">Visual Template Library</a>
          <a href="https://sankofa-visual-template-library.vercel.app" target="_blank" rel="noopener noreferrer">Template Library PWA ↗</a>
          <a href="services.html">Services</a>
          <a href="process.html">Delivery Process</a>
        </div>
      </div>
      <div class="footer-col">
        <h3>Studio</h3>
        <div class="footer-links">
          <a href="about.html">Story, Vision &amp; Mission</a>
          <a href="ntula-otto-thoso.html">Executive Director Profile</a>
          <a href="privacy.html">Privacy Notice</a>
          <a href="terms.html">Website Terms</a>
        </div>
      </div>
      <div class="footer-col">
        <h3>Talk With Us</h3>
        <div class="footer-links">
          <a href="mailto:${esc(site.brand.email)}">${esc(site.brand.email)}</a>
          <a href="tel:${esc(site.brand.phoneHref)}">${esc(site.brand.phone)}</a>
          <a href="${esc(site.brand.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Direct</a>
          <span>${esc(site.brand.location)} · No tracking cookies</span>
        </div>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© <span data-year>2026</span> ${esc(site.brand.name)}. All rights reserved.</span>
      ${themeSwitcherMarkup(false)}
      <span>Go back. Build wisely. Move forward.</span>
    </div>
  </footer>`;

const renderArchDialog = () => `
  <dialog id="archDialog" class="arch-dialog" closedby="any" aria-labelledby="archDialogTitle">
    <div class="dialog-head">
      <div>
        <p class="eyebrow" data-dialog-status style="margin-bottom:0.35rem;"></p>
        <h2 id="archDialogTitle" data-dialog-title style="font-size:clamp(1.35rem,2.4vw,1.9rem);"></h2>
      </div>
      <button class="dialog-close" type="button" data-dialog-close aria-label="Close project details">✕</button>
    </div>
    <div class="dialog-body">
      <p class="dialog-plain" data-dialog-plain></p>
      <div>
        <p class="eyebrow" style="margin-bottom:0.55rem;">High-Level System Flow</p>
        <div class="arch-flow-strip" data-dialog-flow></div>
      </div>
      <div class="dialog-cols">
        <div class="dialog-box">
          <h4>What Went Into It</h4>
          <ul class="dialog-list" data-dialog-went></ul>
        </div>
        <div class="dialog-box">
          <h4>Architecture &amp; Telemetry</h4>
          <ul class="dialog-list" data-dialog-tech></ul>
        </div>
      </div>
      <div class="button-row" style="margin-top:0.25rem;">
        <a class="button" data-dialog-live href="#" target="_blank" rel="noopener noreferrer">Visit Live Site ↗</a>
        <a class="button button-ghost" href="contact.html">Discuss a Similar Build →</a>
      </div>
    </div>
  </dialog>
  <script id="projectsDataJson" type="application/json">${JSON.stringify(projects).replace(/</g, '\\u003c')}</script>`;

const renderProjectVisual = (project) => {
  if (project.image) {
    return `<img src="${esc(project.image)}" alt="${esc(project.imageAlt || project.title)}" loading="lazy" width="1200" height="750">`;
  }
  const nodes = project.archFlow || [];
  return `
    <div class="project-visual-svg" aria-hidden="true">
      <div class="visual-diagram">
        ${nodes
          .map(
            (n, i) => `
          <div class="visual-diagram-row">
            <span>0${i + 1} · ${esc(n)}</span>
            <span class="visual-diagram-pill">${i === nodes.length - 1 ? esc(project.status) : 'Design step'}</span>
          </div>`
          )
          .join('')}
      </div>
    </div>`;
};

const renderProjectCard = (project) => `
  <article id="${esc(project.id)}" class="project-card" data-project-card data-category="${esc(project.category)}">
    <div class="project-media">${renderProjectVisual(project)}</div>
    <div class="project-body">
      <div class="project-meta">
        <span class="tag tag-gold">${esc(project.categoryLabel)}</span>
        <span class="tag">${esc(project.status)}</span>
      </div>
      <h3>${esc(project.title)}</h3>
      <p class="project-tagline">${esc(project.tagline)}</p>
      <p class="project-plain">${esc(project.audiencePlain)}</p>
      <div class="project-actions">
        <button class="arch-btn" type="button" data-open-arch="${esc(project.id)}">Architecture &amp; Telemetry</button>${
          project.liveUrl
            ? `\n        <a class="live-link-btn" href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer">${esc(project.liveLabel || 'Live Site')} ↗</a>`
            : ''
        }
      </div>
    </div>
  </article>`;

const renderSkillCard = (skill) => `
  <article class="skill-card" data-skill-card data-skill-category="${esc(skill.category)}">
    <div class="skill-top">
      <div>
        <p class="eyebrow" style="margin-bottom:0.3rem;">${esc(skill.categoryLabel)}</p>
        <h3>${esc(skill.name)}</h3>
      </div>
      <span class="tag tag-gold">${esc(skill.depthLevel)}</span>
    </div>
    <p style="font-size:0.93rem;">${esc(skill.businessBenefit)}</p>
    <div class="skill-tools">
      ${skill.tools.map((t) => `<span class="tool-pill">${esc(t)}</span>`).join('')}
    </div>
    <div class="skill-projects">
      <span class="skill-projects-label">Proven across ${skill.projects.length} Sankofa ${skill.projects.length === 1 ? 'project' : 'projects'}</span>
      <div class="skill-project-chips">
        ${skill.projects
          .map((pid) => {
            const proj = projectsById[pid];
            return proj
              ? `<button class="skill-project-chip" type="button" data-inspect-project="${esc(pid)}">${esc(proj.title)}</button>`
              : '';
          })
          .join('')}
      </div>
    </div>
  </article>`;

const wrapPage = ({ title, description, activeHref, isHome = false, body, includeDialog = false, includePortfolioLab = false }) => `<!doctype html>
<html lang="en-ZA" data-theme="executive">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#0B1412">
  <meta name="color-scheme" content="dark light">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <title>${esc(title)}</title>
  <link rel="icon" href="assets/icons/favicon.svg" type="image/svg+xml">
  ${THEME_BOOTSTRAP_SCRIPT}
  <link rel="stylesheet" href="assets/css/styles.css">
  <script src="assets/js/main.js" defer></script>${includePortfolioLab ? '\n  <link rel="stylesheet" href="assets/css/portfolio-lab.css">\n  <script src="assets/js/portfolio-lab.js" defer></script>' : ''}
</head>
<body>
  ${renderHeader(activeHref, !isHome)}
  <main id="main">
    ${body}
  </main>
  ${includeDialog ? renderArchDialog() : ''}
  ${renderFooter()}
</body>
</html>
`;

// ============================================================================
// PAGE DEFINITIONS
// ============================================================================

const homeBody = `
  <section class="hero-home">
    <div class="container hero-grid">
      <div>
        <div class="hero-badge">
          <img src="assets/icons/sankofa-bird.svg" alt="" width="20" height="20">
          <span>Sankofa Digital ZA · Built for Everyone</span>
        </div>
        <h1>Complex problems. <em>Meaningful digital solutions.</em></h1>
        <div class="hero-proverb">
          “<em>${esc(site.brand.proverb)}</em>” — ${esc(site.brand.proverbTranslation)}
        </div>
        <p class="lede">
          Whether you are opening a welcoming neighbourhood coffee shop and simply need customers to find your menu and WhatsApp you, or running field crews across South Africa—you belong here. No jargon, no inflated templates, just thoughtful digital craft.
        </p>
        <div class="button-row">
          <a class="button" href="#fit-finder">What Are You Building? <span aria-hidden="true">→</span></a>
          <a class="button button-ghost" href="work.html">Explore Our Work</a>\n          <a class="button button-ghost" href="pilot-studio.html">Visit Pilot Studio</a>
          <a class="button button-ghost" href="design-system.html">Try the design-system demo</a>
        </div>
        <div class="hero-trust-strip">
          <div class="hero-trust-item"><strong>14 Builds</strong><span>Commerce, Ops, EdTech &amp; Civic</span></div>
          <div class="hero-trust-item"><strong>62+ Components</strong><span><a class="gold-link" href="https://sankofa-visual-template-library.vercel.app" target="_blank" rel="noopener noreferrer">Template Library PWA ↗</a></span></div>
          <div class="hero-trust-item"><strong>Direct Leadership</strong><span>Work with Ntula Otto Thoso</span></div>
        </div>
      </div>

      <aside class="lens-panel" aria-label="Interactive Studio Lens">
        <div class="lens-header">
          <span class="lens-label">Choose your lens</span>
          <span class="tag tag-gold">Interactive Preview</span>
        </div>
        <div class="lens-tabs" role="tablist" aria-label="Who Sankofa builds for">
          <button class="lens-tab" type="button" role="tab" aria-selected="true" data-lens-tab="local">☕ Local Shop &amp; Brand</button>
          <button class="lens-tab" type="button" role="tab" aria-selected="false" data-lens-tab="operations">📊 Team &amp; Ops</button>
          <button class="lens-tab" type="button" role="tab" aria-selected="false" data-lens-tab="systems">🛰️ Civic &amp; EdTech</button>
        </div>
        <div class="lens-card">
          <h2 class="lens-card-title" data-lens-title>A Warm Home for Your Local Business</h2>
          <p class="lens-card-desc" data-lens-desc>Built for coffee shops, bakeries, salons, family brands, and local services that want customers to feel welcome and buy or book fast.</p>
          <ul class="lens-outcomes" data-lens-outcomes>
            <li>Menu, hours, story, and Google visibility ready in days—not months</li>
            <li>Instant WhatsApp order or booking buttons that work on any phone</li>
            <li>Clean, fast pages that load easily on South African mobile data</li>
          </ul>
          <div class="lens-hood">
            <button class="lens-hood-toggle" type="button" aria-expanded="false" data-lens-hood-toggle>Peek under the hood ↓</button>
            <a class="gold-link" href="contact.html" style="font-size:0.86rem;">Start a friendly chat →</a>
            <div class="lens-hood-detail" data-lens-hood-text hidden>Semantic HTML5 + compressed WebP media + Schema.org rich snippets + Paystack / WhatsApp integration (proven on Golden Grace Legacy &amp; Phekong).</div>
          </div>
        </div>
      </aside>
    </div>
  </section>

  <section id="story" class="section section-light">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Who We Are &amp; Why We Build</p>
          <h2>Our Story, Vision &amp; <em>Mission</em></h2>
          <p class="lede">Great technology should never feel cold or out of reach. Our studio exists to bring world-class software craft down to earth for South African people.</p>
        </div>
        <a class="button button-ghost" href="about.html">Read Our Full Philosophy →</a>
      </div>

      <div class="svm-grid">
        <article class="svm-story-card">
          <div>
            <p class="eyebrow">Our Story</p>
            <h3>${esc(site.storyVisionMission.storyTitle)}</h3>
            ${site.storyVisionMission.story.map((p) => `<p style="margin-top:0.85rem;">${esc(p)}</p>`).join('')}
          </div>
          <div class="button-row">
            <a class="button" href="ntula-otto-thoso.html">Meet Our Executive Director →</a>
          </div>
        </article>
        <div class="svm-pillars">
          <article class="svm-card svm-card-dark">
            <p class="eyebrow">Our Vision</p>
            <h3>Software that belongs here</h3>
            <p>${esc(site.storyVisionMission.vision)}</p>
          </article>
          <article class="svm-card">
            <p class="eyebrow">Our Mission</p>
            <h3>Listen first. Build to last.</h3>
            <p>${esc(site.storyVisionMission.mission)}</p>
          </article>
        </div>
      </div>
    </div>
  </section>

  <section id="fit-finder" class="section section-dark">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Start Where You Are</p>
          <h2>What are you <em>building?</em></h2>
          <p class="lede">Pick the option closest to your goal—whether it is your very first coffee shop website or a custom operations platform—and see how we help.</p>
        </div>
      </div>

      <div class="fit-grid" role="group" aria-label="Choose your project goal">
        <button class="fit-card" type="button" aria-pressed="true" data-fit-choice="shop">
          <span class="fit-icon" aria-hidden="true">☕</span>
          <strong>A Website for My Shop or Service</strong>
          <span>Coffee shop, salon, clinic, restaurant, guesthouse, or local brand.</span>
        </button>
        <button class="fit-card" type="button" aria-pressed="false" data-fit-choice="store">
          <span class="fit-icon" aria-hidden="true">🛍️</span>
          <strong>Online Store &amp; Bookings</strong>
          <span>Sell products online, take card/EFT/Capitec Pay, or book clients.</span>
        </button>
        <button class="fit-card" type="button" aria-pressed="false" data-fit-choice="ops">
          <span class="fit-icon" aria-hidden="true">📋</span>
          <strong>Team Ops &amp; Automation</strong>
          <span>Replace spreadsheets with attendance, stock, costing &amp; reports.</span>
        </button>
        <button class="fit-card" type="button" aria-pressed="false" data-fit-choice="platform">
          <span class="fit-icon" aria-hidden="true">🎓</span>
          <strong>Learning, Civic or Safety App</strong>
          <span>Student portals, offline PWAs, mobile apps &amp; community tools.</span>
        </button>
      </div>

      <div class="fit-result" aria-live="polite">
        <div>
          <p class="eyebrow" data-fit-eyebrow>Recommended path · Everyday Business Web</p>
          <h3 data-fit-title style="font-size:1.65rem;margin-bottom:0.55rem;">Welcoming Brand Website</h3>
          <p data-fit-summary>Perfect for a coffee shop, restaurant, guesthouse, salon, or local service. Clear storytelling, mobile speed, maps, menu/pricing, and 1-tap WhatsApp contact.</p>
          <ul class="fit-deliverables" data-fit-deliverables>
            <li>Custom design rooted in your brand—no bloated templates</li>
            <li>Mobile-first layout</li>
            <li>WhatsApp &amp; email enquiry integration</li>
            <li>Google-friendly structure &amp; fast loading</li>
          </ul>
        </div>
        <div class="fit-proof-box">
          <p class="eyebrow">Evidence in Action</p>
          <p style="font-size:0.92rem;">Every path is backed by real systems already engineered inside Sankofa Digital ZA.</p>
          <p><a class="gold-link" data-fit-proof-link href="work.html#golden-grace">Real Sankofa proof: Golden Grace Legacy &amp; Senatla Trading Blueprint →</a></p>
          <div class="button-row" style="margin-top:1rem;">
            <a class="button" data-fit-cta href="contact.html?goal=shop">Start With This Brief →</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="featured-work" class="section section-stone">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Real Sites &amp; Systems</p>
          <h2>Selected work across <em>everyday &amp; enterprise</em></h2>
          <p class="lede">From a family-owned South African honey storefront to encrypted safety apps, field operations, and municipal telemetry. Click <strong>Architecture &amp; Telemetry</strong> on any build to see what went into it.</p>
        </div>
        <a class="button" href="work.html">View All 14 Projects →</a>
      </div>

      <div class="projects-grid">
        ${projects.filter((p) => p.featured).map(renderProjectCard).join('')}
      </div>
    </div>
  </section>

  <section class="section section-deep">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Company Skills Matrix</p>
          <h2>What goes into <em>our engineering</em></h2>
          <p class="lede">Built across 14 active platforms and pilots—explained in plain business outcomes alongside the real stack behind them.</p>
        </div>
        <a class="button button-ghost" href="skills.html">Explore Full Skills Matrix →</a>
      </div>

      <div class="skills-grid">
        ${skillsData.skills.slice(0, 6).map(renderSkillCard).join('')}
      </div>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="director-spotlight">
        <div class="director-badge-card">
          <div class="director-monogram" aria-hidden="true">NT</div>
          <p class="eyebrow" style="margin-bottom:0.35rem;">Executive Director &amp; Founder</p>
          <h2 style="font-size:1.75rem;">${esc(site.leadership.name)}</h2>
          <dl class="director-facts">
            <div><dt>Role</dt><dd>${esc(site.leadership.role)}</dd></div>
            <div><dt>Qualification</dt><dd>${esc(site.leadership.education)}</dd></div>
            <div><dt>Practice</dt><dd>Systems Analysis · Full-Stack Web &amp; Mobile · EdTech</dd></div>
          </dl>
        </div>
        <div>
          <p class="eyebrow">Direct Studio Leadership</p>
          <h2>Work directly with the <em>person building your system</em></h2>
          <blockquote class="director-quote">“${esc(site.leadership.quote)}”</blockquote>
          <p>${esc(site.leadership.bioShort)}</p>
          <div class="button-row">
            <a class="button" href="ntula-otto-thoso.html">Read Executive Director Profile →</a>
            <a class="button button-ghost" href="contact.html">Book a Conversation</a>
          </div>
        </div>
      </div>
    </div>
  </section>
`;

const workBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Our Work</p>
      <p class="eyebrow">Portfolio &amp; Engineering Evidence</p>
      <h1>14 real systems across <em>commerce, ops, learning &amp; civic tech</em></h1>
      <p class="lede">Every project here comes directly from Sankofa Digital ZA’s active studio work. Filter by what matters to you, visit live public storefronts, or open <strong>Architecture &amp; Telemetry</strong> to see how each system works under the hood.</p>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="filter-bar" role="group" aria-label="Filter projects by category">
        <button class="filter-btn" type="button" aria-pressed="true" data-project-filter="all">All 14 Projects</button>
        <button class="filter-btn" type="button" aria-pressed="false" data-project-filter="commerce">Local Brand &amp; Commerce</button>
        <button class="filter-btn" type="button" aria-pressed="false" data-project-filter="operations">Operations &amp; Design Systems</button>
        <button class="filter-btn" type="button" aria-pressed="false" data-project-filter="edtech">Education &amp; Learning</button>
        <button class="filter-btn" type="button" aria-pressed="false" data-project-filter="civic-safety">Civic, Safety &amp; Community</button>
      </div>
      <p class="fine-print" data-project-count style="margin-bottom:1.4rem;">Showing ${projects.length} projects</p>

      <div class="projects-grid">
        ${projects.map(renderProjectCard).join('')}
      </div>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Your Turn</p>
          <h2>Have a shop, service, or <em>system in mind?</em></h2>
          <p class="lede">You do not need a technical spec to start. Tell us what you want customers or staff to do, and we will map a clear first step.</p>
        </div>
        <a class="button" href="contact.html">Start a Project Conversation →</a>
      </div>
    </div>
  </section>
`;

const skillsBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Skills Matrix</p>
      <p class="eyebrow">Company Skills Matrix</p>
      <h1>Every skill backed by <em>real shipped builds</em></h1>
      <p class="lede">We built this matrix directly from our 14 repositories so both non-technical business owners and technical evaluators can see what Sankofa Digital ZA does—and which real projects prove it.</p>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container">
      <div class="filter-bar" role="group" aria-label="Filter skills by category">
        ${skillsData.categories
          .map(
            (cat, i) =>
              `<button class="filter-btn" type="button" aria-pressed="${i === 0 ? 'true' : 'false'}" data-skill-filter="${esc(cat.id)}">${esc(cat.label)}</button>`
          )
          .join('')}
      </div>
      <p class="fine-print" data-skill-count style="margin-bottom:1.4rem;">Showing ${skillsData.skills.length} capabilities across 14 scanned repositories</p>

      <div class="skills-grid">
        ${skillsData.skills.map(renderSkillCard).join('')}
      </div>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Plain English Guarantee</p>
          <h2>You do not need to speak <em>stack</em> to work with us</h2>
          <p class="lede">Our job is to pick the cleanest, lightest, most maintainable tools for your budget and goal—and explain every choice clearly.</p>
        </div>
        <div class="button-row" style="margin-top:0;">
          <a class="button" href="services.html">See Our Services →</a>
          <a class="button button-ghost" href="contact.html">Talk to Ntula →</a>
        </div>
      </div>
    </div>
  </section>
`;

const servicesBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Services</p>
      <p class="eyebrow">Services</p>
      <h1>From a welcoming <em>coffee shop site</em> to custom enterprise systems</h1>
      <p class="lede">Start small with a focused storefront or partner with us on a complete multi-platform system. Every build is tailored to your actual customers, staff, and constraints.</p>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">What We Build</p>
          <h2>Choose what fits your <em>stage right now</em></h2>
        </div>
      </div>
      <div class="cards-3">
        <article class="info-card">
          <span class="card-num">01 · LOCAL BUSINESS</span>
          <h3>Welcoming Brand Websites</h3>
          <p>Clean, fast websites for coffee shops, bakeries, salons, consultants, and local brands. Includes menus, maps, mobile speed, and 1-tap WhatsApp contact.</p>
          <p class="fine-print" style="margin-top:0.8rem;"><a class="gold-link" href="contact.html?goal=shop">Start a business site brief →</a></p>
        </article>
        <article class="info-card">
          <span class="card-num">02 · COMMERCE</span>
          <h3>Online Stores &amp; Bookings</h3>
          <p>Sell products and accept appointments online with Paystack, Apple Pay, Capitec Pay, Ozow Instant EFT, and automated WhatsApp order updates.</p>
          <p class="fine-print" style="margin-top:0.8rem;"><a class="gold-link" href="contact.html?goal=store">Plan an online store →</a></p>
        </article>
        <article class="info-card">
          <span class="card-num">03 · OPERATIONS</span>
          <h3>Custom Team Platforms</h3>
          <p>Turn messy spreadsheets into role-controlled portals for attendance, fleet, stock, approvals, and automated PDF/Excel compliance reports.</p>
          <p class="fine-print" style="margin-top:0.8rem;"><a class="gold-link" href="contact.html?goal=ops">Fix a team workflow →</a></p>
        </article>
        <article class="info-card">
          <span class="card-num">04 · MOBILE &amp; OFFLINE</span>
          <h3>PWAs &amp; Android Apps</h3>
          <p>Offline-first progressive web apps and native Android experiences built for real South African data budgets, GPS, and camera evidence.</p>
        </article>
        <article class="info-card">
          <span class="card-num">05 · EDTECH &amp; CIVIC</span>
          <h3>Learning &amp; Diagnostic Portals</h3>
          <p>Interactive study hubs, step-by-step remediation labs, and lecturer-controlled assessment pilots for TVET, NSC, and industry training.</p>
        </article>
        <article class="info-card">
          <span class="card-num">06 · AUTOMATION &amp; SECURITY</span>
          <h3>Costing Engines &amp; Privacy</h3>
          <p>Automated Python financial/tender models, POPIA-aware data boundaries, field-level encryption, and end-to-end test gates.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">How Engagements Work</p>
          <h2>Simple, honest <em>starting points</em></h2>
          <p class="lede">We scope around your real risk and budget—never forcing unnecessary complexity onto a small business.</p>
        </div>
        <a class="button" href="process.html">See Our 6-Step Process →</a>
      </div>
      <div class="cards-3">
        <article class="info-card">
          <h3>01 · Friendly Discovery</h3>
          <p>A focused conversation or short scoping sprint that maps what you need, what already works, and a clear, plain-language quote.</p>
        </article>
        <article class="info-card">
          <h3>02 · Build &amp; Review</h3>
          <p>You see real working progress regularly on your own phone and laptop—no disappearing for months before launch.</p>
        </article>
        <article class="info-card">
          <h3>03 · Launch &amp; Handover</h3>
          <p>You own your code, domain, and content, backed by clear documentation and ongoing support whenever you want to grow.</p>
        </article>
      </div>
    </div>
  </section>
`;

const aboutBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / About &amp; Story</p>
      <p class="eyebrow">Our Story, Vision &amp; Mission</p>
      <h1>Rooted in heritage. <em>Engineered for today.</em></h1>
      <p class="lede">Sankofa Digital ZA is an independent South African software and web studio led by Executive Director Ntula Otto Thoso—built so both first-time business owners and complex institutions feel genuinely at home.</p>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="svm-grid">
        <article class="svm-story-card">
          <div>
            <p class="eyebrow">Our Story</p>
            <h2>${esc(site.storyVisionMission.storyTitle)}</h2>
            ${site.storyVisionMission.story.map((p) => `<p style="margin-top:0.9rem;">${esc(p)}</p>`).join('')}
            <p style="margin-top:0.9rem;">Whether someone walks in asking for a five-page site for their family bakery or a multi-site field operations platform, they receive the same respect, plain-language clarity, and technical discipline.</p>
          </div>
        </article>
        <div class="svm-pillars">
          <article class="svm-card svm-card-dark">
            <p class="eyebrow">Our Vision</p>
            <h3>What we are building toward</h3>
            <p>${esc(site.storyVisionMission.vision)}</p>
          </article>
          <article class="svm-card">
            <p class="eyebrow">Our Mission</p>
            <h3>How we show up every day</h3>
            <p>${esc(site.storyVisionMission.mission)}</p>
          </article>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">The Meaning of Sankofa</p>
          <h2>“<em>${esc(site.brand.proverb)}</em>”</h2>
          <p class="lede">${esc(site.brand.proverbTranslation)} In software, that means respecting what already works in your organisation before replacing it.</p>
        </div>
      </div>
      <div class="cards-2">
        <article class="info-card">
          <span class="card-num">01 · BACKWARD-TURNED HEAD</span>
          <h3>Honour Existing Wisdom</h3>
          <p>Before writing code, we look at the paper books, WhatsApp workflows, and human habits that already keep your business running.</p>
        </article>
        <article class="info-card">
          <span class="card-num">02 · THE GOLDEN EGG</span>
          <h3>Preserve Core Value</h3>
          <p>We keep what gives your brand or operation its soul—and remove the repetitive friction slowing people down.</p>
        </article>
        <article class="info-card">
          <span class="card-num">03 · FORWARD-FACING FEET</span>
          <h3>Ship Modern Craft</h3>
          <p>Clean, accessible interfaces backed by modern frameworks, automated tests, and maintainable architecture.</p>
        </article>
        <article class="info-card">
          <span class="card-num">04 · ROOTED IN THE SOIL</span>
          <h3>Built for Real Conditions</h3>
          <p>Designed for mobile screens, tight data budgets, intermittent connectivity, and strict privacy responsibility.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="section section-stone">
    <div class="container">
      <div class="director-spotlight">
        <div class="director-badge-card">
          <div class="director-monogram" aria-hidden="true">NT</div>
          <p class="eyebrow" style="margin-bottom:0.35rem;">Leadership</p>
          <h2 style="font-size:1.75rem;">${esc(site.leadership.name)}</h2>
          <dl class="director-facts">
            <div><dt>Title</dt><dd>${esc(site.leadership.role)}</dd></div>
            <div><dt>Qualification</dt><dd>${esc(site.leadership.education)}</dd></div>
          </dl>
        </div>
        <div>
          <p class="eyebrow">Executive Director</p>
          <h2>Single-point accountability from <em>first sketch to launch</em></h2>
          <p>${esc(site.leadership.bioFull)}</p>
          <div class="button-row">
            <a class="button" href="ntula-otto-thoso.html">Read Full Executive Director Profile →</a>
            <a class="button button-ghost" href="work.html">See All 14 Projects</a>
          </div>
        </div>
      </div>
    </div>
  </section>
`;

const ntulaBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / <a href="about.html">About</a> / ${esc(site.leadership.name)}</p>
      <p class="eyebrow">Executive Director Profile</p>
      <h1>Ntula Otto <em>Thoso</em></h1>
      <p style="font-weight:700;color:var(--gold-bright);margin-bottom:0.9rem;">${esc(site.leadership.subtitle)}</p>
      <p class="lede">${esc(site.leadership.bioFull)}</p>
      <div class="button-row">
        <a class="button" href="contact.html">Discuss Your Project With Ntula →</a>
        <a class="button button-ghost" href="skills.html">Inspect Skills Matrix</a>
      </div>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="director-spotlight">
        <div class="director-badge-card">
          <p class="eyebrow">At a Glance</p>
          <dl class="director-facts" style="margin-top:0.5rem;">
            <div><dt>Leadership Title</dt><dd>${esc(site.leadership.role)}</dd></div>
            <div><dt>Qualification</dt><dd>${esc(site.leadership.education)}</dd></div>
            <div><dt>Engineering Lens</dt><dd>Systems analysis, web &amp; mobile engineering, data workflows</dd></div>
            <div><dt>Educational Practice</dt><dd>Diagnostic assessment, TVET &amp; NSC curriculum tooling</dd></div>
          </dl>
        </div>
        <div>
          <p class="eyebrow">How I Work</p>
          <h2>Technology should strengthen <em>human judgement</em></h2>
          <blockquote class="director-quote">“${esc(site.leadership.quote)}”</blockquote>
          <p>Whether I am sitting with a small business owner planning their first storefront or designing a role-controlled operations platform, I start by listening to the people who will live with the software every day. The goal is never to impress with complexity—it is to leave you with something clear, reliable, and genuinely yours.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Core Capabilities</p>
          <h2>Six disciplines brought to <em>every engagement</em></h2>
        </div>
      </div>
      <div class="cards-3">
        <article class="info-card"><span class="card-num">01</span><h3>Systems Analysis</h3><p>Connects everyday business goals with clear workflows, user journeys, and practical boundaries.</p></article>
        <article class="info-card"><span class="card-num">02</span><h3>Full-Stack Web &amp; Mobile</h3><p>Builds responsive sites, React/Next.js/Angular apps, PWAs, and native Android foundations.</p></article>
        <article class="info-card"><span class="card-num">03</span><h3>Data &amp; Automation</h3><p>Replaces manual spreadsheet friction with structured databases, dashboards, and Python/Excel automation.</p></article>
        <article class="info-card"><span class="card-num">04</span><h3>Diagnostic EdTech</h3><p>Creates practice labs, lecturer gates, and step-by-step feedback engines aligned to real syllabi.</p></article>
        <article class="info-card"><span class="card-num">05</span><h3>Security &amp; Privacy</h3><p>Designs role separation, AES-256-GCM encryption, and POPIA-aware boundaries from day one.</p></article>
        <article class="info-card"><span class="card-num">06</span><h3>Plain-Language Teaching</h3><p>Translates complex technical options into honest, clear decisions clients can actually weigh.</p></article>
      </div>
    </div>
  </section>

  <section class="section section-stone">
    <div class="container">
      <div class="section-header">
        <div class="section-header-copy">
          <p class="eyebrow">Working Method</p>
          <h2>Understand → Structure → Build → <em>Review</em></h2>
        </div>
        <a class="button" href="work.html">See All 14 Built Systems →</a>
      </div>
      <div class="cards-2">
        <article class="info-card"><span class="card-num">STEP 01</span><h3>Understand</h3><p>Clarify the real goal, the people using the tool, and the constraints on the ground.</p></article>
        <article class="info-card"><span class="card-num">STEP 02</span><h3>Structure</h3><p>Turn ideas into clear pages, data models, and milestones everyone agrees on.</p></article>
        <article class="info-card"><span class="card-num">STEP 03</span><h3>Build</h3><p>Craft accessible, tested software with clean source ownership and zero hidden traps.</p></article>
        <article class="info-card"><span class="card-num">STEP 04</span><h3>Review</h3><p>Verify on real devices, gather honest feedback, and leave clear handover documentation.</p></article>
      </div>
    </div>
  </section>
`;

const processBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Delivery Process</p>
      <p class="eyebrow">How We Work</p>
      <h1>A clear process with <em>zero surprises</em></h1>
      <p class="lede">You never have to guess what is happening or wait months to see progress. Every stage produces something concrete you can look at, test, and approve.</p>
    </div>
  </section>

  <section class="section section-light">
    <div class="container">
      <div class="cards-3">
        <article class="info-card"><span class="card-num">01 · DISCOVER</span><h3>Listen &amp; Map</h3><p>We talk through your business, customers, or workflow—no technical prep needed—and identify what actually needs to be built.</p></article>
        <article class="info-card"><span class="card-num">02 · DEFINE</span><h3>Agree on Scope</h3><p>Clear list of pages, features, timeline, and budget in plain language before development starts.</p></article>
        <article class="info-card"><span class="card-num">03 · PROTOTYPE</span><h3>See It Early</h3><p>You interact with early layouts or the trickiest workflow first so we refine direction before heavy investment.</p></article>
        <article class="info-card"><span class="card-num">04 · BUILD</span><h3>Craft &amp; Test</h3><p>Clean, accessible engineering built in small reviewable steps with automated quality checks.</p></article>
        <article class="info-card"><span class="card-num">05 · VERIFY</span><h3>Test on Real Devices</h3><p>Checked across mobile phones, laptops, slow networks, and keyboard navigation before going live.</p></article>
        <article class="info-card"><span class="card-num">06 · LAUNCH</span><h3>Handover &amp; Grow</h3><p>Smooth launch with full ownership, simple operating notes, and support whenever you want to expand.</p></article>
      </div>
      <div class="button-row" style="margin-top:2.2rem;">
        <a class="button" href="contact.html">Start With Step 01 →</a>
        <a class="button button-ghost" href="work.html">See Built Examples</a>
      </div>
    </div>
  </section>
`;

const contactBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Contact</p>
      <p class="eyebrow">Start a Conversation</p>
      <h1>Tell us what you are <em>hoping to build</em></h1>
      <p class="lede">Whether it is a simple website for your coffee shop or a custom platform for your organisation—a few friendly lines are all you need to start.</p>
    </div>
  </section>

  <section class="section section-dark">
    <div class="container contact-layout">
      <div>
        <p class="eyebrow">Direct With Ntula Otto Thoso</p>
        <h2>Choose email or <em>WhatsApp</em></h2>
        <p>This website respects your privacy and does not store form data on a server. Clicking below opens your own email app or WhatsApp with your message neatly prepared—so you stay in full control.</p>
        <div class="contact-channels">
          <a class="channel-card" href="mailto:${esc(site.brand.email)}">
            <small>Email</small>
            <strong>${esc(site.brand.email)}</strong>
          </a>
          <a class="channel-card" href="tel:${esc(site.brand.phoneHref)}">
            <small>Phone</small>
            <strong>${esc(site.brand.phone)}</strong>
          </a>
          <a class="channel-card" href="${esc(site.brand.whatsappUrl)}" target="_blank" rel="noopener noreferrer">
            <small>WhatsApp</small>
            <strong>Message Sankofa Digital ZA directly ↗</strong>
          </a>
        </div>
      </div>

      <form class="contact-form" data-enquiry-form aria-describedby="enquiry-guidance">
        <p id="enquiry-guidance" class="trust-note">
          <strong>What happens next:</strong> we read your note personally and reply with clear next steps, fit, and any simple questions—with zero pressure.
        </p>
        <div class="field"><label for="name">Your name</label><input id="name" name="name" type="text" autocomplete="name" required></div>
        <div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="organisation">Shop, business or organisation</label><input id="organisation" name="organisation" type="text" autocomplete="organization" placeholder="e.g. Cornerstone Coffee / Optional"></div>
        <div class="field">
          <label for="projectType">What are you looking for?</label>
          <select id="projectType" name="projectType" required>
            <option value="">Choose one</option>
            <option>Local business or brand website</option>
            <option>Online store &amp; bookings</option>
            <option>Team operations &amp; automation</option>
            <option>Custom app, EdTech or civic pilot</option>
            <option>Improve an existing website or system</option>
          </select>
        </div>
        <div class="field full">
          <label for="stage">Where are you right now?</label>
          <select id="stage" name="stage" required>
            <option value="">Choose one</option>
            <option>Just an idea—need friendly guidance</option>
            <option>Ready to launch a new website or store</option>
            <option>Have an existing system that needs help</option>
            <option>Have drafted requirements or pilot scope</option>
          </select>
        </div>
        <div class="field full">
          <label for="message">Tell us a little about what you need</label>
          <textarea id="message" name="message" required placeholder="Who is it for, what should visitors or staff be able to do, and what feels most important?"></textarea>
        </div>
        <div class="form-actions">
          <button class="button" type="submit">Prepare Email →</button>
          <button class="button button-ghost" type="button" data-whatsapp-enquiry>Prepare WhatsApp ↗</button>
        </div>
        <p class="form-status" data-form-status aria-live="polite"></p>
      </form>
    </div>
  </section>
`;

const privacyBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Privacy</p>
      <p class="eyebrow">Privacy Notice</p>
      <h1>How this website handles <em>information</em></h1>
      <p class="lede">Effective November 2026. Simple, transparent, and cookie-free.</p>
    </div>
  </section>
  <section class="section section-light">
    <div class="narrow legal-stack">
      <article><h2>Website operation</h2><p>This is a static informational website. It does not create user accounts, run advertising, use third-party analytics trackers, set tracking cookies, or store enquiry form submissions in a website database.</p></article>
      <article><h2>Enquiries</h2><p>The contact form prepares a message inside your own email application or WhatsApp. You decide whether to send it. Once sent, your chosen provider processes the message under its own privacy practices, and Sankofa Digital ZA uses your note solely to respond and discuss your project.</p></article>
      <article><h2>Information you may share</h2><ul><li>Your name and email address.</li><li>Your business or organisation name.</li><li>Your project goal and notes.</li></ul><p>Please do not include passwords, ID numbers, or sensitive confidential records in an initial enquiry.</p></article>
      <article><h2>Your rights &amp; contact</h2><p>You may request access, correction, or deletion of any enquiry correspondence by emailing <a class="gold-link" href="mailto:${esc(site.brand.email)}">${esc(site.brand.email)}</a>.</p></article>
    </div>
  </section>
`;

const termsBody = `
  <section class="page-hero">
    <div class="container">
      <p class="crumbs"><a href="index.html">Home</a> / Terms</p>
      <p class="eyebrow">Website Terms</p>
      <h1>Terms for using this <em>website</em></h1>
      <p class="lede">Effective November 2026. These terms apply to this public website and do not replace a written project agreement.</p>
    </div>
  </section>
  <section class="section section-light">
    <div class="narrow legal-stack">
      <article><h2>Information purpose</h2><p>This website provides general information about Sankofa Digital ZA, its services, capabilities, and selected project showcases. It is not legal, medical, financial, or emergency advice.</p></article>
      <article><h2>Portfolio descriptions</h2><p>Showcased projects distinguish live storefronts, internal platforms, controlled pilots, prototypes, and evaluation products. Descriptions reflect public-safe architecture and verified capabilities without disclosing private client data.</p></article>
      <article><h2>Project engagements</h2><p>Sending an enquiry starts a conversation and does not create a contract or reserve delivery capacity until both parties agree on a written proposal or scope.</p></article>
      <article><h2>Contact</h2><p>Questions about these terms can be sent to <a class="gold-link" href="mailto:${esc(site.brand.email)}">${esc(site.brand.email)}</a>.</p></article>
    </div>
  </section>
`;

const notFoundBody = `
  <section class="page-hero" style="min-height:70vh;display:grid;align-items:center;">
    <div class="narrow">
      <p class="eyebrow">404</p>
      <h1>That page has <em>moved</em></h1>
      <p class="lede">Return to the home page, browse our 14 showcased projects, or start a conversation directly.</p>
      <div class="button-row">
        <a class="button" href="index.html">Return Home →</a>
        <a class="button button-ghost" href="work.html">Explore Our Work</a>
        <a class="button button-ghost" href="contact.html">Contact Studio</a>
      </div>
    </div>
  </section>
`;

const teamRedirectHtml = `<!doctype html>
<html lang="en-ZA">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=ntula-otto-thoso.html">
  <meta name="theme-color" content="#080909">
  <title>Executive Director | Sankofa Digital ZA</title>
  <link rel="icon" href="assets/icons/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <main id="main" class="page-hero" style="min-height:100vh;display:grid;align-items:center;">
    <div class="narrow">
      <p class="eyebrow">Studio Leadership</p>
      <h1>Ntula Otto <em>Thoso</em> — Executive Director</h1>
      <p class="lede">Sankofa Digital ZA is led by Executive Director and Founder Ntula Otto Thoso. Redirecting you to his full profile.</p>
      <div class="button-row">
        <a class="button" href="ntula-otto-thoso.html">Open Executive Director Profile →</a>
        <a class="button button-ghost" href="index.html">Return Home</a>
      </div>
    </div>
  </main>
</body>
</html>
`;

// Write CSS & JS into dist/assets
fs.mkdirSync(path.join(distDir, 'assets', 'css'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'assets', 'js'), { recursive: true });
fs.copyFileSync(path.join(srcDir, 'styles', 'main.css'), path.join(distDir, 'assets', 'css', 'styles.css'));
fs.copyFileSync(path.join(srcDir, 'scripts', 'app.js'), path.join(distDir, 'assets', 'js', 'main.js'));

// Remove obsolete CSS and bloated original PNGs if present
const obsoleteFiles = [
  path.join(distDir, 'assets', 'css', 'ux-redesign.css'),
  path.join(distDir, 'assets', 'images', 'computer-mastery.png'),
  path.join(distDir, 'assets', 'images', 'nsc-maths.png'),
  path.join(distDir, 'assets', 'images', 'phekong.png'),
  path.join(distDir, 'assets', 'images', 'senatla-ops.png')
];
for (const file of obsoleteFiles) {
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

const pages = [
  {
    file: 'index.html',
    title: 'Sankofa Digital ZA | Warm Websites & Sovereign Software Systems',
    description: 'Led by Executive Director Ntula Otto Thoso. From welcoming neighbourhood business websites to offline-first apps, commerce, and enterprise systems.',
    activeHref: 'index.html',
    isHome: true,
    body: homeBody,
    includeDialog: true
  },
  {
    file: 'work.html',
    title: 'Our Work (14 Projects) | Sankofa Digital ZA',
    description: 'Explore 14 showcased sites and software systems across commerce, operations, education technology, civic transparency, and safety.',
    activeHref: 'work.html',
    body: workBody,
    includeDialog: true
  },
  {
    file: 'pilot-studio.html',
    title: 'Pilot Studio | Sankofa Digital ZA',
    description: 'Professional engineering portfolio, career pathways and public-safe project evidence.',
    activeHref: 'pilot-studio.html',
    body: `
      <section class="page-hero"><div class="container">
        <p class="eyebrow">Engineering portfolio · Ntula Otto Thoso</p>
        <h1>Where business problems become <em>engineered solutions.</em></h1>
        <p class="lede">Explore software engineering, business intelligence, systems analysis and technical education through documented project work.</p>
        <div class="button-row"><a class="button" href="#pathways">Explore career pathways</a><a class="button button-ghost" href="https://www.linkedin.com/in/ntula-thoso-142232137">LinkedIn profile</a></div>
      </div></section>
      <section class="section section-light" id="pathways"><div class="container">
        <h2>Professional pathways</h2>
        <div class="portfolio-pathways">
          <article><h3>Software engineering &amp; architecture</h3><p>Angular, React, TypeScript, APIs and domain boundaries.</p><a href="#operations">Enterprise operations dossier</a></article>
          <article><h3>Data &amp; business intelligence</h3><p>Python, SQL, financial modelling and analytical validation.</p><a href="#costing">Commercial intelligence dossier</a></article>
          <article><h3>Business analysis &amp; transformation</h3><p>Requirements, process mapping, approvals and evidence.</p><a href="#operations">Operational workflow dossier</a></article>
          <article><h3>Technical education &amp; ICT</h3><p>Diagnostic assessment, remediation and offline learning.</p><a href="#learning">Learning architecture dossier</a></article>
        </div>
      </div></section>
      <section class="section section-stone"><div class="container">
        <h2>Engineering dossiers</h2><p>Project documentation summarises the architecture and current scope.</p>
        <div class="portfolio-pathways">
          <article id="operations"><p class="eyebrow">Internal platform</p><h3>Senatla Ops</h3><p>Angular and Ionic workspaces → domain validation → persistence gateways → PostgreSQL authorisation and audit evidence.</p><a href="https://senatla-ops.vercel.app/landing">Public overview</a></article>
          <article id="costing"><p class="eyebrow">Repository documentation</p><h3>Commercial costing engine</h3><p>Structured parameters → Python workbook generation → dynamic financial formulas → formula audit. Client financial data excluded.</p></article>
          <article id="learning"><p class="eyebrow">Local formative practice</p><h3>ComputeLab</h3><p>Diagnostic → rubric scoring → targeted recovery → practical proof → reassessment. Shared cohort persistence remains a pilot requirement.</p></article>
          <article><p class="eyebrow">Prototype</p><h3>Water PWA</h3><p>Telemetry → map-based triage → repair evidence. Municipal production acceptance is not verified.</p></article>
        </div>
        <div class="button-row"><a class="button" href="work.html">Explore company projects</a><a class="button button-ghost" href="ntula-otto-thoso.html">Founder profile</a><a class="button button-ghost" href="design-system.html#portfolio-lab">Explore the design-system demo</a></div>
      </div></section>`
  },
  {
    file: 'design-system.html',
    title: 'Visual Template Library | Sankofa Digital ZA',
    description: 'Explore reusable React components and the engineering principles behind the Sankofa design system.',
    activeHref: 'design-system.html',
    includePortfolioLab: withPortfolioLab,
    body: `
      <section class="page-hero"><div class="container">
        <p class="eyebrow">The Engineering Paradox · Design systems</p>
        <h1>Centralise knowledge. <em>Distribute improvement.</em></h1>
        <p class="lede">React leaves many architectural conventions to the engineer. Our design system is an exercise in establishing those conventions deliberately.</p>
        <div class="button-row"><a class="button" href="https://sankofa-visual-template-library.vercel.app">Explore the interactive component library</a><a class="button button-ghost" href="pilot-studio.html">Explore professional evidence</a></div>
      </div></section>
      <section class="section section-light"><div class="container"><h2>Engineering principles</h2><div class="portfolio-pathways">
        <article><h3>Responsive by design</h3><p>Layouts should adapt to available space, not compress content into unreadable cards.</p></article>
        <article><h3>Reusable knowledge</h3><p>Shared component contracts make improvements available to consuming applications.</p></article>
        <article><h3>Project maturity</h3><p>Each case records whether the work is an internal platform, a pilot or a prototype.</p></article>
      </div></div></section>
      ${portfolioLab}`
  },
  {
    file: 'skills.html',
    title: 'Company Skills Matrix | Sankofa Digital ZA',
    description: 'Company-wide engineering and design skills matrix synthesized across all Sankofa Digital ZA projects and repositories.',
    activeHref: 'skills.html',
    body: skillsBody,
    includeDialog: true
  },
  {
    file: 'services.html',
    title: 'Services | Sankofa Digital ZA',
    description: 'Welcoming websites for local businesses, online stores with Paystack, custom team operations platforms, mobile PWAs, and EdTech.',
    activeHref: 'services.html',
    body: servicesBody
  },
  {
    file: 'about.html',
    title: 'About, Story, Vision & Mission | Sankofa Digital ZA',
    description: 'Our story, vision, mission, and Sankofa philosophy—led by Executive Director Ntula Otto Thoso.',
    activeHref: 'about.html',
    body: aboutBody
  },
  {
    file: 'ntula-otto-thoso.html',
    title: 'Ntula Otto Thoso — Executive Director | Sankofa Digital ZA',
    description: 'Profile for Ntula Otto Thoso, Executive Director and Founder of Sankofa Digital ZA.',
    activeHref: 'about.html',
    body: ntulaBody
  },
  {
    file: 'process.html',
    title: 'Delivery Process | Sankofa Digital ZA',
    description: 'Six clear steps from friendly discovery to verified launch and handover.',
    activeHref: 'services.html',
    body: processBody
  },
  {
    file: 'contact.html',
    title: 'Start a Project | Sankofa Digital ZA',
    description: 'Start a friendly conversation about your website, online store, or custom software platform via email or WhatsApp.',
    activeHref: 'contact.html',
    body: contactBody
  },
  {
    file: 'privacy.html',
    title: 'Privacy Notice | Sankofa Digital ZA',
    description: 'Privacy notice for Sankofa Digital ZA. Zero tracking cookies and zero stored enquiry data.',
    activeHref: '',
    body: privacyBody
  },
  {
    file: 'terms.html',
    title: 'Website Terms | Sankofa Digital ZA',
    description: 'Website terms for Sankofa Digital ZA.',
    activeHref: '',
    body: termsBody
  },
  {
    file: '404.html',
    title: 'Page Not Found | Sankofa Digital ZA',
    description: 'Page not found on Sankofa Digital ZA.',
    activeHref: '',
    body: notFoundBody
  }
];

for (const page of pages) {
  const html = wrapPage(page);
  const output = ['pilot-studio.html', 'design-system.html'].includes(page.file)
    ? html.replace(/[ \t]+$/gm, '')
    : html;
  fs.writeFileSync(path.join(distDir, page.file), output, 'utf8');
}
fs.writeFileSync(path.join(distDir, 'team.html'), teamRedirectHtml, 'utf8');

// Update sitemap.xml
const sitemapUrls = [
  '',
  'work.html',
  'pilot-studio.html',
  'design-system.html',
  'skills.html',
  'services.html',
  'about.html',
  'ntula-otto-thoso.html',
  'process.html',
  'contact.html',
  'privacy.html',
  'terms.html'
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>https://sankofa-digital-za.vercel.app/${u}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Built ${pages.length + 1} HTML pages, assets, and sitemap into dist/.`);
