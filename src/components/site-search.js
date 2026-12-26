// Shared real-time full-text search across all Save USA pages (hub, reports & standalone audits).
// Resolves data/search-index.json and page links relative to this module so it works from any depth.
import './ai-analyze.js';
import './tts-reader.js';
import './analytics.js';
import { mountDebtTicker } from './debt-ticker.js';
import { mountSocialShare } from './social-share.js';

const REPO_ROOT_URL = new URL('../../', import.meta.url);
const SEARCH_INDEX_URL = new URL('data/search-index.json', REPO_ROOT_URL);
const LANG_KEY = 'saveusa_lang';

const DEFAULT_LABELS = {
  placeholder: {
    en: 'Search all reports & audits (e.g. ObamaCare, UCSD, Jacky Liang)...',
    zh: '搜索全站报告与审计（如：奥巴马医保、UCSD、梁杰财、保费）...'
  },
  ariaLabel: { en: 'Search all pages', zh: '搜索全站页面' },
  clear: { en: 'Clear search', zh: '清空搜索' },
  loading: { en: 'Loading search index...', zh: '正在加载搜索索引...' },
  error: { en: 'Could not load search index.', zh: '搜索索引加载失败。' },
  noResults: { en: 'No pages match', zh: '没有找到匹配页面：' },
  resultCountOne: { en: '1 matching page', zh: '1 个匹配页面' },
  resultCountMany: { en: '{{n}} matching pages', zh: '{{n}} 个匹配页面' },
  currentPage: { en: 'Current', zh: '当前页' },
  typeReport: { en: 'REPORT', zh: '交互报告' },
  typeAudit: { en: 'AUDIT', zh: '独立审计' },
  typeCalc: { en: 'CALC', zh: '计算器' },
  matchedInOtherLang: { en: 'Matched in Chinese', zh: '匹配英文正文' },
  kbdHint: { en: 'Up/Down select · Enter open · Esc close', zh: '↑↓ 选择 · Enter 打开 · Esc 关闭' }
};

const TYPE_PILL_CLASSES = {
  report: 'bg-blue-100 text-blue-900 border-blue-200 dark:bg-blue-950/70 dark:text-blue-200 dark:border-blue-800',
  audit: 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800',
  calc: 'bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800'
};

let indexPromise = null;
let cachedIndex = null;

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getLabel(uiLabels, key, lang) {
  const entry = uiLabels?.[key] || DEFAULT_LABELS[key];
  if (!entry) return '';
  if (typeof entry === 'string') return entry;
  return entry[lang] ?? entry.en ?? entry.zh ?? '';
}

function detectLang(preferDocLang = false) {
  const docLang = (document.documentElement.lang || '').toLowerCase();
  if (preferDocLang) {
    if (docLang.startsWith('zh')) return 'zh';
    if (docLang.startsWith('en')) return 'en';
  }
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'zh' || q === 'en') return q;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  if (docLang.startsWith('zh')) return 'zh';
  return 'en';
}

function normalizePathForCompare(urlStr) {
  try {
    const u = new URL(urlStr, window.location.href);
    return u.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '/');
  } catch {
    return urlStr;
  }
}

async function loadSearchIndex() {
  if (cachedIndex) return cachedIndex;
  if (!indexPromise) {
    indexPromise = fetch(SEARCH_INDEX_URL, { cache: 'no-cache' })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        const prepared = (data.pages || []).map(p => {
          const href = new URL(p.path, REPO_ROOT_URL).href;
          return {
            ...p,
            href,
            normPath: normalizePathForCompare(href),
            titleEnLc: (p.titleEn || '').toLowerCase(),
            titleZhLc: (p.titleZh || '').toLowerCase(),
            badgeEnLc: (p.badgeEn || '').toLowerCase(),
            badgeZhLc: (p.badgeZh || '').toLowerCase(),
            descEnLc: (p.descEn || '').toLowerCase(),
            descZhLc: (p.descZh || '').toLowerCase(),
            textEnLc: (p.textEn || '').toLowerCase(),
            textZhLc: (p.textZh || '').toLowerCase()
          };
        });
        cachedIndex = prepared;
        return prepared;
      })
      .catch(err => {
        indexPromise = null;
        throw err;
      });
  }
  return indexPromise;
}

function countOccurrences(haystack, needle, cap = 5) {
  if (!haystack || !needle) return 0;
  let count = 0;
  let pos = 0;
  while (count < cap) {
    const idx = haystack.indexOf(needle, pos);
    if (idx === -1) break;
    count += 1;
    pos = idx + needle.length;
  }
  return count;
}

