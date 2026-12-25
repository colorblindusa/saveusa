#!/usr/bin/env node
/**
 * Data integrity & bilingual parity validator for Save USA.
 * Runs locally (`node scripts/validate-data.mjs`) and in CI before GitHub Pages deploy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'data');

const ALLOWED_SECTION_TYPES = new Set([
  'hero',
  'trend-ledger',
  'causal-graph',
  'radial-xray',
  'comparison-tracks',
  'pipeline-tabs',
  'slogan-auditor',
  'role-voter-sim',
  'healthcare-calc',
  'fair-share-calc',
  'multi-round-voter',
  'quiz',
  'causal-bridge'
]);

const ALLOWED_ACCENTS = new Set(['blue', 'amber', 'rose', 'red', 'emerald', 'purple', 'cyan', 'indigo', 'orange']);
const CJK_RE = /[\u4e00-\u9fff]/;

const errors = [];
const stats = {
  filesChecked: 0,
  localizedStrings: 0,
  localizedLists: 0,
  sourceRefsChecked: 0
};

function fail(msg) {
  errors.push(msg);
}

function readJson(relPath) {
  const full = path.join(DATA_DIR, relPath);
  if (!fs.existsSync(full)) {
    fail(`Missing required data file: data/${relPath}`);
    return null;
  }
  try {
    stats.filesChecked += 1;
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (err) {
    fail(`Invalid JSON in data/${relPath}: ${err.message}`);
    return null;
  }
}

function checkLocalizedTree(node, ctx, sources) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((item, i) => checkLocalizedTree(item, `${ctx}[${i}]`, sources));
    return;
  }

  const keys = Object.keys(node);
  if (keys.length === 0) {
    fail(`${ctx} is an empty object {}`);
    return;
  }
  const isLocalizedObj = keys.length === 2 && keys.includes('en') && keys.includes('zh');
  if (isLocalizedObj) {
    const { en, zh } = node;
    if (typeof en === 'string' && typeof zh === 'string') {
      stats.localizedStrings += 1;
      if (!en.trim()) fail(`${ctx}.en is empty`);
      if (!zh.trim()) fail(`${ctx}.zh is empty`);
      if (CJK_RE.test(en) && !ctx.endsWith('langToggle') && !en.includes('(EN / 中文)')) {
        fail(`${ctx}.en contains CJK characters: "${en.slice(0, 80)}"`);
      }
      return;
    }
    if (Array.isArray(en) && Array.isArray(zh)) {
      stats.localizedLists += 1;
      if (en.length === 0) fail(`${ctx}.en array is empty`);
      if (en.length !== zh.length) {
        fail(`${ctx} array length mismatch: en(${en.length}) !== zh(${zh.length})`);
      }
      en.forEach((s, idx) => {
        if (typeof s !== 'string' || !s.trim()) fail(`${ctx}.en[${idx}] is empty`);
        else if (CJK_RE.test(s)) fail(`${ctx}.en[${idx}] contains CJK characters: "${s.slice(0, 80)}"`);
      });
      zh.forEach((s, idx) => {
        if (typeof s !== 'string' || !s.trim()) fail(`${ctx}.zh[${idx}] is empty`);
      });
      return;
    }
    fail(`${ctx} has mismatched {en, zh} value types`);
    return;
  }

  for (const [k, v] of Object.entries(node)) {
    if (k === 'sourceIds') {
      if (!Array.isArray(v)) {
        fail(`${ctx}.sourceIds must be an array`);
      } else {
        v.forEach((sid, idx) => {
          stats.sourceRefsChecked += 1;
          if (!sources[sid]) fail(`${ctx}.sourceIds[${idx}] unknown sourceId "${sid}"`);
        });
      }
      continue;
    }
    if (k === 'extends' || k === 'extendsRoles') {
      const refPath = path.join(DATA_DIR, `${v}.json`);
      if (!fs.existsSync(refPath)) fail(`${ctx}.${k} target does not exist: data/${v}.json`);
      continue;
    }
    checkLocalizedTree(v, `${ctx}.${k}`, sources);
  }
}

// 1. Validate canonical sources
const sources = readJson('shared/sources.json') || {};
for (const [id, s] of Object.entries(sources)) {
  if (!s.label || typeof s.label !== 'string') fail(`sources.${id}.label missing`);
  if (!s.url || !/^https?:\/\//.test(s.url)) fail(`sources.${id}.url invalid: "${s.url}"`);
}

// 2. Validate shared files
const ui = readJson('shared/ui.json');
if (ui) checkLocalizedTree(ui, 'shared/ui', sources);

const sharedNodes = readJson('shared/causal-nodes.json');
if (sharedNodes) checkLocalizedTree(sharedNodes, 'shared/causal-nodes', sources);

const sharedRoles = readJson('shared/causal-roles.json');
if (sharedRoles) checkLocalizedTree(sharedRoles, 'shared/causal-roles', sources);

// 3. Validate registry and every registered report
const registry = readJson('registry.json');
if (registry) {
  checkLocalizedTree(registry, 'registry', sources);
  if (!Array.isArray(registry.reports) || registry.reports.length === 0) {
    fail('registry.reports must be a non-empty array');
  } else {
    const seenIds = new Set();
    for (const entry of registry.reports) {
      if (seenIds.has(entry.id)) fail(`Duplicate report id in registry: ${entry.id}`);
      seenIds.add(entry.id);
      if (!ALLOWED_ACCENTS.has(entry.accent)) {
        fail(`registry.reports[${entry.id}].accent invalid: "${entry.accent}"`);
      }
      const report = readJson(`reports/${entry.id}.json`);
      if (!report) continue;
      if (report.id !== entry.id) {
        fail(`Report id mismatch: registry="${entry.id}" vs report="${report.id}"`);
      }
      if (!report.theme || !ALLOWED_ACCENTS.has(report.theme.accent)) {
        fail(`reports/${entry.id}.theme.accent invalid`);
      }
      if (!Array.isArray(report.sections) || report.sections.length === 0) {
        fail(`reports/${entry.id}.sections must be a non-empty array`);
      } else {
        report.sections.forEach((sec, idx) => {
          if (!ALLOWED_SECTION_TYPES.has(sec.type)) {
            fail(`reports/${entry.id}.sections[${idx}].type unknown: "${sec.type}"`);
          }
          if (sec.type === 'causal-bridge') {
            if (!registry.reports.some(r => r.id === sec.targetReportId)) {
              fail(`reports/${entry.id}.sections[${idx}].targetReportId unknown: "${sec.targetReportId}"`);
            }
          }
          if (sec.type === 'radial-xray') {
            if (!Array.isArray(sec.geometry) || sec.geometry.length === 0) {
              fail(`reports/${entry.id}.sections[${idx}].geometry must be a non-empty array`);
            } else {
              for (const g of sec.geometry) {
                const ray = sec.rays?.[g.id];
                if (!ray) fail(`reports/${entry.id}.sections[${idx}].rays.${g.id} missing`);
                else if (!ray.svgLabel?.tag || !ray.svgLabel?.title) {
                  fail(`reports/${entry.id}.sections[${idx}].rays.${g.id}.svgLabel incomplete`);
                }
              }
            }
          }
          if (sec.type === 'pipeline-tabs') {
            if (!Array.isArray(sec.tabs) || sec.tabs.length === 0) {
              fail(`reports/${entry.id}.sections[${idx}].tabs must be a non-empty array`);
            } else {
              sec.tabs.forEach((tab, tIdx) => {
                if (!Array.isArray(tab.steps) || tab.steps.length === 0) {
                  fail(`reports/${entry.id}.sections[${idx}].tabs[${tIdx}].steps must be a non-empty array`);
                }
              });
            }
          }
        });
      }
      checkLocalizedTree(report, `reports/${entry.id}`, sources);
    }
  }
}

// 4. Validate required open-access, licensing & crawlability files
for (const reqFile of ['LICENSE', 'LICENSE-CODE', 'CITATION.cff', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'data/search-index.json']) {
  if (!fs.existsSync(path.join(ROOT, reqFile))) {
    fail(`Missing required public/SEO/license file: ${reqFile}`);
  }
}

// 5. Validate generated search index covers all reports and standalone pages mount search
const searchIndex = readJson('search-index.json');
if (searchIndex) {
  if (!Array.isArray(searchIndex.pages) || searchIndex.pages.length === 0) {
    fail('data/search-index.json pages must be a non-empty array');
  } else {
    const indexedIds = new Set(searchIndex.pages.map(p => p.id));
    if (registry?.reports) {
      for (const entry of registry.reports) {
        if (!indexedIds.has(entry.id)) {
          fail(`data/search-index.json missing report "${entry.id}" (run: node scripts/sync-seo.mjs)`);
        }
      }
    }
    for (const p of searchIndex.pages) {
      if (!p.path || !p.titleEn || !p.titleZh) {
        fail(`data/search-index.json entry "${p.id}" missing path/titleEn/titleZh`);
      }
      if (p.type !== 'report') {
        const htmlPath = path.join(ROOT, p.path);
        if (!fs.existsSync(htmlPath)) {
          fail(`Standalone page listed in search-index.json does not exist: ${p.path}`);
        } else {
          const html = fs.readFileSync(htmlPath, 'utf8');
          if (!html.includes('site-search.js') || !html.includes('data-auto-mount')) {
            fail(`Standalone page ${p.path} is missing the top search bar (<div id="search-root" data-auto-mount></div> + site-search.js)`);
          }
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ Data validation failed with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `✅ Data validation passed! Checked ${stats.filesChecked} JSON files, ` +
  `${stats.localizedStrings} bilingual strings, ${stats.localizedLists} bilingual lists, ` +
  `${Object.keys(sources).length} canonical sources (${stats.sourceRefsChecked} refs verified).`
);
