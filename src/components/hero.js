import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';

export function renderHero(sec, ctx) {
  const { lang, report, activeView } = ctx;
  const accent = getAccent(report.theme.accent);
  const viewOptions = sec.showViewSwitcher && report.views?.options ? report.views.options : null;

  return `
    <section class="su-card rounded-2xl p-5 sm:p-6 border-t-4 ${accent.borderTop}">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="space-y-2 max-w-3xl">
          ${sec.pill ? `
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] font-extrabold ${accent.badge}">
              <span>${escapeHtml(t(sec.pill, lang))}</span>
            </div>
          ` : ''}
          <h2 class="text-xl sm:text-2xl lg:text-3xl font-black text-slate-950 dark:text-white leading-tight">
            ${escapeHtml(t(sec.headline, lang))}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            ${escapeHtml(t(sec.sub, lang))}
          </p>
        </div>

        ${viewOptions ? `
          <div class="bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-300 dark:border-slate-700 flex flex-wrap gap-1.5 shrink-0">
            ${viewOptions.map(opt => {
              const active = opt.id === activeView;
              return `
                <button data-action="set-view" data-view="${escapeHtml(opt.id)}"
                        class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                          active
                            ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 shadow'
                            : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                        }">
                  ${escapeHtml(t(opt.label, lang))}
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    </section>
  `;
}