function highlightText(rawText, terms) {
  if (!rawText) return '';
  if (!terms.length) return esc(rawText);
  const uniq = [...new Set(terms)].sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${uniq.map(escapeRegExp).join('|')})`, 'gi');
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(rawText)) !== null) {
    if (m.index > last) out += esc(rawText.slice(last, m.index));
    out += `<mark class="su-search-mark">${esc(m[0])}</mark>`;
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex += 1;
  }
  if (last < rawText.length) out += esc(rawText.slice(last));
  return out;
}

function buildSnippet(sourceText, terms, isZh) {
  if (!sourceText) return '';
  const lc = sourceText.toLowerCase();
  const radius = isZh ? 42 : 68;
  let firstIdx = -1;
  let firstTermLen = 0;

  for (const term of terms) {
    const idx = lc.indexOf(term);
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx;
      firstTermLen = term.length;
    }
  }

  if (firstIdx === -1) {
    const maxLen = radius * 2 + 12;
    return sourceText.length > maxLen ? `${sourceText.slice(0, maxLen).trim()}...` : sourceText;
  }

  let start = Math.max(0, firstIdx - radius);
  let end = Math.min(sourceText.length, firstIdx + firstTermLen + radius);

  if (!isZh) {
    if (start > 0) {
      const nextSpace = sourceText.indexOf(' ', start);
      if (nextSpace !== -1 && nextSpace < firstIdx - 4) start = nextSpace + 1;
    }
    if (end < sourceText.length) {
      const prevSpace = sourceText.lastIndexOf(' ', end);
      if (prevSpace > firstIdx + firstTermLen) end = prevSpace;
    }
  }

  const prefix = start > 0 ? '... ' : '';
  const suffix = end < sourceText.length ? ' ...' : '';
  return `${prefix}${sourceText.slice(start, end).trim()}${suffix}`;
}

function searchPages(pages, rawQuery, lang) {
  const cleanQuery = rawQuery.trim().toLowerCase();
  if (!cleanQuery) return [];
  const terms = [...new Set(cleanQuery.split(/\s+/).filter(Boolean))];
  if (!terms.length) return [];

  const otherLang = lang === 'zh' ? 'en' : 'zh';
  const curNorm = normalizePathForCompare(window.location.href);
  const results = [];

  for (const p of pages) {
    const combinedAll = `${p.titleEnLc} ${p.titleZhLc} ${p.badgeEnLc} ${p.badgeZhLc} ${p.descEnLc} ${p.descZhLc} ${p.textEnLc} ${p.textZhLc}`;
    let matchedAll = true;
    for (const term of terms) {
      if (!combinedAll.includes(term)) {
        matchedAll = false;
        break;
      }
    }
    if (!matchedAll) continue;

    let score = 0;
    const isZh = lang === 'zh';
    const prefTitle = isZh ? p.titleZhLc : p.titleEnLc;
    const prefDesc = isZh ? p.descZhLc : p.descEnLc;
    const prefText = isZh ? p.textZhLc : p.textEnLc;
    const altTitle = isZh ? p.titleEnLc : p.titleZhLc;
    const altDesc = isZh ? p.descEnLc : p.descZhLc;
    const altText = isZh ? p.textEnLc : p.textZhLc;

    if (p.titleEnLc.includes(cleanQuery) || p.titleZhLc.includes(cleanQuery)) score += 150;
    if (p.descEnLc.includes(cleanQuery) || p.descZhLc.includes(cleanQuery)) score += 55;
    if (p.textEnLc.includes(cleanQuery) || p.textZhLc.includes(cleanQuery)) score += 30;

    let prefHits = 0;
    for (const term of terms) {
      if (prefTitle.includes(term)) { score += 48; prefHits += 1; }
      else if (altTitle.includes(term)) { score += 38; }

      if (prefDesc.includes(term) || (isZh ? p.badgeZhLc : p.badgeEnLc).includes(term)) { score += 22; prefHits += 1; }
      else if (altDesc.includes(term) || (isZh ? p.badgeEnLc : p.badgeZhLc).includes(term)) { score += 15; }

      const occPref = countOccurrences(prefText, term, 6);
      const occAlt = countOccurrences(altText, term, 6);
      if (occPref > 0) {
        score += 8 + Math.min(12, occPref * 2);
        prefHits += 1;
      } else if (occAlt > 0) {
        score += 6 + Math.min(10, occAlt * 1.5);
      }
    }

    if (prefHits > 0) score += 10;

    // Choose the best snippet source containing the matched terms
    const hasMatchIn = (str) => terms.some(term => str.includes(term));
    let snippetSource = '';
    let snippetIsZh = isZh;
    let matchedOtherLang = false;

    if (hasMatchIn(prefDesc)) {
      snippetSource = isZh ? p.descZh : p.descEn;
    } else if (hasMatchIn(prefText)) {
      snippetSource = isZh ? p.textZh : p.textEn;
    } else if (hasMatchIn(altDesc)) {
      snippetSource = otherLang === 'zh' ? p.descZh : p.descEn;
      snippetIsZh = otherLang === 'zh';
      matchedOtherLang = true;
    } else if (hasMatchIn(altText)) {
      snippetSource = otherLang === 'zh' ? p.textZh : p.textEn;
      snippetIsZh = otherLang === 'zh';
      matchedOtherLang = true;
    } else {
      snippetSource = isZh ? p.descZh : p.descEn;
    }

    results.push({
      page: p,
      score,
      terms,
      snippet: buildSnippet(snippetSource, terms, snippetIsZh),
      matchedOtherLang,
      isCurrent: p.normPath === curNorm
    });
  }

  results.sort((a, b) => b.score - a.score || (a.page.titleEn || '').localeCompare(b.page.titleEn || ''));
  return results;
}

export function mountSiteSearch(rootEl, options = {}) {
  if (!rootEl) return null;

  const variant = options.variant || 'embedded';
  let uiLabels = options.ui?.search || DEFAULT_LABELS;
  let lang = options.lang || detectLang();
  let isOpen = false;
  let activeIdx = -1;
  let currentResults = [];
  let loadError = false;
  let isLoading = false;

  const hubHref = new URL('index.html', REPO_ROOT_URL).href;
  const maxWidthClass = variant === 'standalone' ? 'max-w-6xl' : 'max-w-7xl';
  const resultsId = `su-search-results-${Math.random().toString(36).slice(2, 8)}`;

  if (variant === 'standalone') {
    rootEl.className = 'sm:sticky sm:top-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors';
  } else {
    rootEl.className = 'border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md transition-colors';
  }

  rootEl.innerHTML = `
    <div class="${maxWidthClass} mx-auto px-4 sm:px-6 py-2">
      <div class="su-search-row flex items-center gap-2.5">
        ${variant === 'standalone' ? `
          <a href="${esc(hubHref)}" class="w-8 h-8 shrink-0 rounded-lg bg-slate-950 dark:bg-slate-800 text-white border border-slate-800 dark:border-slate-700 flex items-center justify-center font-mono font-black text-xs shadow-sm hover:opacity-90 transition no-underline" title="Save USA Hub">
            US
          </a>
        ` : ''}
        <div class="relative flex-1 min-w-0" role="search">
          <div class="relative flex items-center">
            <span class="pointer-events-none absolute left-3 text-slate-400 dark:text-slate-500 flex items-center" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7"></circle>
                <path stroke-linecap="round" d="m20 20-3.5-3.5"></path>
              </svg>
            </span>
            <input type="search"
                   class="su-search-input w-full h-9 pl-9 pr-16 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-300/90 dark:border-slate-700/90 text-slate-950 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 text-xs sm:text-sm font-medium focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 dark:focus:border-blue-400 transition"
                   autocomplete="off"
                   spellcheck="false"
                   role="combobox"
                   aria-autocomplete="list"
                   aria-expanded="false"
                   aria-controls="${resultsId}" />
            <div class="absolute right-2 flex items-center gap-1">
              <button type="button" data-search-clear hidden
                      class="w-6 h-6 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center text-sm font-bold transition"
                      aria-label="${esc(getLabel(uiLabels, 'clear', lang))}">
                ×
              </button>
              <kbd data-search-kbd class="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 select-none">/</kbd>
            </div>
          </div>

          <div id="${resultsId}"
               data-search-dropdown
               hidden
               role="listbox"
               class="su-search-dropdown absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
          </div>
        </div>
      </div>
    </div>
  `;

  mountDebtTicker({
    targetContainer: variant === 'standalone' ? rootEl : document.getElementById('header-root'),
    variant
  });

  const shareCtrl = mountSocialShare(rootEl.querySelector('.su-search-row'), { lang });

  const inputEl = rootEl.querySelector('.su-search-input');
  const clearBtn = rootEl.querySelector('[data-search-clear]');
  const kbdEl = rootEl.querySelector('[data-search-kbd]');
  const dropdownEl = rootEl.querySelector('[data-search-dropdown]');

  function syncInputMeta() {
    inputEl.placeholder = getLabel(uiLabels, 'placeholder', lang);
    inputEl.setAttribute('aria-label', getLabel(uiLabels, 'ariaLabel', lang));
    clearBtn.setAttribute('aria-label', getLabel(uiLabels, 'clear', lang));
  }

  function updateClearVisibility() {
    const hasText = inputEl.value.length > 0;
    clearBtn.hidden = !hasText;
    kbdEl.style.display = hasText ? 'none' : '';
  }

  function setOpen(open) {
    isOpen = open;
    dropdownEl.hidden = !open;
    inputEl.setAttribute('aria-expanded', String(open));
    if (!open) activeIdx = -1;
  }

  function typeLabel(type) {
    if (type === 'calc') return getLabel(uiLabels, 'typeCalc', lang);
    if (type === 'audit') return getLabel(uiLabels, 'typeAudit', lang);
    return getLabel(uiLabels, 'typeReport', lang);
  }

  function renderDropdown() {
    const q = inputEl.value.trim();
    if (!q) {
      currentResults = [];
      setOpen(false);
      return;
    }

    if (isLoading && !cachedIndex) {
      dropdownEl.innerHTML = `<div class="px-4 py-4 text-xs font-mono text-slate-600 dark:text-slate-400">${esc(getLabel(uiLabels, 'loading', lang))}</div>`;
      setOpen(true);
      return;
    }

    if (loadError && !cachedIndex) {
      dropdownEl.innerHTML = `<div class="px-4 py-4 text-xs font-mono text-rose-600 dark:text-rose-400">${esc(getLabel(uiLabels, 'error', lang))}</div>`;
      setOpen(true);
      return;
    }

    const terms = [...new Set(q.toLowerCase().split(/\s+/).filter(Boolean))];
    currentResults = searchPages(cachedIndex || [], q, lang);
    if (activeIdx >= currentResults.length) activeIdx = currentResults.length - 1;

    if (!currentResults.length) {
      dropdownEl.innerHTML = `
        <div class="px-4 py-5 text-center space-y-1">
          <div class="text-sm font-bold text-slate-800 dark:text-slate-200">
            ${esc(getLabel(uiLabels, 'noResults', lang))} <span class="font-mono text-rose-600 dark:text-rose-400">"${esc(q)}"</span>
          </div>
          <div class="text-xs font-mono text-slate-500 dark:text-slate-400">
            ${lang === 'zh' ? '试试其他英文或中文关键词' : 'Try another English or Chinese keyword'}
          </div>
        </div>
      `;
      setOpen(true);
      return;
    }

    const countText = currentResults.length === 1
      ? getLabel(uiLabels, 'resultCountOne', lang)
      : getLabel(uiLabels, 'resultCountMany', lang).replace('{{n}}', String(currentResults.length));

    const itemsHtml = currentResults.map((res, idx) => {
      const p = res.page;
      const title = lang === 'zh' ? (p.titleZh || p.titleEn) : (p.titleEn || p.titleZh);
      const pillCls = TYPE_PILL_CLASSES[p.type] || TYPE_PILL_CLASSES.report;
      const isSelected = idx === activeIdx;
      const relLabel = p.path;
      return `
        <a href="${esc(p.href)}"
           role="option"
           aria-selected="${isSelected ? 'true' : 'false'}"
           data-search-idx="${idx}"
           class="su-search-item block px-4 py-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800 no-underline transition ${isSelected ? 'bg-blue-50 dark:bg-slate-800/90' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}">
          <div class="flex items-start gap-2.5">
            <span class="text-base leading-none mt-0.5 shrink-0" aria-hidden="true">${esc(p.icon || '📄')}</span>
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="inline-flex items-center px-1.5 py-0.5 rounded border font-mono text-[10px] font-extrabold leading-none ${pillCls}">
                  ${esc(typeLabel(p.type))}
                </span>
                ${res.isCurrent ? `
                  <span class="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 font-mono text-[10px] font-bold leading-none">
                    ${esc(getLabel(uiLabels, 'currentPage', lang))}
                  </span>
                ` : ''}
                ${res.matchedOtherLang ? `
                  <span class="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100/80 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 font-mono text-[10px] font-bold leading-none">
                    ${esc(getLabel(uiLabels, 'matchedInOtherLang', lang))}
                  </span>
                ` : ''}
                <span class="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">${esc(relLabel)}</span>
              </div>
              <div class="text-sm font-extrabold text-slate-950 dark:text-white leading-snug">
                ${highlightText(title, terms)}
              </div>
              ${res.snippet ? `
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                  ${highlightText(res.snippet, terms)}
                </p>
              ` : ''}
            </div>
            <span class="text-slate-400 dark:text-slate-500 font-mono text-xs mt-1 shrink-0" aria-hidden="true">→</span>
          </div>
        </a>
      `;
    }).join('');

    dropdownEl.innerHTML = `
      <div class="px-4 py-2 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400" aria-live="polite">
        <span class="font-bold">${esc(countText)}</span>
        <span class="hidden sm:inline">${esc(getLabel(uiLabels, 'kbdHint', lang))}</span>
      </div>
      <div class="max-h-[65vh] overflow-y-auto overscroll-contain">
        ${itemsHtml}
      </div>
    `;
    setOpen(true);
  }

  function ensureLoaded() {
    if (cachedIndex || isLoading) return;
    isLoading = true;
    loadError = false;
    loadSearchIndex()
      .then(() => {
        isLoading = false;
        if (inputEl.value.trim()) renderDropdown();
      })
      .catch(() => {
        isLoading = false;
        loadError = true;
        if (inputEl.value.trim()) renderDropdown();
      });
  }

  inputEl.addEventListener('focus', () => {
    ensureLoaded();
    if (inputEl.value.trim()) renderDropdown();
  });

  inputEl.addEventListener('input', () => {
    activeIdx = -1;
    updateClearVisibility();
    ensureLoaded();
    renderDropdown();
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    updateClearVisibility();
    currentResults = [];
    setOpen(false);
    inputEl.focus();
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      if (!currentResults.length) return;
      e.preventDefault();
      activeIdx = (activeIdx + 1) % currentResults.length;
      renderDropdown();
      const el = dropdownEl.querySelector(`[data-search-idx="${activeIdx}"]`);
      if (el) el.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      if (!currentResults.length) return;
      e.preventDefault();
      activeIdx = activeIdx <= 0 ? currentResults.length - 1 : activeIdx - 1;
      renderDropdown();
      const el = dropdownEl.querySelector(`[data-search-idx="${activeIdx}"]`);
      if (el) el.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      if (!isOpen || !currentResults.length) return;
      const pick = currentResults[activeIdx >= 0 ? activeIdx : 0];
      if (pick?.page?.href) {
        e.preventDefault();
        window.location.href = pick.page.href;
      }
    } else if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        setOpen(false);
      } else if (inputEl.value) {
        e.preventDefault();
        inputEl.value = '';
        updateClearVisibility();
      } else {
        inputEl.blur();
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (!rootEl.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const isEditing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      inputEl.focus();
      inputEl.select();
    } else if (e.key === '/' && !isEditing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      inputEl.focus();
    }
  });

  // Warm the search index gently when idle so typing feels instant
  const warm = () => ensureLoaded();
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(warm, { timeout: 2000 });
  } else {
    setTimeout(warm, 800);
  }

  // Keep standalone pages synced whenever <html lang="..."> changes
  const langObserver = new MutationObserver(() => {
    const next = detectLang(true);
    if (next !== lang) {
      lang = next;
      syncInputMeta();
      if (isOpen && inputEl.value.trim()) renderDropdown();
    }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  syncInputMeta();
  updateClearVisibility();

  return {
    update({ lang: nextLang, ui } = {}) {
      if (ui?.search) uiLabels = ui.search;
      if (nextLang && nextLang !== lang) lang = nextLang;
      syncInputMeta();
      shareCtrl?.update(lang);
      if (isOpen && inputEl.value.trim()) renderDropdown();
    },
    focus() {
      inputEl.focus();
    }
  };
}

// Auto-mount on standalone HTML pages that declare <div id="search-root" data-auto-mount></div>
function autoMountIfPresent() {
  const el = document.querySelector('#search-root[data-auto-mount]');
  if (el && !el.dataset.searchMounted) {
    el.dataset.searchMounted = '1';
    mountSiteSearch(el, { variant: 'standalone' });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoMountIfPresent);
} else {
  autoMountIfPresent();
}
