import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';
import { resolveSources } from '../core/loader.js';

function formatLeadIn(text) {
  const safe = escapeHtml(text);
  const idx = safe.search(/[:：]/);
  if (idx > 2 && idx < 68) {
    return `<strong class="text-slate-950 dark:text-white font-bold">${safe.slice(0, idx + 1)}</strong>${safe.slice(idx + 1)}`;
  }
  return safe;
}

export function renderForensicInspector({ item, viewData, accentName, lang, ui, sourcesMap, panelId = 'forensic-inspector-panel' }) {
  if (!item || !viewData) return '';
  const accent = getAccent(accentName);
  const nums = t(viewData.nums, lang) || [];
  const trace = t(viewData.trace, lang) || [];
  const resolved = resolveSources(viewData.sourceIds, sourcesMap);

  return `
    <section id="${escapeHtml(panelId)}" class="su-card rounded-2xl p-5 sm:p-7 border-l-4 ${accent.borderLeft} space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700/80 pb-3.5">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-block px-2.5 py-0.5 rounded font-mono text-xs font-extrabold uppercase ${accent.pill}">
              ${escapeHtml(item.stage)}
            </span>
            <span class="font-mono text-xs font-bold text-slate-600 dark:text-slate-400">
              ${escapeHtml(t(ui.inspectorBadge, lang))}
            </span>
          </div>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">
            ${escapeHtml(t(item.title, lang))}
          </h3>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-7 space-y-3">
          <div class="font-mono text-xs font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            📊 ${escapeHtml(t(ui.inspectorNums, lang))}
          </div>
          <div class="space-y-2.5">
            ${nums.map(n => `
              <div data-tts-block class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                <span aria-hidden="true" class="text-red-600 dark:text-rose-400 font-black mt-0.5 shrink-0">▸</span>
                <span>${formatLeadIn(n)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="lg:col-span-5 space-y-3">
          <div class="font-mono text-xs font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            ⛓️ ${escapeHtml(t(ui.inspectorTrace, lang))}
          </div>
          <div class="p-4 sm:p-5 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 text-slate-100 space-y-3 shadow-inner">
            ${trace.map((step, i) => `
              <div data-tts-block class="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
                <span aria-hidden="true" class="shrink-0 mt-0.5 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[11px] font-bold text-amber-400">
                  ${String(i + 1).padStart(2, '0')}
                </span>
                <span>${escapeHtml(step.replace(/^\d+\.\s*/, ''))}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      ${resolved.length ? `
        <div class="pt-3.5 border-t border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2.5">
          <span class="font-mono text-xs font-extrabold uppercase text-slate-600 dark:text-slate-400">
            ${escapeHtml(t(ui.inspectorSources, lang))}:
          </span>
          <div class="flex flex-wrap gap-2">
            ${resolved.map(src => `
              <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer"
                 class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/80 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 font-mono text-xs font-bold transition">
                <span>🔗</span><span>${escapeHtml(src.label)}</span>
              </a>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </section>
  `;
}
