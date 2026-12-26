// Shared "Analyze with AI" floating launcher across ALL Save USA pages
// (hub, 12 JSON-driven reports, 7 standalone HTML audits, and all future pages via site-search.js).
// Modeled after ondemandenv/ondemandenv.github.io _includes/ai-analyze.html with bilingual EN/ZH & Light/Dark parity.

const SITE_URL = 'https://saveusa.date/';
const RAW_BASE = 'https://raw.githubusercontent.com/colorblindusa/saveusa/main/';
const REPO_ROOT_URL = new URL('../../', import.meta.url);
const LANG_KEY = 'saveusa_lang';
const TOAST_MS = 4200;
const MAX_PREFILL_ENCODED_LEN = 3800;

export const AI_PROVIDERS = [
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    icon: '💬',
    mode: 'prefill',
    hint: { en: 'prefill', zh: '自动填入' },
    url: (q) => `https://chatgpt.com/?q=${q}`
  },
  {
    id: 'claude',
    label: 'Claude',
    icon: '🧠',
    mode: 'prefill',
    hint: { en: 'prefill', zh: '自动填入' },
    url: (q) => `https://claude.ai/new?q=${q}`
  },
  {
    id: 'perplexity',
    label: 'Perplexity',
    icon: '🔍',
    mode: 'prefill',
    hint: { en: 'prefill', zh: '自动填入' },
    url: (q) => `https://www.perplexity.ai/search?q=${q}`
  },
  {
    id: 'gemini',
    label: 'Gemini',
    icon: '✨',
    mode: 'copy',
    hint: { en: 'copy + open', zh: '复制并打开' },
    url: () => 'https://gemini.google.com/app'
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    icon: '🐋',
    mode: 'copy',
    hint: { en: 'copy + open', zh: '复制并打开' },
    url: () => 'https://chat.deepseek.com/'
  },
  {
    id: 'copy',
    label: 'Copy prompt',
    labelZh: '复制提示词',
    icon: '📋',
    mode: 'copy-only',
    hint: { en: 'no tab', zh: '不打开新页' },
    url: () => null
  },
  {
    id: 'preview',
    label: 'Preview prompt',
    labelZh: '预览提示词',
    icon: '👁️',
    mode: 'preview',
    hint: { en: 'read/copy', zh: '查看/复制' },
    url: () => null
  }
];

