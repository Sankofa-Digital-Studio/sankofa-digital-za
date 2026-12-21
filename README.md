# Sankofa Digital ZA Website

Multi-page static business website for **Sankofa Digital ZA**, led by Executive Director **Ntula Otto Thoso**.

## Structure

- `src/data/site.json`, `src/data/projects.json`, `src/data/skills.json`, `src/data/portfolio-evidence.json` — Structured studio content, 14 showcased builds across accessible repositories, portfolio maturity evidence, and company-wide skills matrix.
- `src/portfolio-lab.jsx` — React 19 interactive showcase applied on `design-system.html`, consuming **5 reusable components** from `@sankofa/ui` (`Button`, `FilterToolbar`, `StatusBadge`, `WorkflowSystemMap`, `DirectContactPanel`) with direct deep-links (`/?component=<id>`) into [https://sankofa-visual-template-library.vercel.app](https://sankofa-visual-template-library.vercel.app).
- `src/styles/main.css` & `src/scripts/app.js` — Responsive warm obsidian & cream design system, integrated `@sankofa/ui` lab styles, and accessible interactive controls.
- `scripts/build-portfolio-lab.mjs` — Fetches the pinned Visual Template Library v1.1.0 release commit (`3e446b5f3e4b08c9a70670ba64e29308bd73ef28`), verifies and packs private `@sankofa/ui@0.2.0`, and compiles `dist/assets/js/portfolio-lab.js` + `dist/assets/css/portfolio-lab.css`.
- `scripts/build-site.mjs` — Compiles the multi-page static site into `dist/` (pass `--with-portfolio-lab` to mount the interactive `@sankofa/ui` demo).
- `scripts/validate-site.mjs` — Validates HTML landmarks, links, assets, project/skill counts, direct template-library links, and bundled `@sankofa/ui` component markers across `dist/` (pass `--require-portfolio-lab` in production checks).
- `dist/` — Static build output served by Vercel (`vercel.json`) and `.openai/hosting.json`.

## Live Links & Design System Integration

- **Website Production URL**: [https://sankofa-digital-za.vercel.app](https://sankofa-digital-za.vercel.app)
- **Design System Route**: [https://sankofa-digital-za.vercel.app/design-system.html](https://sankofa-digital-za.vercel.app/design-system.html)
- **Sankofa Visual Template Library PWA**: [https://sankofa-visual-template-library.vercel.app](https://sankofa-visual-template-library.vercel.app)

Applied components on `design-system.html`:

| Component (`@sankofa/ui`) | Site Customization | Direct Library Deep Link |
| --- | --- | --- |
| `Button` | Maturity filter toggles, reset action, and library CTA | `/?component=button` |
| `FilterToolbar` | Keyword search + maturity dropdown + live `resultCount` | `/?component=filter-toolbar` |
| `StatusBadge` | Project maturity pills across evidence cards | `/?component=status-badge` |
| `WorkflowSystemMap` | 3-stage Sankofa studio flow (`Understand` → `Compose` → `Handover`) | `/?component=workflow-system-map` |
| `DirectContactPanel` | Privacy-first email (`sankofa.digital.studios@gmail.com`) & WhatsApp (`+27754654865`) panel | `/?component=direct-contact-panel` |

## Build & Verify

```sh
# Offline / fallback static build only
node scripts/build-site.mjs
node scripts/validate-site.mjs

# Full production build with @sankofa/ui portfolio lab
node scripts/build-portfolio-lab.mjs
node scripts/build-site.mjs --with-portfolio-lab
node scripts/validate-site.mjs --require-portfolio-lab
```

The deployment command in `vercel.json` builds the design-system lab before rendering and validating the site. The pinned release uses Vite 8 and supports Node 24.15+ (24.x) or 26+. The archive is built privately in a temporary directory, verified against the expected three files, and removed afterwards; only the website’s compiled JS/CSS is emitted into `dist/`. When developing locally with a sibling clone, set `SANKOFA_LOCAL_NODE_MODULES=../sankofa-visual-template-library/node_modules`. Vercel serves only `dist/`. The static build above also supports offline editing and renders all project evidence as plain HTML fallback cards.

After the full build, run the optional local Chromium regression using the pinned library's installed `playwright-core` and an existing Chromium binary (no hosted CI or browser download):

```sh
SANKOFA_LOCAL_NODE_MODULES=../sankofa-visual-template-library/node_modules CHROMIUM_PATH=/path/to/chromium node scripts/test-portfolio-lab.mjs
```

It checks the lab interactions at 320/390/430/1363 px, all 14 routes, same-origin-only loading, no cookie or web storage writes, a synthetic intercepted enquiry, and the no-JavaScript fallback. Physical-device and hosted-preview verification remain separate release gates.

### Optional-service consent

The website is a static informational site; its contact actions open the visitor’s mail or WhatsApp client on request. The five existing shared components are retained. No analytics, advertising, optional-service SDK or consent preference storage is introduced by this upgrade. Do not mount `ConsentManager` just because it is available in the library. If optional services are introduced later, review the service inventory and privacy notice, implement a host adapter that blocks optional requests by default and supports withdrawal, and verify host-level network behavior before release. See the [release-pinned consent guidance](https://github.com/Sankofa-Digital-Studio/sankofa-visual-template-library/blob/3e446b5f3e4b08c9a70670ba64e29308bd73ef28/docs/consent.md).

## Local Preview

Serve `dist/` with a local static server:

```sh
python -m http.server 8080 --directory dist
```

## SD-01 — Baseline reconciliation (2026-12-02)

The `review/portfolio-gateway` branch already contains five commits ahead of main at inspection. It adds a design-system route and corrects the qualification wording; the generator no longer contains the literal `Verified` label. Preserve this work rather than restarting the redesign.

Main baseline: `1d3807c37cb93e223cdc5de233149fc94fecdfd7`. Dev diverged (six ahead, one behind); do not overwrite it. `review/public-portfolio` was identical to main.

### Three-pass review

- Engineering: branch comparison and source inspection completed; static generator retained pending actual shared-component integration.
- Product: existing gateway and qualification corrections identified; mobile layout and public claims require further review.
- Verification: build, browser tests, deployment and branch reconciliation remain unverified. This is an audit checkpoint, not a released version or owner sign-off.

Next: reconcile dev, validate the existing gateway patch, establish version baseline, then complete SD-02 through SD-10 with individual evidence-backed releases.
