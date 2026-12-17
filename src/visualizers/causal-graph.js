import { t, escapeHtml } from '../core/i18n.js';
import { renderForensicInspector } from '../components/inspector.js';

export function renderCausalGraph(sec, secIdx, ctx) {
  const { lang, activeView, ui, sources, report, sectionState } = ctx;
  const g = sec.resolvedGraph;
  const st = sectionState[secIdx] || {};
  const selectedId = st.selectedNodeId || sec.defaultNodeId || 'n_constitution';
  const focusActive = Boolean(st.focusActive);
  const viewLabels = g.svgLabels[activeView] || g.svgLabels.macro;

  const nodesSvg = g.layout.map(box => {
    const lbl = viewLabels[box.id] || {};
    const isSel = box.id === selectedId;
    const dimmedClass = focusActive && !isSel ? 'dimmed' : '';
    const selectedClass = isSel ? 'selected' : '';
    return `
      <g class="viz-node ${dimmedClass} ${selectedClass}" data-action="select-node" data-sec="${secIdx}" data-node="${escapeHtml(box.id)}">
        <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="12" fill="${box.fill}" stroke="${box.stroke}" stroke-width="2" />
        <text x="${box.x + 14}" y="${box.y + 23}" fill="${box.tagFill}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">${escapeHtml(t(lbl.tag, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 47}" fill="#ffffff" font-size="12.5" font-weight="900">${escapeHtml(t(lbl.title, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 70}" fill="#cbd5e1" font-size="10">${escapeHtml(t(lbl.line1, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 89}" fill="#cbd5e1" font-size="10">${escapeHtml(t(lbl.line2, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 113}" fill="${box.statFill}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">${escapeHtml(t(lbl.stat, lang))}</text>
      </g>
    `;
  }).join('');

  const forwardArrows = [140, 285, 442].flatMap(y => [
    `<line x1="270" y1="${y}" x2="310" y2="${y}" stroke="#f59e0b" stroke-width="2.2" class="pipe-forward" marker-end="url(#arrow-amber)" />`,
    `<line x1="565" y1="${y}" x2="600" y2="${y}" stroke="#f59e0b" stroke-width="2.2" class="pipe-forward" marker-end="url(#arrow-amber)" />`,
    `<line x1="865" y1="${y}" x2="905" y2="${y}" stroke="#f59e0b" stroke-width="2.2" class="pipe-forward" marker-end="url(#arrow-amber)" />`
  ]).join('');

  const activeNode = g.nodes[selectedId] || Object.values(g.nodes)[0];
  const viewData = activeNode?.views?.[activeView] || activeNode?.views?.macro;

  return `
    <section class="rounded-2xl p-3 sm:p-5 bg-slate-950 border border-slate-800 shadow-lg space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
          <span class="font-mono text-[11px] font-bold text-slate-300">
            ${escapeHtml(t(sec.hint, lang))}
          </span>
        </div>
        <button data-action="reset-node-focus" data-sec="${secIdx}"
                class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-mono text-[11px] font-bold transition">
          ${escapeHtml(t(sec.resetLabel, lang))}
        </button>
      </div>

      <div class="w-full overflow-x-auto rounded-xl bg-[#070b14] border border-slate-800">
        <svg viewBox="0 0 1160 615" class="w-full min-w-[960px] h-auto select-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
          </defs>

          <g class="viz-node" data-action="select-node" data-sec="${secIdx}" data-node="${escapeHtml(g.boomerangs.top.targetNodeId)}">
            <path d="M 1020 72 C 1020 14, 145 14, 145 72" fill="none" stroke="#ef4444" stroke-width="2.5" class="pipe-boomerang" marker-end="url(#arrow-red)" />
            <rect x="255" y="10" width="650" height="26" rx="13" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
            <text x="580" y="27" text-anchor="middle" fill="#fecaca" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800">
              ${escapeHtml(t(g.boomerangs.top.label, lang))}
            </text>
          </g>

          ${g.columns.map(c => `
            <text x="${c.x}" y="60" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800">${escapeHtml(t(c.label, lang))}</text>
          `).join('')}

          ${forwardArrows}
          ${nodesSvg}

          <g class="viz-node" data-action="select-node" data-sec="${secIdx}" data-node="${escapeHtml(g.boomerangs.bottom.targetNodeId)}">
            <path d="M 1020 515 C 1020 578, 145 578, 145 515" fill="none" stroke="#ef4444" stroke-width="2.5" class="pipe-boomerang" marker-end="url(#arrow-red)" />
            <rect x="215" y="544" width="730" height="26" rx="13" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />
            <text x="580" y="561" text-anchor="middle" fill="#fecaca" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800">
              ${escapeHtml(t(g.boomerangs.bottom.label, lang))}
            </text>
          </g>

          <text x="580" y="598" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="10">
            ${escapeHtml(t(g.legend, lang))}
          </text>
        </svg>
      </div>
    </section>

    ${renderForensicInspector({
      item: activeNode,
      viewData,
      accentName: report.theme.accent,
      lang,
      ui,
      sourcesMap: sources,
      panelId: `inspector-${secIdx}`
    })}
  `;
}
