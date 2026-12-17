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
        <text x="${box.x + 14}" y="${box.y + 47}" fill="#ffffff" font-size="11.5" font-weight="900">${escapeHtml(t(lbl.title, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 71}" fill="#e2e8f0" font-size="10.2">${escapeHtml(t(lbl.line1, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 91}" fill="#e2e8f0" font-size="10.2">${escapeHtml(t(lbl.line2, lang))}</text>
        <text x="${box.x + 14}" y="${box.y + 116}" fill="${box.statFill}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800">${escapeHtml(t(lbl.stat, lang))}</text>
      </g>
    `;
  }).join('');

  const forwardArrows = [165, 315, 469].flatMap(y => [
    `<line x1="302" y1="${y}" x2="334" y2="${y}" stroke="#f59e0b" stroke-width="2.2" class="pipe-forward" marker-end="url(#arrow-amber)" />`,
    `<line x1="620" y1="${y}" x2="652" y2="${y}" stroke="#f59e0b" stroke-width="2.2" class="pipe-forward" marker-end="url(#arrow-amber)" />`,
    `<line x1="944" y1="${y}" x2="976" y2="${y}" stroke="#f59e0b" stroke-width="2.2" class="pipe-forward" marker-end="url(#arrow-amber)" />`
  ]).join('');

  const activeNode = g.nodes[selectedId] || Object.values(g.nodes)[0];
  const viewData = activeNode?.views?.[activeView] || activeNode?.views?.macro;

  return `
    <section class="rounded-2xl p-3.5 sm:p-5 bg-slate-900 dark:bg-slate-950 border border-slate-700/80 shadow-lg space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0"></span>
          <span class="font-mono text-xs font-bold text-slate-200">
            ${escapeHtml(t(sec.hint, lang))}
          </span>
        </div>
        <button data-action="reset-node-focus" data-sec="${secIdx}"
                class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-mono text-xs font-bold transition">
          ${escapeHtml(t(sec.resetLabel, lang))}
        </button>
      </div>

      <div class="w-full overflow-x-auto rounded-xl bg-[#070b14] border border-slate-800">
        <svg viewBox="0 0 1280 660" class="w-full min-w-[980px] h-auto select-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
          </defs>

          <!-- Top Boomerang Loop (clears STAGE 1..4 headers cleanly) -->
          <g class="viz-node" data-action="select-node" data-sec="${secIdx}" data-node="${escapeHtml(g.boomerangs.top.targetNodeId)}">
            <path d="M 1120 62 C 1120 14, 161 14, 161 62" fill="none" stroke="#ef4444" stroke-width="2.5" class="pipe-boomerang" marker-end="url(#arrow-red)" />
            <rect x="240" y="10" width="800" height="28" rx="14" fill="#450a0a" stroke="#ef4444" stroke-width="1.6" />
            <text x="640" y="28" text-anchor="middle" fill="#fecaca" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800">
              ${escapeHtml(t(g.boomerangs.top.label, lang))}
            </text>
          </g>

          ${g.columns.map(c => `
            <text x="${c.x}" y="84" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="800">${escapeHtml(t(c.label, lang))}</text>
          `).join('')}

          ${forwardArrows}
          ${nodesSvg}

          <!-- Bottom Boomerang Loop -->
          <g class="viz-node" data-action="select-node" data-sec="${secIdx}" data-node="${escapeHtml(g.boomerangs.bottom.targetNodeId)}">
            <path d="M 1120 546 C 1120 612, 161 612, 161 546" fill="none" stroke="#ef4444" stroke-width="2.5" class="pipe-boomerang" marker-end="url(#arrow-red)" />
            <rect x="190" y="574" width="900" height="28" rx="14" fill="#450a0a" stroke="#ef4444" stroke-width="1.6" />
            <text x="640" y="592" text-anchor="middle" fill="#fecaca" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800">
              ${escapeHtml(t(g.boomerangs.bottom.label, lang))}
            </text>
          </g>

          <text x="640" y="638" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="11">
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
