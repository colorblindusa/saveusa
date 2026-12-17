import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';
import { REPO_ROOT_URL } from '../core/loader.js';

export function renderCausalBridge(sec, ctx) {
  const { lang, registry } = ctx;
  const target = registry.reports.find(r => r.id === sec.targetReportId);
  if (!target) return '';

  const href = new URL(target.path, REPO_ROOT_URL).href;
  const accent = getAccent(sec.accent || target.accent || 'red');

  return `
    <section class="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-slate-950 via-slate-900 to-red-950/90 text-white border-2 border-red-600/80 shadow-xl space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2.5 max-w-3xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-600/90 text-white font-mono text-xs font-extrabold uppercase tracking-wider">
            <span>⛓️</span>
            <span>${escapeHtml(t(sec.badge, lang))}</span>
          </div>
          <h3 class="text-xl sm:text-2xl font-black text-white leading-tight">
            ${escapeHtml(t(sec.headline, lang))}
          </h3>
          <p class="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
            ${escapeHtml(t(sec.desc, lang))}
          </p>
        </div>

        <div class="shrink-0">
          <a href="${escapeHtml(href)}"
             class="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl ${accent.btn} text-sm sm:text-base font-black shadow-lg hover:scale-[1.01] transition no-underline">
            <span class="text-lg">${escapeHtml(target.icon)}</span>
            <span>${escapeHtml(t(sec.ctaLabel, lang))}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  `;
}
