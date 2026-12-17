import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';

export function renderPipelineTabs(sec, secIdx, ctx) {
  const { lang, report, sectionState } = ctx;
  const accent = getAccent(report.theme.accent);
  const activeTabId = sectionState[secIdx]?.tabId || sec.tabs[0].id;
  const activeTab = sec.tabs.find(tb => tb.id === activeTabId) || sec.tabs[0];
  const isRose = activeTab.tone === 'rose';

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-slate-950 dark:border-t-slate-500 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 py-1 rounded-md bg-red-600 text-white font-mono text-xs font-extrabold uppercase leading-snug">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">
            ${escapeHtml(t(sec.title, lang))}
          </h3>
        </div>
        <div class="flex flex-wrap gap-2">
          ${sec.tabs.map(tb => {
            const active = tb.id === activeTab.id;
            return `
              <button data-action="pipe-tab" data-sec="${secIdx}" data-tab="${escapeHtml(tb.id)}"
                      class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                        active
                          ? accent.activeTab
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                      }">
                ${escapeHtml(t(tb.label, lang))}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="space-y-4">
        <div class="p-4 rounded-xl border space-y-1.5 ${
          isRose
            ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/80'
            : 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/80'
        }">
          <div class="font-mono text-xs font-extrabold ${
            isRose ? 'text-rose-800 dark:text-rose-300' : 'text-amber-900 dark:text-amber-300'
          }">
            ${escapeHtml(t(activeTab.bannerBadge, lang))}
          </div>
          <p class="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
            ${escapeHtml(t(activeTab.summary, lang))}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${activeTab.steps.map((st, idx) => {
            const isLast = idx === activeTab.steps.length - 1;
            return `
              <div class="p-4 sm:p-5 rounded-2xl flex flex-col justify-between gap-3.5 ${
                isLast
                  ? 'bg-slate-950 dark:bg-red-950/45 text-white border-2 border-red-500'
                  : 'bg-slate-50 dark:bg-slate-950/75 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80'
              }">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded font-mono text-[11px] font-black ${
                      isLast ? 'bg-red-600 text-white' : 'bg-slate-900 dark:bg-slate-800 text-amber-400'
                    }">
                      STAGE ${escapeHtml(st.num)}
                    </span>
                    <span class="font-mono text-xs ${isLast ? 'text-red-400' : 'text-slate-400'}">${isLast ? '💥' : '➔'}</span>
                  </div>
                  <h4 class="text-sm font-black leading-snug">
                    ${escapeHtml(t(st.title, lang))}
                  </h4>
                  <p class="text-sm leading-relaxed ${isLast ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}">
                    ${escapeHtml(t(st.desc, lang))}
                  </p>
                </div>
                <div class="p-3 rounded-xl font-mono text-xs font-bold leading-snug ${
                  isLast
                    ? 'bg-red-950/90 text-amber-300 border border-red-700'
                    : 'bg-white dark:bg-slate-900 text-red-700 dark:text-rose-300 border border-slate-200 dark:border-slate-700'
                }">
                  📊 ${escapeHtml(t(st.stat, lang))}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}
