import { loadBaseData, REPO_ROOT_URL } from '../core/loader.js';
import { getInitialLang, saveLang, t, escapeHtml } from '../core/i18n.js';
import { getInitialTheme, applyTheme, getAccent } from '../core/theme.js';
import { renderHeader, renderFooter } from '../components/shell.js';
import { mountComments } from '../components/comments.js';

export async function mountHub(rootEl) {
  const { registry, ui } = await loadBaseData();
  const state = {
    lang: getInitialLang(),
    theme: getInitialTheme(),
    registry,
    ui,
    report: null
  };

  applyTheme(state.theme, false);

  rootEl.innerHTML = `
    <div id="header-root" class="sm:sticky sm:top-0 z-40"></div>
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div id="hub-content-root" class="space-y-8"></div>
      <div id="comments-root"></div>
    </main>
    <div id="footer-root"></div>
  `;

  const headerRoot = rootEl.querySelector('#header-root');
  const contentRoot = rootEl.querySelector('#hub-content-root');
  const commentsRoot = rootEl.querySelector('#comments-root');
  const footerRoot = rootEl.querySelector('#footer-root');

  const commentsCtrl = mountComments(commentsRoot, {
    registry,
    ui,
    report: null,
    term: 'saveusa-hub',
    lang: state.lang,
    theme: state.theme
  });

  function render() {
    const { lang } = state;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t(registry.siteTitle, lang);

    const cardsHtml = registry.reports.map(r => {
      const accent = getAccent(r.accent);
      const href = new URL(r.path, REPO_ROOT_URL).href;
      return `
        <a href="${escapeHtml(href)}" class="su-card su-card-hover rounded-2xl p-6 border-t-4 ${accent.borderTop} flex flex-col justify-between gap-5 group no-underline">
          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-full border font-mono text-[11px] font-extrabold ${accent.badge}">
                <span>${escapeHtml(r.icon)}</span>
                <span>${escapeHtml(t(r.badge, lang))}</span>
              </span>
              <span class="font-mono text-xs text-slate-600 dark:text-slate-400">${escapeHtml(t(r.dataTag, lang))}</span>
            </div>
            <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug group-hover:text-slate-700 dark:group-hover:text-slate-200 transition">
              ${escapeHtml(t(r.title, lang))}
            </h3>
            <p class="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
              ${escapeHtml(t(r.desc, lang))}
            </p>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-100 dark:border-slate-800">
            <code class="text-xs font-mono text-slate-600 dark:text-slate-400 break-all">./${escapeHtml(r.path)}</code>
            <span class="whitespace-nowrap px-4 py-2 rounded-xl ${accent.btn} text-xs sm:text-sm font-extrabold shadow-sm transition">
              ${escapeHtml(t(ui.openReport, lang))}
            </span>
          </div>
        </a>
      `;
    }).join('');

    headerRoot.innerHTML = renderHeader(state, { mode: 'hub' });
    contentRoot.innerHTML = `
      <section class="su-card rounded-2xl p-6 sm:p-8 border-t-4 border-t-slate-950 dark:border-t-slate-400 space-y-3.5">
        <div class="inline-block px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-mono text-xs font-bold leading-snug">
          ${escapeHtml(t(registry.hero.pill, lang))}
        </div>
        <h2 class="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white leading-tight max-w-4xl">
          ${escapeHtml(t(registry.hero.title, lang))}
        </h2>
        <p class="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          ${escapeHtml(t(registry.hero.sub, lang))}
        </p>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="Interactive Reports">
        ${cardsHtml}
      </section>
    `;
    footerRoot.innerHTML = renderFooter(state);
    commentsCtrl.update({ lang: state.lang, theme: state.theme });
  }

  rootEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'toggle-lang') {
      state.lang = state.lang === 'en' ? 'zh' : 'en';
      saveLang(state.lang);
      render();
    } else if (action === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme, true);
      render();
    }
  });

  render();
}
