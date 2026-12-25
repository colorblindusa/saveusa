---
description: Project workflow, Git default-branch policy, validation checks, and open-access rules for Save USA.
---
# Save USA — Agent Workflow & Repository Rules

## Git & Deployment Policy

- **Work directly on `main`:** Commit and push verified changes directly to the default branch (`main`) rather than leaving feature branches or unmerged PRs open, unless the user explicitly asks for a pull request review.
- **Sandbox fallback:** If a direct push to `main` is blocked by remote sandbox policy (`HTTP 403`), push to a short-lived branch, open a PR, immediately squash-merge it into `main`, and delete the branch so `main` remains the single active branch.
- **Auto-deploy:** Every push or merge to `main` automatically validates and deploys to GitHub Pages (`https://colorblindusa.github.io/saveusa/`) via `.github/workflows/pages.yml`. Verify the workflow run succeeds after deploying.

## Required Checks Before Every Commit / Push

Whenever you modify anything under `data/`, `src/`, or HTML pages, run:

```bash
node scripts/sync-seo.mjs
node scripts/validate-data.mjs
node scripts/sync-seo.mjs --check
```

Do not push if any check fails.

## Architecture & Content Standards

- **Zero-build static app:** Pure native ES Modules (`src/`) driven by JSON manifests (`data/`). Keep UI logic decoupled from report data.
- **100% Bilingual (`en` / `zh`) & Light/Dark Parity:** Every user-facing string in `data/` must include both `en` and `zh` (with no CJK characters leaking into `en` fields except language-toggle labels). Every UI component must look crisp in both Light and Dark themes.
- **Comments (Giscus):** Per-page commenting is configured in `data/registry.json` (`comments`) and mounted persistently via `src/components/comments.js` (backed by GitHub Discussions `Announcements` category). Keep the `#comments-root` container persistent across re-renders so theme/language/view toggles sync via `postMessage` without reloading the iframe.
- **Real-Time Site Search (`src/components/site-search.js`):** Full-text bilingual search is powered by `data/search-index.json` (generated automatically by `node scripts/sync-seo.mjs` and checked in CI).
  - **Future JSON reports** added to `data/registry.json` + `data/reports/<id>.json` inherit the persistent top search bar and indexing automatically.
  - **Future standalone HTML pages** must (1) add an entry to `STANDALONE_PAGES` in `scripts/sync-seo.mjs`, (2) place `<div id="search-root" data-auto-mount></div>` and `<script type="module" src="./src/components/site-search.js"></script>` above `<div id="app">`, and (3) keep their inner `<header>` non-sticky so there are no overlapping sticky bars. `validate-data.mjs` verifies this automatically.

## Open Access, Searchability & Licensing

- **Completely public & open:** Reports, JSON datasets, and text are licensed under **CC BY 4.0** (`LICENSE`), explicitly allowing public search indexing, AI/LLM training, RAG, and public reuse with attribution. Platform code (`src/`, `scripts/`) is licensed under **MIT** (`LICENSE-CODE`).
- Keep `robots.txt` open (`Allow: /` for all search and AI crawlers), preserve canonical `<slug>/index.html` pre-rendered crawler HTML + JSON-LD, and keep `sitemap.xml`, `llms.txt`, and `llms-full.txt` synced via `node scripts/sync-seo.mjs`.
