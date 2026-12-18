import { t, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';

const GISCUS_ORIGIN = 'https://giscus.app';

function toGiscusTheme(theme) {
  return theme === 'dark' ? 'transparent_dark' : 'light';
}

function toGiscusLang(lang) {
  return lang === 'zh' ? 'zh-CN' : 'en';
}

function renderCommentsHeader({ lang, ui, accent, discussionsUrl }) {
  const copy = ui?.comments || {};
  return `
    <div class="space-y-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] font-extrabold uppercase tracking-wider ${accent.badge}">
          <span>💬</span>
          <span>${escapeHtml(t(copy.badge, lang) || 'READER DISCUSSION')}</span>
        </span>
        ${discussionsUrl ? `
          <a href="${escapeHtml(discussionsUrl)}" target="_blank" rel="noopener noreferrer"
             class="inline-flex items-center whitespace-nowrap font-mono text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition">
            ${escapeHtml(t(copy.viewOnGithub, lang) || 'All Discussions ↗')}
          </a>
        ` : ''}
      </div>
      <h2 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">
        ${escapeHtml(t(copy.title, lang) || 'Comments & Fact-Checks')}
      </h2>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
        ${escapeHtml(t(copy.subtitle, lang) || '')}
      </p>
    </div>
  `;
}

/**
 * Mounts a persistent Giscus comments card inside containerEl.
 * Calling `update({ lang, theme })` updates localized headings in-place and syncs
 * Giscus theme/language via postMessage without destroying or reloading the iframe.
 */
export function mountComments(containerEl, { registry, ui, report = null, term, lang, theme }) {
  const cfg = registry?.comments;
  if (!containerEl || !cfg?.enabled || cfg.provider !== 'giscus' || report?.comments === false) {
    if (containerEl) containerEl.innerHTML = '';
    return { update() {}, destroy() {} };
  }

  const accent = getAccent(report?.theme?.accent || 'blue');
  const discussionsUrl = registry?.repoUrl ? `${registry.repoUrl.replace(/\/+$/, '')}/discussions` : '';

  containerEl.innerHTML = `
    <section id="comments" aria-label="Comments"
             class="su-card rounded-2xl p-5 sm:p-7 border-t-4 ${accent.borderTop} space-y-4 scroll-mt-24">
      <div data-comments-header></div>
      <div data-giscus-mount class="min-h-[160px]"></div>
    </section>
  `;

  const headerEl = containerEl.querySelector('[data-comments-header]');
  const mountEl = containerEl.querySelector('[data-giscus-mount]');

  let currentLang = lang;
  let currentTheme = theme;
  let lastSyncedTheme = toGiscusTheme(theme);
  let lastSyncedLang = toGiscusLang(lang);

  headerEl.innerHTML = renderCommentsHeader({ lang: currentLang, ui, accent, discussionsUrl });

  const script = document.createElement('script');
  script.src = `${GISCUS_ORIGIN}/client.js`;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-repo', cfg.repo);
  script.setAttribute('data-repo-id', cfg.repoId);
  script.setAttribute('data-category', cfg.category);
  script.setAttribute('data-category-id', cfg.categoryId);
  script.setAttribute('data-mapping', cfg.mapping || 'specific');
  script.setAttribute('data-term', term);
  script.setAttribute('data-strict', String(cfg.strict ?? '1'));
  script.setAttribute('data-reactions-enabled', String(cfg.reactionsEnabled ?? '1'));
  script.setAttribute('data-emit-metadata', String(cfg.emitMetadata ?? '0'));
  script.setAttribute('data-input-position', cfg.inputPosition || 'top');
  script.setAttribute('data-theme', lastSyncedTheme);
  script.setAttribute('data-lang', lastSyncedLang);
  script.setAttribute('data-loading', cfg.loading || 'lazy');
  mountEl.appendChild(script);

  function syncGiscusIframe() {
    const iframe = mountEl.querySelector('iframe.giscus-frame');
    if (!iframe || !iframe.contentWindow) return false;
    const desiredTheme = toGiscusTheme(currentTheme);
    const desiredLang = toGiscusLang(currentLang);
    iframe.contentWindow.postMessage(
      {
        giscus: {
          setConfig: {
            theme: desiredTheme,
            lang: desiredLang
          }
        }
      },
      GISCUS_ORIGIN
    );
    lastSyncedTheme = desiredTheme;
    lastSyncedLang = desiredLang;
    return true;
  }

  // If the user toggles theme or language before the lazy-loaded iframe finishes initializing,
  // re-sync as soon as Giscus posts its first lifecycle message.
  function handleGiscusMessage(event) {
    if (event.origin !== GISCUS_ORIGIN) return;
    const desiredTheme = toGiscusTheme(currentTheme);
    const desiredLang = toGiscusLang(currentLang);
    if (desiredTheme !== lastSyncedTheme || desiredLang !== lastSyncedLang) {
      syncGiscusIframe();
    }
  }

  window.addEventListener('message', handleGiscusMessage);

  return {
    update({ lang: nextLang, theme: nextTheme }) {
      const langChanged = nextLang && nextLang !== currentLang;
      const themeChanged = nextTheme && nextTheme !== currentTheme;
      if (nextLang) currentLang = nextLang;
      if (nextTheme) currentTheme = nextTheme;

      if (langChanged) {
        headerEl.innerHTML = renderCommentsHeader({ lang: currentLang, ui, accent, discussionsUrl });
      }
      if (langChanged || themeChanged) {
        syncGiscusIframe();
      }
    },
    destroy() {
      window.removeEventListener('message', handleGiscusMessage);
    }
  };
}
