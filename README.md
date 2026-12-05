# Sankofa Digital ZA Website

Multi-page static business website for **Sankofa Digital ZA**, led by Executive Director **Ntula Otto Thoso**.

## Structure

- `src/data/site.json`, `src/data/projects.json`, `src/data/skills.json` — Structured studio content, 14 showcased builds across accessible repositories, and company-wide skills matrix.
- `src/styles/main.css` & `src/scripts/app.js` — Responsive warm obsidian & cream design system and accessible interactive controls.
- `scripts/build-site.mjs` — Compiles the static site cleanly into `dist/`.
- `scripts/validate-site.mjs` — Validates HTML landmarks, links, assets, project/skill counts, and content boundaries across `dist/`.
- `dist/` — Static build output served by Vercel (`vercel.json`) and `.openai/hosting.json`.

## Build & Verify

```sh
node scripts/build-site.mjs
node scripts/validate-site.mjs
```

The deployment command in `vercel.json` builds the design-system lab before
rendering and validating the site. The lab build fetches a pinned Visual
Template Library commit, installs from its lockfile, and consumes the packed
`@sankofa/ui` entry points. Vercel serves only `dist/`. The static build above
also supports offline editing and renders the project evidence as plain HTML.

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