function detectLang() {
  const htmlLang = (document.documentElement.lang || '').toLowerCase();
  if (htmlLang.startsWith('zh')) return 'zh';
  if (htmlLang.startsWith('en')) return 'en';
  try {
    return localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

function getRepoRelativePath() {
  const rootPath = REPO_ROOT_URL.pathname.replace(/\/+$/, '');
  let cur = decodeURIComponent(window.location.pathname || '/');
  if (rootPath && cur.startsWith(rootPath)) {
    cur = cur.slice(rootPath.length);
  }
  cur = cur.replace(/^\/+/, '');
  return cur;
}

export function getPageContext() {
  const rel = getRepoRelativePath();
  const h1 = document.querySelector('main h1') || document.querySelector('h1');
  const title = (h1?.textContent || document.title || 'Save USA').trim().replace(/\s+/g, ' ');

  // report.html?id=<slug>
  if (/^report\.html$/i.test(rel)) {
    const id = new URLSearchParams(window.location.search).get('id');
    if (id && /^[a-z0-9-]+$/i.test(id)) {
      return {
        kind: 'report',
        id,
        title,
        pageUrl: `${SITE_URL}${id}/`,
        backupUrl: `${RAW_BASE}data/reports/${id}.json`,
        backupLabel: { en: 'Raw JSON dataset', zh: '原始 JSON' },
        extraUrl: `${RAW_BASE}data/shared/sources.json`,
        extraLabel: { en: 'Sources ledger (via sourceIds)', zh: '来源库（按 sourceIds）' }
      };
    }
  }

  // Hub: "" or "index.html"
  if (!rel || /^index\.html$/i.test(rel)) {
    return {
      kind: 'hub',
      id: 'hub',
      title,
      pageUrl: SITE_URL,
      backupUrl: `${SITE_URL}llms.txt`,
      backupLabel: { en: 'AI index (llms.txt)', zh: 'AI 索引 (llms.txt)' },
      extraUrl: `${RAW_BASE}data/registry.json`,
      extraLabel: { en: 'Registry JSON', zh: '报告目录 JSON' }
    };
  }

  // Standalone HTML calculator or audit: "<page>.html"
  if (/^[a-z0-9-]+\.html$/i.test(rel)) {
    const id = rel.replace(/\.html$/i, '');
    if (id === 'price-of-a-vote') {
      return {
        kind: 'calc',
        id,
        title,
        pageUrl: `${SITE_URL}${rel}`,
        backupUrl: `${RAW_BASE}${rel}`,
        backupLabel: { en: 'Raw HTML & formulas', zh: '原始 HTML 与公式' },
        extraUrl: `${SITE_URL}llms.txt`,
        extraLabel: { en: 'Site index (llms.txt)', zh: '全站索引 (llms.txt)' }
      };
    }
    const isMed = id === 'medical-quality-audit';
    return {
      kind: 'audit',
      id,
      title,
      pageUrl: `${SITE_URL}${rel}`,
      backupUrl: `${RAW_BASE}${rel}`,
      backupLabel: { en: 'Raw HTML source', zh: '原始 HTML' },
      extraUrl: isMed ? `${SITE_URL}skills/doctor-metrics-audit/SKILL.md` : `${SITE_URL}llms.txt`,
      extraLabel: isMed
        ? { en: 'Doctor audit SKILL.md', zh: '医生核验技能 SKILL.md' }
        : { en: 'Site index (llms.txt)', zh: '全站索引 (llms.txt)' }
    };
  }

  // Report directory: "<slug>/" or "<slug>/index.html"
  const slugMatch = rel.match(/^([a-z0-9-]+)(?:\/index\.html|\/)?$/i);
  if (slugMatch) {
    const id = slugMatch[1];
    return {
      kind: 'report',
      id,
      title,
      pageUrl: `${SITE_URL}${id}/`,
      backupUrl: `${RAW_BASE}data/reports/${id}.json`,
      backupLabel: { en: 'Raw JSON dataset', zh: '原始 JSON' },
      extraUrl: `${RAW_BASE}data/shared/sources.json`,
      extraLabel: { en: 'Sources ledger (via sourceIds)', zh: '来源库（按 sourceIds）' }
    };
  }

  return {
    kind: 'page',
    id: 'page',
    title,
    pageUrl: `${SITE_URL}${rel}`,
    backupUrl: `${SITE_URL}llms.txt`,
    backupLabel: { en: 'AI index (llms.txt)', zh: 'AI 索引 (llms.txt)' },
    extraUrl: `${RAW_BASE}data/registry.json`,
    extraLabel: { en: 'Registry JSON', zh: '报告目录 JSON' }
  };
}

export function buildPagePrompt(lang = detectLang()) {
  const ctx = getPageContext();
  const isZh = lang === 'zh';

  if (isZh) {
    const header = [
      '你是独立的政策与财务核查助手。请用普通人能懂的直白语言分析 Save USA 内容：',
      `标题：${ctx.title}`,
      `主地址：${ctx.pageUrl}`,
      `备份（${ctx.backupLabel.zh}）：${ctx.backupUrl}`,
      `${ctx.extraLabel.zh}：${ctx.extraUrl}`,
      '',
      '规则：先确认实际读到了页面或备份（读不到请直说并让我粘贴，勿猜）；若可联网，请核实 2025–2026 最新进展并注明无法核实项。'
    ];

    if (ctx.kind === 'hub') {
      return [
        ...header,
        '',
        '请按结论先行 + 精简表格输出：',
        '1. 全站导览图：按主线归类 12 份报告与 7 份独立审计/计算器，一句话概括核心因果链。',
        '2. 证据与边界：区分一手数据/判例、行政指控、模型估算与作者观点，并给出最强反方视角。',
        '3. 推荐阅读顺序：按“账单税负 / 治安法治 / 教育医疗 / 国际人才”各推荐 2–3 个入口。',
        '',
        '最后问我想先深挖哪篇、核查哪个关键论断，或看通俗版总览。'
      ].join('\n');
    }

    if (ctx.kind === 'calc') {
      return [
        ...header,
        '',
        '请按结论先行 + 精简表格输出：',
        '1. 一句话结论：这台计算器到底在算什么（NY-08/10/11 与净贡献州 4 年净账单）？',
        '2. 公式与假设审计（表格：项目｜页面假设｜法定/一手依据｜误差或争议）：排查重复计算、税负转嫁与简化前提。',
        '3. 反方视角：支持现有税负/转移支付的人会如何反驳？',
        '4. 生活类比：用大白话说明它对普通家庭意味着什么。',
        '',
        '最后问我想：① 代入自家情况测算；② 深查某项假设/来源；③ 对比医保或账单报告。'
      ].join('\n');
    }

    const extraTip = ctx.id === 'medical-quality-audit'
      ? '（注：本页审的是制度；如需核查单个医生公开记录，请说明可用配套 SKILL.md。）'
      : '';

    return [
      ...header,
      '',
      `请按结论先行 + 精简表格输出：${extraTip}`,
      '1. 一句话真相：谁付钱、谁受益，核心数字说明什么？',
      '2. 核查表（论断/数字｜等级：判例/一手数据/行政指控/估算/观点｜来源或更新｜反方背景）：给最强反方辩护，不偏不倚。',
      '3. 激励链：政策、法案或机构（含两党）如何转嫁成本、规避问责（列年份/部门）？',
      '4. 普通人影响：用通俗比喻讲清对工薪、中产、退休家庭的后果。',
      '',
      '最后问我想：① 更白话类比版；② 深挖某条数据/法案/2025–2026 来源；③ 合法核查与自保/监督途径。'
    ].join('\n');
  }

  const header = [
    'Act as an independent policy and fiscal fact-checker. Explain this Save USA page plainly for everyday readers (no jargon or spin):',
    `Title: ${ctx.title}`,
    `URL: ${ctx.pageUrl}`,
    `Backup (${ctx.backupLabel.en}): ${ctx.backupUrl}`,
    `${ctx.extraLabel.en}: ${ctx.extraUrl}`,
    '',
    'Rules: First confirm you actually fetched the page or backup (if not, say so and ask me to paste—do not guess). If web search is available, verify 2025–2026 updates and flag anything unverifiable or changed.'
  ];

  if (ctx.kind === 'hub') {
    return [
      ...header,
      '',
      'Structure (conclusion first, compact tables):',
      '1. Site map & core thesis: group the 12 reports and 7 standalone audits/calculator into the main causal chain.',
      '2. Evidence & balance: distinguish primary data/court holdings, agency findings, model estimates, and author framing; note the strongest counterargument.',
      '3. Reading paths: suggest 2–3 starting pages each for bills/taxes, safety/law, schools/doctors, and global talent.',
      '',
      'End by asking which report to dive into, which claim to fact-check, or if I want a plain-language overview.'
    ].join('\n');
  }

  if (ctx.kind === 'calc') {
    return [
      ...header,
      '',
      'Structure (conclusion first, compact tables):',
      '1. Bottom line: what the 4-year net ledger measures (NY-08/10/11 vs. donor-state households).',
      '2. Formula & assumption audit (table: Item | Page assumption | Statutory/primary basis | Caveat/sensitivity): flag any double-counting, incidence assumptions, or simplifications.',
      '3. Steelman: how defenders of those transfers or tax rules challenge this framing.',
      '4. Everyday takeaway: plain analogy for a working or middle-class household.',
      '',
      'End by asking if I want to (1) plug in my household numbers, (2) stress-test one assumption/source, or (3) link to the healthcare/bill reports.'
    ].join('\n');
  }

  const extraTip = ctx.id === 'medical-quality-audit'
    ? ' (Note: this page audits institutions; mention that the companion SKILL.md handles individual doctors’ public records.)'
    : '';

  return [
    ...header,
    '',
    `Structure (conclusion first, compact tables):${extraTip}`,
    '1. Bottom line: who pays, who benefits, and what the headline numbers show.',
    '2. Claim-check table (Claim/Figure | Tier: Court / Primary Data / Agency Allegation / Estimate / Framing | Source or 2025–2026 update | Steelman counter-context).',
    '3. Incentive chain: how laws, agencies, or rules (across both parties where relevant) shift costs and blur accountability (cite laws/years).',
    '4. Everyday impact: simple analogy for working-class, middle-class, and retiree households.',
    '',
    'End by asking what I want next: (1) simpler analogy walkthrough, (2) deep fact-check on one claim/law/source, or (3) lawful citizen verification and accountability steps.'
  ].join('\n');
}

function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-1000px';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

function mountGlobalAIAnalyze() {
  if (document.getElementById('su-ai-fab')) return;

  let lang = detectLang();
  let isOpen = false;
  let toastTimer = null;

  // Floating trigger + upward popover menu
  const root = document.createElement('div');
  root.id = 'su-ai-fab';
  root.className = 'su-ai-fab fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 transition-opacity duration-200';
  root.innerHTML = `
    <div id="su-ai-menu" role="menu" aria-label="AI providers" class="hidden absolute bottom-full right-0 mb-2.5 w-60 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl p-1.5 space-y-0.5"></div>
    <button id="su-ai-trigger" type="button" aria-haspopup="menu" aria-expanded="false" class="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 px-3.5 py-2.5 sm:px-4 sm:py-2.5 text-xs font-mono font-extrabold shadow-xl border border-slate-700/80 dark:border-amber-200/80 transition cursor-pointer">
      <span aria-hidden="true" class="text-sm leading-none">🤖</span>
      <span id="su-ai-trigger-label" class="whitespace-nowrap"></span>
    </button>
  `;

  const toastEl = document.createElement('div');
  toastEl.id = 'su-ai-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.className = 'hidden fixed bottom-20 right-4 sm:right-5 z-50 max-w-sm rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-2.5 text-xs font-mono font-bold shadow-2xl border border-slate-700 dark:border-slate-300';

  const modal = document.createElement('div');
  modal.id = 'su-ai-modal';
  modal.className = 'hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4';
  modal.innerHTML = `
    <div class="su-card w-full max-w-2xl rounded-2xl p-5 sm:p-6 space-y-3 shadow-2xl border border-slate-300 dark:border-slate-700">
      <div class="flex items-center justify-between gap-2">
        <div id="su-ai-modal-title" class="font-mono text-xs font-extrabold text-slate-900 dark:text-slate-100"></div>
        <button id="su-ai-modal-close" type="button" class="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono text-xs font-bold hover:opacity-80 transition cursor-pointer">✕</button>
      </div>
      <p id="su-ai-modal-hint" class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed"></p>
      <textarea id="su-ai-modal-text" readonly rows="12" class="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
      <div class="flex justify-end gap-2">
        <button id="su-ai-modal-copy" type="button" class="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-extrabold transition cursor-pointer"></button>
      </div>
    </div>
  `;

  document.body.appendChild(root);
  document.body.appendChild(toastEl);
  document.body.appendChild(modal);

  const menuEl = root.querySelector('#su-ai-menu');
  const triggerEl = root.querySelector('#su-ai-trigger');
  const triggerLabel = root.querySelector('#su-ai-trigger-label');
  const modalTitle = modal.querySelector('#su-ai-modal-title');
  const modalHint = modal.querySelector('#su-ai-modal-hint');
  const modalText = modal.querySelector('#su-ai-modal-text');
  const modalClose = modal.querySelector('#su-ai-modal-close');
  const modalCopy = modal.querySelector('#su-ai-modal-copy');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.add('hidden'), TOAST_MS);
  }

  function showModal(prompt, customHint) {
    modalTitle.textContent = lang === 'zh'
      ? '🤖 用 AI 拆解本页 — 预填提示词'
      : '🤖 Analyze with AI — Prefilled Prompt';
    modalHint.textContent = customHint || (lang === 'zh'
      ? '可复制后粘贴到任意 AI 助手，直查本页真相与一手来源：'
      : 'Copy and paste this into any AI assistant to inspect this page and its primary sources:');
    modalCopy.textContent = lang === 'zh' ? '📋 复制全部' : '📋 Copy all';
    modalText.value = prompt;
    modal.classList.remove('hidden');
    modalText.focus();
    modalText.select();
  }

  function setMenuOpen(next) {
    isOpen = next;
    menuEl.classList.toggle('hidden', !next);
    triggerEl.setAttribute('aria-expanded', next ? 'true' : 'false');
  }

  function runProvider(providerId) {
    const provider = AI_PROVIDERS.find(p => p.id === providerId);
    if (!provider) return;
    const prompt = buildPagePrompt(lang);
    const encoded = encodeURIComponent(prompt);

    if (provider.mode === 'preview') {
      showModal(prompt);
      return;
    }

    if (provider.mode === 'copy-only') {
      copyText(prompt).then((ok) => {
        if (ok) {
          showToast(lang === 'zh' ? '提示词已复制到剪贴板。' : 'Prompt copied to the clipboard.');
        } else {
          showModal(prompt, lang === 'zh' ? '自动复制被浏览器阻止，请手动复制：' : 'Automatic copy was blocked; select and copy manually:');
        }
      });
      return;
    }

    if (provider.mode === 'prefill' && encoded.length <= MAX_PREFILL_ENCODED_LEN) {
      window.open(provider.url(encoded), '_blank', 'noopener,noreferrer');
      return;
    }

    const fallbackBaseUrl = provider.mode === 'prefill' ? provider.url('').split('?')[0] : provider.url();

    // mode === 'copy' (or prefill overflow fallback): start clipboard write and open tab in same event task
    const pending = copyText(prompt);
    window.open(fallbackBaseUrl, '_blank', 'noopener,noreferrer');
    pending.then((ok) => {
      if (ok) {
        showToast(lang === 'zh'
          ? `提示词已复制 — 请在 ${provider.label} 中粘贴（Ctrl/Cmd+V）。`
          : `Prompt copied — paste it into ${provider.label} (Ctrl/Cmd+V).`);
      } else {
        showModal(prompt, lang === 'zh'
          ? `自动复制失败，请手动复制后粘贴到 ${provider.label}：`
          : `Automatic copy failed; copy manually and paste into ${provider.label}:`);
      }
    });
  }

  function renderMenu() {
    lang = detectLang();
    triggerLabel.textContent = lang === 'zh' ? '用 AI 拆解本页' : 'Analyze with AI';
    triggerEl.setAttribute('aria-label', lang === 'zh' ? '用 AI 拆解本页' : 'Analyze this page with AI');
    menuEl.setAttribute('aria-label', lang === 'zh' ? '选择 AI 平台' : 'Choose an AI provider');

    let prevMode = null;
    const parts = [];
    for (const p of AI_PROVIDERS) {
      if (prevMode && p.mode !== prevMode && (prevMode === 'prefill' || p.mode === 'copy-only')) {
        parts.push('<hr role="separator" class="my-1 border-slate-200 dark:border-slate-700" />');
      }
      prevMode = p.mode;
      const label = lang === 'zh' && p.labelZh ? p.labelZh : p.label;
      const hint = p.hint[lang] || p.hint.en;
      parts.push(`
        <button type="button" role="menuitem" data-su-ai-provider="${p.id}" class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-mono font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
          <span class="flex items-center gap-2 min-w-0">
            <span aria-hidden="true">${p.icon}</span>
            <span class="truncate">${label}</span>
          </span>
          <span class="text-[10px] font-normal text-slate-500 dark:text-slate-400 whitespace-nowrap">${hint}</span>
        </button>
      `);
    }
    menuEl.innerHTML = parts.join('');
  }

  triggerEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isOpen) renderMenu();
    setMenuOpen(!isOpen);
  });

  menuEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-su-ai-provider]');
    if (!btn) return;
    setMenuOpen(false);
    runProvider(btn.dataset.suAiProvider);
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !root.contains(e.target)) setMenuOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isOpen) setMenuOpen(false);
      if (!modal.classList.contains('hidden')) modal.classList.add('hidden');
    }
  });

  modalClose.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
  modalCopy.addEventListener('click', () => {
    copyText(modalText.value).then((ok) => {
      showToast(ok
        ? (lang === 'zh' ? '提示词已复制到剪贴板。' : 'Prompt copied to the clipboard.')
        : (lang === 'zh' ? '复制失败，请手动全选复制。' : 'Copy failed; please select and copy manually.'));
    });
  });

  // Sync automatically whenever any page toggles <html lang="...">
  const langObserver = new MutationObserver(() => {
    const next = detectLang();
    if (next !== lang) renderMenu();
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // Softly fade near the bottom footer so it never fights footer links (keeps clickable if user wants it)
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const scrolled = window.scrollY + window.innerHeight;
      const total = document.documentElement.scrollHeight;
      const nearBottom = total > 900 && scrolled / total > 0.96;
      root.classList.toggle('opacity-40', nearBottom && !isOpen);
      ticking = false;
    });
  }, { passive: true });

  renderMenu();

  window.saveusaAI = {
    providers: AI_PROVIDERS,
    getPageContext,
    buildPrompt: (l) => buildPagePrompt(l || detectLang()),
    open: runProvider
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountGlobalAIAnalyze);
} else {
  mountGlobalAIAnalyze();
}
