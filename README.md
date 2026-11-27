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

## Local Preview

Serve `dist/` with a local static server:

```sh
python -m http.server 8080 --directory dist
```
