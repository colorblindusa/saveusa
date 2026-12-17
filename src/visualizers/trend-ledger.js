import { t, escapeHtml } from '../core/i18n.js';
import { resolveSources } from '../core/loader.js';

export function renderTrendLedger(sec, secIdx, ctx) {
  const { lang, sources, sectionState } = ctx;
  const activeTab = sectionState[secIdx]?.tab || 'trend';
  const resolved = resolveSources(sec.sourceIds, sources);

  const seriesSvg = sec.chart.series.map(s => {
    const pts = s.points.map(([x, y]) => `${x},${y}`).join(' ');
    const last = s.points[s.points.length - 1];
    const first = s.points[0];
    const area = s.areaFill
      ? `<polygon points="${first[0]},180 ${pts} ${last[0]},180" fill="${s.areaFill}" />`
      : '';
    const dots = s.points.map(([x, y], idx) => {
      const isLast = idx === s.points.length - 1;
      return `<circle cx="${x}" cy="${y}" r="${isLast ? 5.2 : 4}" fill="${s.color}" ${isLast ? 'stroke="#ffffff" stroke-width="1.5"' : ''} />`;
    }).join('');
    return `
      ${area}
      <polyline fill="none" stroke="${s.color}" stroke-width="${s.dashed ? '2.4' : '3'}" ${s.dashed ? 'stroke-dasharray="6 4"' : ''} points="${pts}" />
      ${dots}
      <text x="${s.endLabel.x}" y="${s.endLabel.y}" text-anchor="end" fill="${s.endLabel.color}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800">${escapeHtml(s.endLabel.text)}</text>
    `;
  }).join('');

  return `
    <section class="su-card rounded-2xl p-5 sm:p-6 border-t-4 border-t-red-600 dark:border-t-red-500 space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div class="space-y-1.5 max-w-3xl">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded bg-red-600 text-white font-mono text-[10px] font-extrabold uppercase tracking-wider">
              ${escapeHtml(t(sec.badge, lang))}
            </span>
            <span class="font-mono text-[11px] font-bold text-red-700 dark:text-rose-400">
              ${escapeHtml(t(sec.subTag, lang))}
            </span>
          </div>
          <h2 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-tight">
            ${escapeHtml(t(sec.title, lang))}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            ${escapeHtml(t(sec.desc, lang))}
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-2 shrink-0">
          ${['trend', 'states'].map(tabId => {
            const active = activeTab === tabId;
            return `
              <button data-action="trend-tab" data-sec="${secIdx}" data-tab="${tabId}"
                      class="px-3.5 py-2 rounded-xl font-mono text-xs font-extrabold transition ${
                        active
                          ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 shadow'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                      }">
                ${escapeHtml(t(sec.tabs[tabId], lang))}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      ${activeTab === 'trend' ? `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div class="lg:col-span-8 bg-slate-950 rounded-2xl p-4 border border-slate-800">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
              <span class="font-mono text-[11px] font-bold text-slate-300">${escapeHtml(t(sec.chart.header, lang))}</span>
              <div class="flex flex-wrap items-center gap-3 font-mono text-[10px]">
                ${sec.chart.series.map(s => `<span style="color:${s.color}" class="font-bold">● ${escapeHtml(t(s.name, lang))}</span>`).join('')}
              </div>
            </div>
            <div class="w-full overflow-x-auto">
              <svg viewBox="0 0 740 270" class="w-full min-w-[600px] h-auto select-none" xmlns="http://www.w3.org/2000/svg">
                <line x1="65" y1="30" x2="710" y2="30" stroke="#1e293b" stroke-width="1" />
                <line x1="65" y1="80" x2="710" y2="80" stroke="#1e293b" stroke-width="1" />
                <line x1="65" y1="130" x2="710" y2="130" stroke="#1e293b" stroke-width="1" />
                <line x1="65" y1="180" x2="710" y2="180" stroke="#334155" stroke-width="1.5" />
                <line x1="65" y1="225" x2="710" y2="225" stroke="#1e293b" stroke-width="1" />
                ${sec.chart.yLabels.map(y => `
                  <text x="58" y="${y.y}" text-anchor="end" fill="${y.color}" font-family="JetBrains Mono, monospace" font-size="9.5" ${y.bold ? 'font-weight="800"' : ''}>${escapeHtml(y.label)}</text>
                `).join('')}
                ${sec.chart.xLabels.map(x => `
                  <text x="${x.x}" y="250" text-anchor="middle" fill="${x.highlight ? '#fde047' : '#94a3b8'}" font-family="JetBrains Mono, monospace" font-size="9.5" ${x.highlight ? 'font-weight="800"' : ''}>${escapeHtml(x.label)}</text>
                `).join('')}
                ${seriesSvg}
              </svg>
            </div>
          </div>

          <div class="lg:col-span-4 space-y-3">
            ${sec.takeaways.map(tk => {
              const cls = tk.tone === 'rose'
                ? 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-slate-800 dark:text-slate-200'
                : tk.tone === 'amber'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-slate-800 dark:text-slate-200'
                  : 'bg-slate-900 dark:bg-slate-950 border border-slate-800 text-slate-200';
              const ttlCls = tk.tone === 'rose'
                ? 'text-rose-800 dark:text-rose-300'
                : tk.tone === 'amber'
                  ? 'text-amber-900 dark:text-amber-300'
                  : 'text-cyan-400';
              return `
                <div class="p-3.5 rounded-xl space-y-1 ${cls}">
                  <div class="font-mono text-[11px] font-extrabold ${ttlCls}">${escapeHtml(t(tk.title, lang))}</div>
                  <p class="text-xs leading-relaxed">${escapeHtml(t(tk.body, lang))}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : `
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr class="bg-slate-950 text-white">
                ${sec.tableHeaders.map((h, i) => `
                  <th class="p-3 ${i === 0 ? 'rounded-tl-xl' : ''} ${i === sec.tableHeaders.length - 1 ? 'rounded-tr-xl' : ''}">${escapeHtml(t(h, lang))}</th>
                `).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
              ${sec.tableRows.map(row => {
                const isTaker = row.tone === 'taker';
                return `
                  <tr class="${isTaker ? 'bg-rose-50/50 dark:bg-rose-950/20' : 'bg-emerald-50/40 dark:bg-emerald-950/20'}">
                    <td class="p-3 font-black ${isTaker ? 'text-rose-900 dark:text-rose-300' : 'text-emerald-950 dark:text-emerald-300'}">${escapeHtml(t(row.state, lang))}</td>
                    <td class="p-3 text-slate-700 dark:text-slate-300">${escapeHtml(row.y2006)}</td>
                    <td class="p-3 font-extrabold ${isTaker ? 'text-rose-700 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100'}">${escapeHtml(row.y2026)}</td>
                    <td class="p-3 font-bold ${isTaker ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}">${escapeHtml(t(row.net, lang))}</td>
                    <td class="p-3 font-sans text-slate-700 dark:text-slate-300">${escapeHtml(t(row.mechanism, lang))}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <span class="font-mono text-[10px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
          ${lang === 'zh' ? '不可辩驳的官方原始出处：' : 'UNDENIABLE PRIMARY SOURCES:'}
        </span>
        <div class="flex flex-wrap gap-2">
          ${resolved.map(src => `
            <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/70 dark:hover:bg-blue-900/80 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 font-mono text-[10.5px] font-bold transition">
              <span>🔗</span><span>${escapeHtml(src.label)}</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}
