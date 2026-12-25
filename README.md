# Save USA — Data-Driven Policy & Causal Analysis Platform

A zero-build, data-driven bilingual (`EN / 中文`) static web app with Light/Dark theme switching, hosted on **GitHub Pages**:

- **Live Hub:** https://colorblindusa.github.io/saveusa/

### Standalone Audits & Interactive Calculator (7)

- **The Broken Merit Pipeline — Congress, Obama-Era OCR, HS Inflation & Post-SFFA (1990–2026):** https://colorblindusa.github.io/saveusa/education-pipeline-audit.html
- **US–China Talent & Education Race — 1999 Expansion, PISA 2025, STEM PhDs & Jensen Huang (1998–2026):** https://colorblindusa.github.io/saveusa/global-talent-race-audit.html
- **Driving Out the Best Minds — Scholar Witch-Hunts, Princeton PhD ICE Arrest & Congress (2015–2026):** https://colorblindusa.github.io/saveusa/immigrant-self-defense-trap.html
- **Obama Era & Rhetoric Audit (2009–2026):** https://colorblindusa.github.io/saveusa/obama.html
- **Internal Rot & Dual Squeeze — Self-Defense Trap, Jacky Liang Dec ’26 & “City on a Hill”:** https://colorblindusa.github.io/saveusa/city-on-a-hill.html
- **“How Much Did Your Vote Cost?” — 4-Year Ledger Calculator:** https://colorblindusa.github.io/saveusa/price-of-a-vote.html
- **Medical School Admissions & Finding Qualified Doctors (2026 Audit):** https://colorblindusa.github.io/saveusa/medical-quality-audit.html

### Interactive Data Reports (12)

- **Unified Social & Moral Causal Loop:** https://colorblindusa.github.io/saveusa/unified-social-moral-causal-loop/
- **How You Funded the Murdering of Jackie Liang in NYC From Florida:** https://colorblindusa.github.io/saveusa/jackie-liang-funded-from-florida/
- **The Hidden Zero-Accountability Machine:** https://colorblindusa.github.io/saveusa/hidden-zero-accountability-machine/
- **NYC & LA Healthcare & ObamaCare Cost X-Ray:** https://colorblindusa.github.io/saveusa/nyc-la-healthcare-cost-xray/
- **Auto, Home & Shop Insurance Cost X-Ray:** https://colorblindusa.github.io/saveusa/insurance-cost-xray/
- **Power (Electric & Gas) & Water Bill X-Ray:** https://colorblindusa.github.io/saveusa/power-water-bill-xray/
- **Commute & Transit Cost X-Ray (NJ Transit & MTA):** https://colorblindusa.github.io/saveusa/commute-njtransit-mta-xray/
- **The Intergenerational Dependency Trap (Work Dignity & Zero Criticism):** https://colorblindusa.github.io/saveusa/intergenerational-dependency-trap/
- **60 Years of Warnings Ignored (1965–2026):** https://colorblindusa.github.io/saveusa/sixty-year-dependency-history/
- **The Ideological Shield (Political Correctness, Sowell & Constitution):** https://colorblindusa.github.io/saveusa/ideological-shield-disparities/
- **White Guilt & the Erosion of Colorblind Law (1965–2026):** https://colorblindusa.github.io/saveusa/white-guilt-colorblind-constitution/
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
- **`scripts/sync-seo.mjs`** — Regenerates `index.html`, `<slug>/index.html`, `sitemap.xml`, `llms.txt`, and `llms-full.txt` from `data/` + `STANDALONE_PAGES`.
- **`scripts/validate-data.mjs`** — Pre-deploy CI validator checking JSON schemas, `sourceIds` integrity, and 100% `EN / 中文` parity.

## Adding a New Report

1. Add any new citations to `data/shared/sources.json`.
2. Create `data/reports/<new-slug>.json` composing any supported section types.
3. Register it in `data/registry.json` (and run `node scripts/sync-seo.mjs` to generate/refresh its `<new-slug>/index.html`, `sitemap.xml`, `llms.txt`, and `llms-full.txt`).
4. Validate locally:
   ```bash
   node scripts/sync-seo.mjs
   node scripts/validate-data.mjs
   node scripts/sync-seo.mjs --check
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
