import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';
import { resolveSources } from '../core/loader.js';

export function renderForensicInspector({ item, viewData, accentName, lang, ui, sourcesMap, panelId = 'forensic-inspector-panel' }) {
  if (!item || !viewData) return '';
  const accent = getAccent(accentName);
  const nums = t(viewData.nums, lang) || [];
  const trace = t(viewData.trace, lang) || [];
  const resolved = resolveSources(viewData.sourceIds, sourcesMap);

  return `
    <section id="${escapeHtml(panelId)}" class="su-card rounded-2xl p-5 sm:p-6 border-l-4 ${accent.borderLeft} space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded font-mono text-[10.5px] font-extrabold uppercase ${accent.pill}">
              ${escapeHtml(item.stage)}
            </span>
            <span class="font-mono text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
              ${escapeHtml(t(ui.inspectorBadge, lang))}
            </span>
          </div>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">
            ${escapeHtml(t(item.title, lang))}
          </h3>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 space-y-2.5">
          <div class="font-mono text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
            📊 ${escapeHtml(t(ui.inspectorNums, lang))}
          </div>
          <div class="space-y-2">
            ${nums.map(n => `
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                <span class="text-red-600 dark:text-rose-400 font-black mt-0.5">▸</span>
                <span>${escapeHtml(n)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="lg:col-span-5 space-y-2.5">
          <div class="font-mono text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
            ⛓️ ${escapeHtml(t(ui.inspectorTrace, lang))}
          </div>
          <div class="p-4 rounded-xl bg-slate-950 dark:bg-slate-900 border border-slate-800 text-slate-100 space-y-2.5">
            ${trace.map(step => `
              <div class="text-xs sm:text-[13px] text-slate-200 leading-relaxed">${escapeHtml(step)}</div>
            `).join('')}
          </div>
        </div>
      </div>

      ${resolved.length ? `
        <div class="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <span class="font-mono text-[10.5px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
            ${escapeHtml(t(ui.inspectorSources, lang))}:
          </span>
          <div class="flex flex-wrap gap-2">
            ${resolved.map(src => `
              <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer"
                 class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/70 dark:hover:bg-blue-900/80 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 font-mono text-[11px] font-bold transition">
                <span>🔗</span><span>${escapeHtml(src.label)}</span>
              </a>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </section>
  `;
}
