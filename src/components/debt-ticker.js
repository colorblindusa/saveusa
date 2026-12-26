// Global sticky U.S. National Debt real-time ticker bar across ALL Save USA pages.
// Mounted automatically via site-search.js (embedded at top of #header-root on hub/reports,
// and inside #search-root on standalone HTML pages so there is only ONE unified sticky bar).
//
// Live data source: U.S. Treasury Fiscal Data API (free, public, CORS-enabled, no API key):
//   - https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny
//   - https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates
// Falls back cleanly to a verified late-2026 Treasury snapshot if offline or blocked.

const LANG_KEY = 'saveusa_lang';
const CACHE_KEY = 'saveusa_debt_cache_v1';
const COLLAPSE_KEY = 'saveusa_debt_collapsed_v1';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const SEC_PER_YEAR = 365.25 * 86400;
const TICK_MS = 250;

const DEBT_API_URL =
  'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=1';
const RATE_API_URL =
  'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?filter=security_desc:eq:Total%20Interest-bearing%20Debt&sort=-record_date&page[size]=1';

// Verified baseline snapshot (Treasury "Debt to the Penny" Nov 17, 2026; Sept 2026 MTS FY2026 actuals;
// Census Vintage 2026 released Dec 17, 2026; IRS SOI TY2023 returns with income tax owed).
const BASELINE = {
  grossDebt: 40710000000000,
  recordDate: '2026-11-17',
  debtCeiling: 41100000000000,
  annualDeficit: 1992000000000, // FY2026 full-year actual deficit
  fy2026NetInterest: 1050000000000, // FY2026 full-year actual net interest (first year >$1T)
  avgRatePct: 3.58, // Oct 2026 Treasury weighted average interest rate
  rateDate: '2026-10-31',
  population: 342300000, // U.S. Census Vintage 2026
  taxpayers: 111572368, // IRS SOI returns with federal income tax owed
  source: 'baseline'
};

const COPY = {
  badgeLive: { en: 'LIVE', zh: '实时' },
  badgeEst: { en: 'EST', zh: '推算' },
  debtLabel: { en: 'US Debt', zh: '美债' },
  perPerson: { en: '/ person', zh: '人均负债' },
  perPayer: { en: '/ payer', zh: '每纳税人' },
  interestLabel: { en: 'Interest/yr', zh: '年利息' },
  intPerPerson: { en: '/ person/yr', zh: '人均年息' },
  intPerDay: { en: '/d', zh: '/天' },
  perSec: { en: '/s', zh: '/秒' },
  details: { en: 'Debt details', zh: '详情' },
  collapse: { en: 'Minimize ticker', zh: '收起' },
  expand: { en: 'Show live U.S. debt clock', zh: '展开美债实时条' },
  popTitle: { en: 'U.S. Federal Debt Clock — Everyone Owes a Share', zh: '美国联邦国债实时账单 —— 每个人都有份' },
  popSourceLive: { en: 'Official U.S. Treasury API (live sync)', zh: '美国财政部官方 API（实时同步）' },
  popSourceBase: { en: 'Verified Treasury snapshot (API offline fallback)', zh: '财政部已核实基准快照（离线/API 备用）' },
  rowGross: { en: 'Gross Federal Debt (live est.)', zh: '联邦总债务（实时推算）' },
  rowAsOf: { en: 'Official Treasury Base Date', zh: '财政部官方基准日' },
  rowCap: { en: 'Statutory Debt Ceiling (headroom)', zh: '法定债务上限（剩余空间）' },
  rowPerPop: { en: 'Debt per U.S. Resident (342.3M)', zh: '全美人均负债（按 3.423 亿人口）' },
  rowPerPayer: { en: 'Debt per Income-Tax Payer (111.6M)', zh: '每户联邦纳税人负债（按 1.116 亿纳税申报）' },
  rowIntYr: { en: 'Est. Annual Net Interest (~$33k/sec)', zh: '年度净利息（约 $3.3 万/秒）' },
  rowIntPop: { en: 'Annual Interest per Resident', zh: '人均年付利息' },
  rowIntPayer: { en: 'Annual Interest per Income-Tax Payer', zh: '每户联邦纳税人年付利息' },
  rowRate: { en: 'Avg. Interest Rate on Treasury Debt', zh: '国债加权平均利率' },
  rowPace: { en: 'FY2026 Deficit Pace Added', zh: 'FY2026 赤字新增速率' },
  method: {
    en: 'Gross debt includes intragovernmental holdings. Between official daily Treasury updates, the ticker extrapolates at FY2026’s $1.992T/yr deficit pace (~$63k/sec). Net interest scales gently from FY2026’s actual ~$1.05T.',
    zh: '总债务含政府内部持有部分；在财政部每日官方更新之间，按 FY2026 实际赤字速率（$1.992 万亿/年，约 $6.3 万/秒）实时推演。净利息以 FY2026 实际约 $1.05 万亿为基准按债务规模动态测算。'
  },
  ariaBar: { en: 'Live U.S. National Debt Ticker', zh: '美国国债实时数据置顶条' }
};

