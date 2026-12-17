// Resolves relative to this module (src/core/loader.js) -> repo root
export const REPO_ROOT_URL = new URL('../../', import.meta.url);
const DATA_ROOT_URL = new URL('../../data/', import.meta.url);

const jsonCache = new Map();

async function fetchJson(relPath) {
  if (jsonCache.has(relPath)) return jsonCache.get(relPath);
  const url = new URL(relPath, DATA_ROOT_URL);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to load data/${relPath} (HTTP ${res.status})`);
  }
  const data = await res.json();
  jsonCache.set(relPath, data);
  return data;
}

export async function loadBaseData() {
  const [registry, ui, sources] = await Promise.all([
    fetchJson('registry.json'),
    fetchJson('shared/ui.json'),
    fetchJson('shared/sources.json')
  ]);
  return { registry, ui, sources };
}

export function resolveSources(sourceIds = [], sourcesMap = {}) {
  return sourceIds
    .map(id => sourcesMap[id])
    .filter(Boolean);
}

/**
 * Loads a report JSON and resolves shared `extends` bases (causal-nodes, causal-roles)
 * cleanly without mutating cached shared objects.
 */
export async function loadReport(reportId) {
  const [base, rawReport] = await Promise.all([
    loadBaseData(),
    fetchJson(`reports/${reportId}.json`)
  ]);

  const report = structuredClone(rawReport);

  for (const sec of report.sections) {
    if (sec.extends) {
      const shared = structuredClone(await fetchJson(`${sec.extends}.json`));
      if (sec.boomerangsOverride) {
        shared.boomerangs = { ...shared.boomerangs, ...sec.boomerangsOverride };
      }
      if (sec.svgLabelOverrides) {
        for (const [viewKey, overrides] of Object.entries(sec.svgLabelOverrides)) {
          shared.svgLabels[viewKey] = { ...(shared.svgLabels[viewKey] || {}), ...overrides };
        }
      }
      if (sec.nodeOverrides) {
        shared.nodes = { ...shared.nodes, ...sec.nodeOverrides };
      }
      sec.resolvedGraph = shared;
    }

    if (sec.extendsRoles) {
      const sharedRoles = structuredClone(await fetchJson(`${sec.extendsRoles}.json`));
      const overrides = sec.roleOverrides || {};
      sec.resolvedRoles = sharedRoles.roles.map(r => (overrides[r.id] ? overrides[r.id] : r));
    }
  }

  return { ...base, report };
}
