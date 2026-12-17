import { t, escapeHtml } from '../core/i18n.js';
import { renderForensicInspector } from '../components/inspector.js';

export function renderRadialXray(sec, secIdx, ctx) {
  const { lang, activeView, ui, sources, report, sectionState } = ctx;
  const st = sectionState[secIdx] || {};
  const selectedId = st.selectedNodeId || sec.defaultRayId || 'maternity';
  const focusActive = Boolean(st.focusActive);

  const defs = sec.geometry.map(g => `
    <marker id="ray-arr-${g.id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${g.stroke}" />
    </marker>
  `).join('');

  const raysSvg = sec.geometry.map(g => {
    const ray = sec.rays[g.id];
    const lbl = ray.svgLabel;
    const [x1, y1, x2, y2, sw] = g.line;
    const [rx, ry, rw, rh] = g.rect;
    const isSel = g.id === selectedId;
    const dimmedClass = focusActive && !isSel ? 'dimmed' : '';
    const selectedClass = isSel ? 'selected' : '';
    const compact = rw <= 320;

    return `
      <g class="viz-node ${dimmedClass} ${selectedClass}" data-action="select-node" data-sec="${secIdx}" data-node="${escapeHtml(g.id)}">
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${g.stroke}" stroke-width="${sw}" class="ray-pipe" marker-end="url(#ray-arr-${g.id})" />
        <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="14" fill="${g.fill}" stroke="${g.stroke}" stroke-width="2.5" />
        <text x="${rx + 16}" y="${ry + 23}" fill="${g.tagFill}" font-family="JetBrains Mono, monospace" font-size="${compact ? '10.5' : '11'}" font-weight="800">${escapeHtml(t(lbl.tag, lang))}</text>
        <text x="${rx + 16}" y="${ry + 46}" fill="#ffffff" font-size="${compact ? '13.5' : '14'}" font-weight="900">${escapeHtml(t(lbl.title, lang))}</text>
        <text x="${rx + 16}" y="${ry + 68}" fill="${g.bodyFill}" font-size="${compact ? '10.5' : '11'}">${escapeHtml(t(lbl.line1, lang))}</text>
        <text x="${rx + 16}" y="${ry + 87}" fill="${g.bodyFill}" font-size="${compact ? '10.5' : '11'}">${escapeHtml(t(lbl.line2, lang))}</text>
        <text x="${rx + 16}" y="${ry + (compact ? 105 : 110)}" fill="${g.statFill}" font-family="JetBrains Mono, monospace" font-size="${compact ? '10' : '10.5'}" font-weight="800">${escapeHtml(t(lbl.stat, lang))}</text>
      </g>
    `;
  }).join('');

  const activeRay = sec.rays[selectedId] || Object.values(sec.rays)[0];
  const viewData = activeRay?.views?.[activeView] || (activeRay?.views ? Object.values(activeRay.views)[0] : null);
  const viewOptions = sec.showViewSwitcher && report.views?.options?.length > 1 ? report.views.options : null;

  return `
    <section class="rounded-2xl p-4 sm:p-6 bg-slate-900 dark:bg-slate-950 border border-slate-700/80 shadow-lg space-y-4">
      ${sec.title ? `
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div class="space-y-2 max-w-3xl">
            ${sec.badge ? `
              <span class="inline-block px-2.5 py-1 rounded-md bg-rose-600 text-white font-mono text-xs font-extrabold uppercase leading-snug">
                ${escapeHtml(t(sec.badge, lang))}
              </span>
            ` : ''}
            <h3 class="text-lg sm:text-2xl font-black text-white leading-tight">
              ${escapeHtml(t(sec.title, lang))}
            </h3>
            ${sec.subtitle ? `
              <p class="text-sm text-slate-300 leading-relaxed">
                ${escapeHtml(t(sec.subtitle, lang))}
              </p>
            ` : ''}
          </div>
          ${viewOptions ? `
            <div class="bg-slate-950 p-1.5 rounded-2xl border border-slate-700 flex flex-wrap gap-1.5 shrink-0">
              ${viewOptions.map(opt => {
                const active = opt.id === activeView;
                return `
                  <button data-action="set-view" data-view="${escapeHtml(opt.id)}"
                          class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                            active
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700'
                          }">
                    ${escapeHtml(t(opt.label, lang))}
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>
      ` : ''}

      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0"></span>
          <span class="font-mono text-xs font-bold text-slate-200">${escapeHtml(t(sec.hint, lang))}</span>
        </div>
        <button data-action="reset-node-focus" data-sec="${secIdx}"
                class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-mono text-xs font-bold transition">
          ${escapeHtml(t(sec.resetLabel, lang))}
        </button>
      </div>

      <div class="w-full overflow-x-auto rounded-xl bg-[#070b14] border border-slate-800">
        <svg viewBox="0 0 1100 620" class="w-full min-w-[920px] h-auto select-none" xmlns="http://www.w3.org/2000/svg">
          <defs>${defs}</defs>

          <polygon points="190,103 910,103 910,517 190,517" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="5 5" />
          <polygon points="550,60 940,310 550,560 160,310" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 6" />

          ${raysSvg}

          <g data-action="reset-node-focus" data-sec="${secIdx}" class="cursor-pointer">
            <circle cx="550" cy="310" r="96" fill="#0f172a" stroke="#f43f5e" stroke-width="4" />
            <circle cx="550" cy="310" r="84" fill="#1e293b" stroke="#334155" stroke-width="1.5" />
            <text x="550" y="274" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">${escapeHtml(t(sec.hub.top, lang))}</text>
            <text x="550" y="302" text-anchor="middle" fill="#ffffff" font-size="17" font-weight="900">${escapeHtml(t(sec.hub.mid, lang))}</text>
            <text x="550" y="324" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700">${escapeHtml(t(sec.hub.sub, lang))}</text>
            <text x="550" y="346" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">${escapeHtml(t(sec.hub.bot, lang))}</text>
          </g>
        </svg>
      </div>
    </section>

    ${renderForensicInspector({
      item: activeRay,
      viewData,
      accentName: report.theme.accent,
      lang,
      ui,
      sourcesMap: sources,
      panelId: `inspector-${secIdx}`
    })}
  `;
}