function t(key, lang) {
  const entry = COPY[key];
  if (!entry) return '';
  return entry[lang] ?? entry.en ?? entry.zh ?? '';
}

function detectLang() {
  const docLang = (document.documentElement.lang || '').toLowerCase();
  if (docLang.startsWith('zh')) return 'zh';
  if (docLang.startsWith('en')) return 'en';
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'zh' || q === 'en') return q;
    return localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

function fmtUsdInt(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function fmtTrillion(n, digits = 3) {
  return '$' + (n / 1e12).toFixed(digits) + 'T';
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isIsoDate(val) {
  return typeof val === 'string' && ISO_DATE_RE.test(val);
}

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Number.isFinite(parsed.grossDebt) ||
      parsed.grossDebt < 30e12 ||
      !isIsoDate(parsed.recordDate) ||
      !parsed.fetchedAt
    ) {
      return null;
    }
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, fetchedAt: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

function isCollapsedPref() {
  try {
    return sessionStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

function setCollapsedPref(val) {
  try {
    if (val) sessionStorage.setItem(COLLAPSE_KEY, '1');
    else sessionStorage.removeItem(COLLAPSE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function fetchTreasuryLive() {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const opts = controller ? { signal: controller.signal } : {};
    const [debtRes, rateRes] = await Promise.all([
      fetch(DEBT_API_URL, opts),
      fetch(RATE_API_URL, opts).catch(() => null)
    ]);
    if (!debtRes || !debtRes.ok) return null;
    const debtJson = await debtRes.json();
    const row = debtJson?.data?.[0];
    const grossDebt = Number(row?.tot_pub_debt_out_amt);
    const recordDate = row?.record_date;
    if (!Number.isFinite(grossDebt) || grossDebt < 30e12 || !isIsoDate(recordDate)) return null;

    let avgRatePct = BASELINE.avgRatePct;
    let rateDate = BASELINE.rateDate;
    if (rateRes && rateRes.ok) {
      const rateJson = await rateRes.json().catch(() => null);
      const rRow = rateJson?.data?.[0];
      const parsedRate = Number(rRow?.avg_interest_rate_amt);
      if (Number.isFinite(parsedRate) && parsedRate > 0 && parsedRate < 20) {
        avgRatePct = parsedRate;
        if (isIsoDate(rRow.record_date)) rateDate = rRow.record_date;
      }
    }

    const result = {
      ...BASELINE,
      grossDebt,
      recordDate,
      avgRatePct,
      rateDate,
      source: 'live'
    };
    saveCache(result);
    return result;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function computeLiveMetrics(snap) {
  const baseMs = Date.parse(`${snap.recordDate}T21:00:00Z`); // Treasury updates ~4pm ET
  const elapsedRaw = Number.isFinite(baseMs) ? (Date.now() - baseMs) / 1000 : 0;
  const elapsedSec = Math.max(0, Math.min(elapsedRaw, 365 * 86400));

  const deficitPerSec = snap.annualDeficit / SEC_PER_YEAR;
  const liveDebt = snap.grossDebt + elapsedSec * deficitPerSec;

  const estAnnualInterest = snap.fy2026NetInterest * (liveDebt / BASELINE.grossDebt);
  const interestPerSec = estAnnualInterest / SEC_PER_YEAR;

  const debtPerPerson = liveDebt / snap.population;
  const debtPerPayer = liveDebt / snap.taxpayers;
  const intPerPersonYr = estAnnualInterest / snap.population;
  const intPerPersonDay = intPerPersonYr / 365;
  const intPerPayerYr = estAnnualInterest / snap.taxpayers;
  const headroom = snap.debtCeiling - liveDebt;

  return {
    liveDebt,
    deficitPerSec,
    estAnnualInterest,
    interestPerSec,
    debtPerPerson,
    debtPerPayer,
    intPerPersonYr,
    intPerPersonDay,
    intPerPayerYr,
    headroom
  };
}

export function mountDebtTicker({ targetContainer = null, variant = 'standalone' } = {}) {
  if (document.getElementById('su-debt-ticker')) return;

  let container = targetContainer;
  if (!container) {
    if (variant === 'embedded') {
      container = document.getElementById('header-root') || document.body;
    } else {
      container = document.getElementById('search-root') || document.body;
    }
  }
  if (!container) return;

  let lang = detectLang();
  let snap = loadCache() || { ...BASELINE };
  let popOpen = false;
  let collapsed = isCollapsedPref();
  const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const root = document.createElement('div');
  root.id = 'su-debt-ticker';
  root.className = 'su-tts-ignore relative z-30 w-full bg-slate-950 text-slate-100 border-b border-rose-500/40 select-none';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', t('ariaBar', lang));

  root.innerHTML = `
    <div data-debt-full class="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-mono">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0 flex-1">
        <span class="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-rose-600/20 border border-rose-500/50 text-rose-300 text-[10px] font-extrabold tracking-wider shrink-0">
          <span class="w-1.5 h-1.5 rounded-full bg-rose-500 ${reducedMotion ? '' : 'animate-pulse'}"></span>
          <span data-debt-badge>EST</span>
        </span>

        <span class="inline-flex items-baseline gap-1 whitespace-nowrap">
          <span class="text-slate-400 font-semibold" data-lbl-debt></span>
          <strong data-val-debt class="text-rose-400 font-black tabular-nums tracking-tight text-xs sm:text-[13px]"></strong>
        </span>

        <span class="hidden sm:inline text-slate-700" aria-hidden="true">|</span>

        <span class="inline-flex items-baseline gap-1 whitespace-nowrap">
          <strong data-val-per-person class="text-amber-300 font-extrabold tabular-nums"></strong>
          <span class="text-slate-400 text-[10px]" data-lbl-per-person></span>
        </span>

        <span class="hidden xl:inline text-slate-700" aria-hidden="true">|</span>

        <span class="hidden xl:inline-flex items-baseline gap-1 whitespace-nowrap">
          <strong data-val-per-payer class="text-amber-200 font-extrabold tabular-nums"></strong>
          <span class="text-slate-400 text-[10px]" data-lbl-per-payer></span>
        </span>

        <span class="hidden md:inline text-slate-700" aria-hidden="true">|</span>

        <span class="hidden md:inline-flex items-baseline gap-1 whitespace-nowrap">
          <span class="text-slate-400 text-[10px]" data-lbl-int></span>
          <strong data-val-int class="text-orange-300 font-extrabold tabular-nums"></strong>
          <span data-val-int-sec class="hidden lg:inline text-rose-300/90 text-[10px] tabular-nums"></span>
        </span>

        <span class="hidden lg:inline text-slate-700" aria-hidden="true">|</span>

        <span class="hidden lg:inline-flex items-baseline gap-1 whitespace-nowrap">
          <strong data-val-int-person class="text-rose-300 font-extrabold tabular-nums"></strong>
          <span class="text-slate-400 text-[10px]" data-lbl-int-person></span>
        </span>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button type="button" data-debt-info aria-expanded="false"
                class="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-bold transition cursor-pointer">
          ⓘ <span class="hidden sm:inline" data-lbl-details></span>
        </button>
        <button type="button" data-debt-collapse
                class="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center text-xs font-bold leading-none transition cursor-pointer">
          −
        </button>
      </div>
    </div>

    <div data-debt-mini hidden class="max-w-7xl mx-auto px-3 sm:px-6 py-0.5 flex items-center justify-between text-[10px] font-mono text-slate-300">
      <button type="button" data-debt-expand class="inline-flex items-center gap-1.5 hover:text-white transition cursor-pointer">
        <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
        <span data-lbl-expand></span>
        <strong data-val-mini-debt class="text-rose-400 tabular-nums font-extrabold"></strong>
      </button>
      <button type="button" data-debt-expand-btn class="text-slate-400 hover:text-white px-1 cursor-pointer">+</button>
    </div>

    <div data-debt-popover hidden
         class="absolute right-2 sm:right-6 top-[calc(100%+6px)] z-[60] w-[min(94vw,430px)] rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-2xl p-4 space-y-3 text-xs select-text">
      <div class="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div class="space-y-0.5">
          <div class="font-black text-sm text-slate-950 dark:text-white leading-snug" data-pop-title></div>
          <div class="font-mono text-[10px] font-bold text-rose-700 dark:text-rose-400" data-pop-source></div>
        </div>
        <button type="button" data-pop-close class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer">×</button>
      </div>

      <dl class="space-y-1.5 font-mono text-[11px]" data-pop-rows></dl>

      <p class="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/70 rounded-xl p-2.5 border border-slate-200 dark:border-slate-800" data-pop-method></p>

      <div class="flex flex-wrap gap-3 font-mono text-[10px] font-bold">
        <a href="https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/debt-to-the-penny" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-300 hover:underline">Treasury API ↗</a>
        <a href="https://www.census.gov/newsroom/press-releases/2026/net-international-migration-historic-low.html" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-300 hover:underline">Census 2026 ↗</a>
        <a href="https://www.cbo.gov/" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-300 hover:underline">CBO ↗</a>
      </div>
    </div>
  `;

  container.insertBefore(root, container.firstChild);

  const fullEl = root.querySelector('[data-debt-full]');
  const miniEl = root.querySelector('[data-debt-mini]');
  const popoverEl = root.querySelector('[data-debt-popover]');
  const infoBtn = root.querySelector('[data-debt-info]');

  function syncLabels() {
    root.setAttribute('aria-label', t('ariaBar', lang));
    root.querySelector('[data-debt-badge]').textContent = snap.source === 'live' ? t('badgeLive', lang) : t('badgeEst', lang);
    root.querySelector('[data-lbl-debt]').textContent = t('debtLabel', lang);
    root.querySelector('[data-lbl-per-person]').textContent = t('perPerson', lang);
    root.querySelector('[data-lbl-per-payer]').textContent = t('perPayer', lang);
    root.querySelector('[data-lbl-int]').textContent = t('interestLabel', lang);
    root.querySelector('[data-lbl-int-person]').textContent = t('intPerPerson', lang);
    root.querySelector('[data-lbl-details]').textContent = t('details', lang);
    root.querySelector('[data-debt-collapse]').setAttribute('aria-label', t('collapse', lang));
    root.querySelector('[data-debt-collapse]').title = t('collapse', lang);
    root.querySelector('[data-lbl-expand]').textContent = t('expand', lang);
    root.querySelector('[data-pop-title]').textContent = t('popTitle', lang);
    root.querySelector('[data-pop-source]').textContent =
      snap.source === 'live'
        ? `${t('popSourceLive', lang)} · ${snap.recordDate}`
        : `${t('popSourceBase', lang)} · ${snap.recordDate}`;
    root.querySelector('[data-pop-method]').textContent = t('method', lang);
  }

  function renderValues() {
    const m = computeLiveMetrics(snap);
    root.querySelector('[data-val-debt]').textContent = fmtUsdInt(m.liveDebt);
    root.querySelector('[data-val-mini-debt]').textContent = fmtTrillion(m.liveDebt, 3);
    root.querySelector('[data-val-per-person]').textContent = fmtUsdInt(m.debtPerPerson);
    root.querySelector('[data-val-per-payer]').textContent = fmtUsdInt(m.debtPerPayer);
    root.querySelector('[data-val-int]').textContent = fmtTrillion(m.estAnnualInterest, 2);
    root.querySelector('[data-val-int-sec]').textContent = `(~$${Math.round(m.interestPerSec).toLocaleString('en-US')}${t('perSec', lang)})`;
    root.querySelector('[data-val-int-person]').textContent = `${fmtUsdInt(m.intPerPersonYr)}`;

    if (popOpen) {
      const perYr = lang === 'zh' ? '/年' : '/yr';
      const headroomTxt =
        m.headroom >= 0
          ? `${fmtTrillion(snap.debtCeiling, 1)} (${lang === 'zh' ? '余' : 'left'} ${fmtUsdInt(m.headroom / 1e9)}B)`
          : `${fmtTrillion(snap.debtCeiling, 1)} (${lang === 'zh' ? '已超' : 'over'} ${fmtUsdInt(Math.abs(m.headroom) / 1e9)}B)`;
      const rows = [
        [t('rowGross', lang), fmtUsdInt(m.liveDebt), 'text-rose-700 dark:text-rose-400 font-black'],
        [t('rowAsOf', lang), snap.recordDate, 'text-slate-900 dark:text-slate-100 font-bold'],
        [t('rowCap', lang), headroomTxt, 'text-amber-700 dark:text-amber-300 font-bold'],
        [t('rowPerPop', lang), fmtUsdInt(m.debtPerPerson), 'text-rose-700 dark:text-rose-400 font-extrabold'],
        [t('rowPerPayer', lang), fmtUsdInt(m.debtPerPayer), 'text-rose-700 dark:text-rose-400 font-extrabold'],
        [t('rowIntYr', lang), `${fmtTrillion(m.estAnnualInterest, 3)} (~$${Math.round(m.interestPerSec).toLocaleString('en-US')}${t('perSec', lang)})`, 'text-orange-700 dark:text-orange-300 font-extrabold'],
        [t('rowIntPop', lang), `${fmtUsdInt(m.intPerPersonYr)}${perYr} (~$${m.intPerPersonDay.toFixed(2)}${t('intPerDay', lang)})`, 'text-slate-900 dark:text-slate-100 font-bold'],
        [t('rowIntPayer', lang), `${fmtUsdInt(m.intPerPayerYr)}${perYr}`, 'text-slate-900 dark:text-slate-100 font-bold'],
        [t('rowRate', lang), `${snap.avgRatePct.toFixed(3)}% (${snap.rateDate})`, 'text-slate-900 dark:text-slate-100 font-bold'],
        [t('rowPace', lang), `+$${Math.round(m.deficitPerSec).toLocaleString('en-US')}${t('perSec', lang)} (~${fmtTrillion(snap.annualDeficit, 3)}${perYr})`, 'text-rose-700 dark:text-rose-400 font-bold']
      ];
      root.querySelector('[data-pop-rows]').innerHTML = rows
        .map(
          ([k, v, cls]) =>
            `<div class="flex items-baseline justify-between gap-2"><dt class="text-slate-600 dark:text-slate-400">${k}</dt><dd class="tabular-nums text-right ${cls}">${v}</dd></div>`
        )
        .join('');
    }
  }

  function applyCollapsed() {
    fullEl.hidden = collapsed;
    miniEl.hidden = !collapsed;
    if (collapsed) {
      setPopover(false);
    }
  }

  function setPopover(open) {
    popOpen = open;
    popoverEl.hidden = !open;
    infoBtn.setAttribute('aria-expanded', String(open));
    root.classList.toggle('z-[60]', open);
    root.classList.toggle('z-30', !open);
    if (open) renderValues();
  }

  infoBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopover(!popOpen);
  });

  root.querySelector('[data-pop-close]').addEventListener('click', () => setPopover(false));

  root.querySelector('[data-debt-collapse]').addEventListener('click', () => {
    collapsed = true;
    setCollapsedPref(true);
    applyCollapsed();
  });

  const expand = () => {
    collapsed = false;
    setCollapsedPref(false);
    applyCollapsed();
    renderValues();
  };
  root.querySelector('[data-debt-expand]').addEventListener('click', expand);
  root.querySelector('[data-debt-expand-btn]').addEventListener('click', expand);

  document.addEventListener('click', (e) => {
    if (popOpen && !root.contains(e.target)) setPopover(false);
  });

  document.addEventListener('focusin', (e) => {
    if (popOpen && !root.contains(e.target)) setPopover(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popOpen) setPopover(false);
  });

  const langObserver = new MutationObserver(() => {
    const next = detectLang();
    if (next !== lang) {
      lang = next;
      syncLabels();
      renderValues();
    }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  syncLabels();
  applyCollapsed();
  renderValues();

  // Smooth live tick every 250ms (or 2s when user prefers reduced motion)
  const intervalMs = reducedMotion ? 2000 : TICK_MS;
  setInterval(() => {
    if (!document.hidden) renderValues();
  }, intervalMs);

  // Refresh from official U.S. Treasury Fiscal Data API if cache is missing or stale
  if (!loadCache()) {
    fetchTreasuryLive().then((live) => {
      if (live) {
        snap = live;
        syncLabels();
        renderValues();
      }
    });
  }
}
