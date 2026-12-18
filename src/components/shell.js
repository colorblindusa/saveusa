import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';
import { REPO_ROOT_URL } from '../core/loader.js';

export function renderHeader(ctx, { mode = 'report' } = {}) {
  const { lang, theme, registry, ui, report } = ctx;
  const isDark = theme === 'dark';
  const hubHref = new URL('index.html', REPO_ROOT_URL).href;

  const accent = report ? getAccent(report.theme.accent) : getAccent('blue');
  const icon = report ? report.theme.icon : 'US';
  const badgeText = report ? t(report.badge, lang) : t(registry.siteBadge, lang);
  const titleText = report ? t(report.title, lang) : t(registry.siteTitle, lang);
  const countMeta = lang === 'zh'
    ? `${registry.reports.length} 份交互式报告 · 2026`
    : `${registry.reports.length} INTERACTIVE REPORTS · 2026`;

  const reportOptions = registry.reports
    .map(r => {
      const href = new URL(r.path, REPO_ROOT_URL).href;
      const isCurrent = report && r.id === report.id;
      return `<option value="${escapeHtml(href)}" ${isCurrent ? 'selected' : ''}>${escapeHtml(r.icon)} ${escapeHtml(t(r.badge, lang))}</option>`;
    })
    .join('');

  return `
    <header class="su-header sm:sticky sm:top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div class="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <a href="${escapeHtml(hubHref)}" class="w-10 h-10 shrink-0 rounded-xl bg-slate-950 dark:bg-slate-800 text-white border border-slate-800 dark:border-slate-700 flex items-center justify-center font-mono font-black text-base shadow-sm hover:opacity-90 transition" title="${escapeHtml(t(ui.navHub, lang))}">
            ${escapeHtml(icon)}
          </a>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span class="inline-block px-2 py-0.5 rounded font-mono text-[11px] font-extrabold uppercase tracking-wider leading-snug ${accent.pill}">
                ${escapeHtml(badgeText)}
              </span>
              ${mode === 'report' ? `
                <a href="${escapeHtml(hubHref)}" class="inline-flex items-center whitespace-nowrap font-mono text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition">
                  ← ${escapeHtml(t(ui.navHub, lang))}
                </a>
              ` : `
                <span class="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">${escapeHtml(countMeta)}</span>
              `}
            </div>
            <h1 class="text-sm sm:text-base font-black tracking-tight text-slate-950 dark:text-slate-50 leading-snug">
              ${escapeHtml(titleText)}
            </h1>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          ${mode === 'report' ? `
            <select data-action="switch-report" aria-label="${escapeHtml(t(ui.navSwitchReport, lang))}"
                    class="hidden xl:block px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-bold cursor-pointer">
              ${reportOptions}
            </select>
            <button data-action="open-data" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-mono text-xs font-bold transition flex items-center gap-1.5">
              <span>{}</span>
              <span>${escapeHtml(t(ui.btnData, lang))}</span>
            </button>
            <button data-action="open-share" class="px-3.5 py-2 rounded-xl ${accent.btn} text-xs font-extrabold shadow-sm transition flex items-center gap-1.5">
              <span>📤</span>
              <span>${escapeHtml(t(ui.btnShare, lang))}</span>
            </button>
          ` : `
            <a href="${escapeHtml(registry.repoUrl)}" target="_blank" rel="noopener noreferrer"
               class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-mono text-xs font-bold transition">
              GitHub ↗
            </a>
          `}

          <button data-action="toggle-theme"
                  aria-label="${escapeHtml(isDark ? t(ui.themeToLight, lang) : t(ui.themeToDark, lang))}"
                  title="${escapeHtml(isDark ? t(ui.themeToLight, lang) : t(ui.themeToDark, lang))}"
                  class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-amber-300 text-xs font-extrabold transition">
            ${isDark ? '☀️' : '🌙'}
          </button>

          <button data-action="toggle-lang"
                  class="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-950 dark:border-slate-600 text-white font-mono text-xs font-extrabold transition">
            ${escapeHtml(t(ui.langToggle, lang))}
          </button>
        </div>
      </div>
    </header>
  `;
}

export function renderFooter(ctx) {
  const { lang, ui, report } = ctx;
  const note = report?.footerNote ? t(report.footerNote, lang) : 'Published on GitHub Pages · colorblindusa/saveusa';
  const llmsHref = new URL('llms.txt', REPO_ROOT_URL).href;
  return `
    <footer class="border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm transition-colors mt-4">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
        <span>${escapeHtml(note)}</span>
        <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener noreferrer" class="underline hover:text-slate-950 dark:hover:text-white transition">${escapeHtml(t(ui.footerLicense, lang) || 'CC BY 4.0')}</a>
          <span>·</span>
          <a href="${escapeHtml(llmsHref)}" class="underline hover:text-slate-950 dark:hover:text-white transition">llms.txt</a>
          <span>·</span>
          <span>${escapeHtml(t(ui.footerMeta, lang))}</span>
        </span>
      </div>
    </footer>
  `;
}
