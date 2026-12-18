# Save USA — Data-Driven Policy & Causal Analysis Platform

A zero-build, data-driven bilingual (`EN / 中文`) static web app with Light/Dark theme switching, hosted on **GitHub Pages**:

- **Live Hub:** https://colorblindusa.github.io/saveusa/
- **Unified Social & Moral Causal Loop:** https://colorblindusa.github.io/saveusa/unified-social-moral-causal-loop/
- **How You Funded the Murdering of Jackie Liang in NYC From Florida:** https://colorblindusa.github.io/saveusa/jackie-liang-funded-from-florida/
- **NYC & LA Healthcare & ObamaCare Cost X-Ray:** https://colorblindusa.github.io/saveusa/nyc-la-healthcare-cost-xray/
- **Auto, Home & Shop Insurance Cost X-Ray:** https://colorblindusa.github.io/saveusa/insurance-cost-xray/
- **Power (Electric & Gas) & Water Bill X-Ray:** https://colorblindusa.github.io/saveusa/power-water-bill-xray/
- **Commute & Transit Cost X-Ray (NJ Transit & MTA):** https://colorblindusa.github.io/saveusa/commute-njtransit-mta-xray/
- **The Intergenerational Dependency Trap (Work Dignity & Zero Criticism):** https://colorblindusa.github.io/saveusa/intergenerational-dependency-trap/
- **The Ideological Shield (Political Correctness, Sowell & Constitution):** https://colorblindusa.github.io/saveusa/ideological-shield-disparities/
- **Exposing Who Actually Profits ("Fair Share", 6 Beneficiaries & Iron Triangles):** https://colorblindusa.github.io/saveusa/fair-share-unconstitutional/

## Architecture (Code & Data Separated)

- **`data/`** — Pure JSON single source of truth (zero UI code):
  - `data/registry.json` — Master report index driving the hub page and top navigation switcher.
  - `data/shared/sources.json` — Canonical registry of primary government/audit citation URLs referenced by `sourceIds`.
  - `data/shared/ui.json`, `causal-nodes.json`, `causal-roles.json` — Reusable shared UI copy, causal graph nodes, and role models.
  - `data/reports/<slug>.json` — Declarative report manifests composed of reusable typed sections (`hero`, `trend-ledger`, `causal-graph`, `radial-xray`, `comparison-tracks`, `pipeline-tabs`, `slogan-auditor`, `role-voter-sim`, `funding-share`, `healthcare-calc`, `multi-round-voter`, `fair-share-calc`, `quiz`, `causal-bridge`).
- **`src/`** — Zero-build native ES Modules:
  - `src/core/` — Universal `{ en, zh }` i18n, Light/Dark theme tokens (`prefers-color-scheme` + `localStorage`), and data loader resolving `extends` and `sourceIds`.
  - `src/components/`, `src/visualizers/`, `src/calculators/` — Reusable UI components, SVG visualizers, and pure calculation models.
  - `src/app/` — Hub (`hub.js`) and Report (`report.js`) controllers.
- **`scripts/validate-data.mjs`** — Pre-deploy CI validator checking JSON schemas, `sourceIds` integrity, and 100% `EN / 中文` parity.

## Adding a New Report

1. Add any new citations to `data/shared/sources.json`.
2. Create `data/reports/<new-slug>.json` composing any supported section types.
3. Register it in `data/registry.json` (and run `node scripts/sync-seo.mjs` to generate/refresh its `<new-slug>/index.html`, `sitemap.xml`, `llms.txt`, and `llms-full.txt`).
4. Validate locally:
   ```bash
   node scripts/sync-seo.mjs
   node scripts/validate-data.mjs
   ```

## Open Access, Search, AI Training & Licensing

This project is **completely public, open, and searchable**:

- **Reports, Data & Text (`data/`, `llms.txt`, `llms-full.txt`, HTML content):** Licensed under **[Creative Commons Attribution 4.0 International (CC BY 4.0)](./LICENSE)**.
  - **Public search indexing** (`robots.txt`, `sitemap.xml`, JSON-LD, pre-rendered crawler HTML) is explicitly allowed and encouraged.
  - **AI / LLM training, fine-tuning, RAG, and summarization** are explicitly allowed (see [`llms.txt`](https://colorblindusa.github.io/saveusa/llms.txt) and [`llms-full.txt`](https://colorblindusa.github.io/saveusa/llms-full.txt)).
  - **Public reuse, journalism, research, translation, and derivative works** are free and open with attribution (`Save USA — https://colorblindusa.github.io/saveusa/`, or see [`CITATION.cff`](./CITATION.cff)).
- **Platform Source Code (`src/`, `scripts/`):** Licensed under the **[MIT License](./LICENSE-CODE)**.

## Local Preview

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.
