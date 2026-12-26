// Global sticky U.S. National Debt Times Square LED ticker bar across ALL Save USA pages.
// Mounted automatically via site-search.js (embedded at top of #header-root on hub/reports,
// and inside #search-root on standalone HTML pages so there is only ONE unified sticky bar).
//
// Live data source: U.S. Treasury Fiscal Data API (free, public, CORS-enabled, no API key):
//   - https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny
//   - https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates
// Falls back cleanly to a verified late-2026 Treasury snapshot if offline or blocked.

const REPO_ROOT_URL = new URL('../../', import.meta.url);
const FAIR_SHARE_URL = new URL('fair-share-unconstitutional/', REPO_ROOT_URL).href;

const LANG_KEY = 'saveusa_lang';
const CACHE_KEY = 'saveusa_debt_cache_v1';
const COLLAPSE_KEY = 'saveusa_debt_collapsed_v1';
const STYLE_ID = 'su-debt-ticker-style';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const SEC_PER_YEAR = 365.25 * 86400;
const TICK_MS = 250;

const DEBT_API_URL =
  'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=1';
const RATE_API_URL =
  'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?filter=security_desc:eq:Total%20Interest-bearing%20Debt&sort=-record_date&page[size]=1';

// Verified baseline snapshot (Treasury "Debt to the Penny" Nov 17, 2026; Sept 2026 MTS FY2026 actuals;
// Census Vintage 2026 released Dec 17, 2026; IRS SOI TY2023 returns with federal income tax owed).
const BASELINE = {
  grossDebt: 40710000000000,
  recordDate: '2026-11-17',
  debtCeiling: 41100000000000,
  annualDeficit: 1992000000000, // FY2026 full-year actual deficit
  fy2026NetInterest: 1050000000000, // FY2026 full-year actual net interest (first year >$1T)
  avgRatePct: 3.58, // Oct 2026 Treasury weighted average interest rate
  rateDate: '2026-10-31',
  population: 342300000, // U.S. Census Vintage 2026
  taxpayers: 111572368, // IRS SOI TY2023 returns with federal income tax owed
  totalReturns: 160600000, // IRS SOI TY2023 total individual returns filed
  zeroTaxSharePct: 40, // Tax Policy Center 2025 estimate (~76M tax units owe $0 federal income tax)
  source: 'baseline'
};

// Verified U.S. average monthly household bills (2025-2026 public benchmarks)
const BILLS = {
  electric: 159, // EIA Sept 2026 rate (18.17c/kWh) * ~874 kWh/mo avg
  gas: 83, // EIA 12-mo avg to Sept 2026 (~53 therms/mo)
  water: 43, // 2026 U.S. household water avg (~$43-$45/mo)
  autoIns: 187, // Insurify mid-2026 full-coverage avg
  groceries: 694, // USDA / Motley Fool 2026 forecast from 2025 $677/mo
  healthFam: 571 // KFF EHBS 2025 family worker share ($6,850/yr)
};

const COPY = {
  badgeLive: { en: 'LIVE', zh: '实时' },
  badgeEst: { en: 'EST', zh: '推算' },
  debtLabel: { en: 'US DEBT', zh: '美债' },
  payerIntPrefix: { en: 'You pay', zh: '利息' },
  payerMoSuffix: { en: '/mo', zh: '/月' },
  payerYrSuffix: { en: '/yr per taxpayer', zh: '/年 每纳税户' },
  payerZeroTaxTag: { en: '(~40% owe $0)', zh: '（约 40% 免个税）' },
  payerZeroTaxTitle: {
    en: 'Tax Policy Center (2025): ~40% of U.S. tax units (~76M) owe $0 federal individual income tax (retirees, low-income credits, non-taxable benefits; many still pay payroll/sales taxes)',
    zh: 'Tax Policy Center (2025)：约 40% 美国家庭（约 7,600 万户）联邦个税为 $0（含退休者、低收入抵免、免税福利者；部分仍缴工资税/消费税）'
  },
  payerTotalLabel: { en: 'debt/payer', zh: '负债/纳税户' },
  fairShareBtn: { en: 'Fair Share Audit →', zh: '公平份额真相 →' },
  fairShareShortBtn: { en: 'Audit →', zh: '真相 →' },
  fairShareTitle: {
    en: 'Open the Fair Share & follow-the-money audit',
    zh: '查看“公平份额”与万亿资金去向完整审计'
  },
  perSec: { en: '/s', zh: '/秒' },
  details: { en: 'Breakdown', zh: '账单' },
  collapse: { en: 'Minimize ticker', zh: '收起' },
  expand: { en: 'Your Debt Bill', zh: '你的美债账单' },
  popTitle: {
    en: 'Your Monthly & Annual Federal Debt Bill',
    zh: '分摊到你头上：每人/每纳税户的每月与每年账单'
  },
  popSourceLive: { en: 'Official U.S. Treasury API (live sync)', zh: '美国财政部官方 API（实时同步）' },
  popSourceBase: { en: 'Verified Treasury snapshot (API offline fallback)', zh: '财政部已核实基准快照（离线/API 备用）' },
  secCore: { en: 'PER PERSON VS. PER TAXPAYER (3.1× CONCENTRATION)', zh: '全美每人 vs. 每纳税户（3.1× 集中压在你身上）' },
  secBills: { en: 'YOUR INTEREST BILL VS. EVERYDAY COSTS (/MO · /YR)', zh: '把你每月·每年净利息换算成日常刚需账单' },
  rowGross: { en: 'Gross Federal Debt (live est.)', zh: '联邦总债务（实时推算）' },
  rowAsOf: { en: 'Official Treasury Base Date', zh: '财政部官方基准日' },
  rowCap: { en: 'Statutory Debt Ceiling (headroom)', zh: '法定债务上限（剩余空间）' },
  rowPerPop: { en: 'Per Person Nationwide (342.3M)', zh: '全美每人均摊（3.423 亿人）' },
  rowPerPayer: { en: 'Per Tax-Paying Return (111.6M)', zh: '每纳税户实扛（1.116 亿户）' },
  rowDeficitPop: { en: 'New Deficit / Person (/mo · /yr)', zh: '全美每人新增赤字（/月 · /年）' },
  rowDeficitMo: { en: 'New Deficit / Taxpayer (/mo · /yr)', zh: '每纳税户新增赤字（/月 · /年）' },
  rowRate: { en: 'Avg. Interest Rate on Treasury Debt', zh: '国债加权平均利率' },
  rowZeroTax: { en: 'Households Owing $0 Fed. Income Tax', zh: '免缴联邦个税家庭占比（TPC 2025）' },
  rowBillElectric: { en: 'vs. Electric ($159/mo · $1,908/yr)', zh: '对比电费（$159/月 · $1,908/年）' },
  rowBillUtil: { en: 'vs. Elec+Gas+Water ($285/mo · $3,420/yr)', zh: '对比水电燃气（$285/月 · $3,420/年）' },
  rowBillAuto: { en: 'vs. Auto Ins. ($187/mo · $2,244/yr)', zh: '对比全险车险（$187/月 · $2,244/年）' },
  rowBillHealth: { en: 'vs. Family Health ($571/mo · $6,852/yr)', zh: '对比家庭医保自付（$571/月 · $6,852/年）' },
  rowBillGrocery: { en: 'vs. Groceries ($694/mo · $8,328/yr)', zh: '对比家庭买菜（$694/月 · $8,328/年）' },
  method: {
    en: 'Illustrative concentration math: compares per-person averages (342.3M U.S. residents, incl. children & $0-tax units) against IRS SOI TY2023’s 111.6M returns with federal income tax owed (out of 160.6M filed; ~40% of tax units owe $0 federal income tax per TPC 2025 due to age, low income, credits, or non-taxable benefits, though many still pay payroll/sales taxes). Gross debt ticks at FY2026’s $1.992T/yr deficit pace (~$63k/sec).',
    zh: '集中度折算说明：将全美每人均摊（3.423 亿人口，含儿童与免税户）与 IRS SOI 公布的 1.116 亿“需缴联邦个税申报户”并列对比（总申报 1.606 亿；TPC 2025 估算约 40% 家庭联邦个税为 $0，含退休、低收入抵免、儿童家庭及免税福利者，部分仍缴工资税/消费税）。在财政部每日更新间隙，按 FY2026 实际赤字速率（$1.992 万亿/年，约 $6.3 万/秒）实时推演。'
  },
  ariaBar: { en: 'Live U.S. National Debt & Taxpayer Bill Ticker', zh: '美国国债与每人/每户月年账单时代广场滚屏条' }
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

function fmtUsdDec(n, digits = 2) {
  return '$' + n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function fmtUsdInt(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function fmtTrillion(n, digits = 2) {
  return '$' + (n / 1e12).toFixed(digits) + 'T';
}

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isIsoDate(val) {
  return typeof val === 'string' && ISO_DATE_RE.test(val);
}

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #su-debt-ticker {
      background: linear-gradient(180deg, #060911 0%, #0b101d 100%);
      border-bottom: 1.5px solid rgba(245, 158, 11, 0.55);
      box-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);
    }
    #su-debt-ticker [hidden] {
      display: none !important;
    }
    .su-led-viewport {
      position: relative;
      overflow: hidden;
      background: repeating-linear-gradient(
        0deg,
        rgba(255, 255, 255, 0.018) 0px,
        rgba(255, 255, 255, 0.018) 1px,
        transparent 1px,
        transparent 3px
      ), #03050a;
      border-top: 1px solid rgba(244, 63, 94, 0.28);
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 2.5%, #000 97.5%, transparent 100%);
      mask-image: linear-gradient(90deg, transparent 0%, #000 2.5%, #000 97.5%, transparent 100%);
    }
    .su-led-track {
      display: flex;
      width: max-content;
      will-change: transform;
      animation: su-led-scroll 120s linear infinite;
    }
    .su-led-viewport:hover .su-led-track,
    .su-led-viewport:focus-within .su-led-track {
      animation-play-state: paused;
    }
    @keyframes su-led-scroll {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }
    .su-led-glow-red {
      text-shadow: 0 0 8px rgba(244, 63, 94, 0.45);
    }
    .su-led-glow-amber {
      text-shadow: 0 0 8px rgba(251, 191, 36, 0.38);
    }
    @media (prefers-reduced-motion: reduce) {
      .su-led-viewport {
        overflow-x: auto;
        -webkit-mask-image: none;
        mask-image: none;
      }
      .su-led-track {
        animation: none;
      }
      .su-led-track [data-led-dup="1"] {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);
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
    return { ...BASELINE, ...parsed };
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
  const multiplier = snap.population / snap.taxpayers;

  const intPerPersonYr = estAnnualInterest / snap.population;
  const intPerPersonMo = intPerPersonYr / 12;
  const intPerPayerYr = estAnnualInterest / snap.taxpayers;
  const intPerPayerMo = intPerPayerYr / 12;
  const deficitPerPersonYr = snap.annualDeficit / snap.population;
  const deficitPerPersonMo = deficitPerPersonYr / 12;
  const deficitPerPayerYr = snap.annualDeficit / snap.taxpayers;
  const deficitPerPayerMo = deficitPerPayerYr / 12;
  const headroom = snap.debtCeiling - liveDebt;

  const utilitiesCombo = BILLS.electric + BILLS.gas + BILLS.water;
  const utilAndAuto = utilitiesCombo + BILLS.autoIns;
  const leftAfterUtilAuto = intPerPayerMo - utilAndAuto;
  const leftAfterUtilAutoYr = leftAfterUtilAuto * 12;

  return {
    liveDebt,
    deficitPerSec,
    estAnnualInterest,
    interestPerSec,
    debtPerPerson,
    debtPerPayer,
    multiplier,
    intPerPersonYr,
    intPerPersonMo,
    intPerPayerYr,
    intPerPayerMo,
    deficitPerPersonYr,
    deficitPerPersonMo,
    deficitPerPayerYr,
    deficitPerPayerMo,
    headroom,
    utilitiesCombo,
    utilAndAuto,
    leftAfterUtilAuto,
    leftAfterUtilAutoYr
  };
}

function fmtLiveSpan(key, val) {
  return `<span class="tabular-nums" data-led-val="${key}">${esc(val)}</span>`;
}

function buildMarqueeItems(m, lang) {
  const moInt = fmtUsdDec(m.intPerPayerMo, 2);
  const yrInt = fmtUsdDec(m.intPerPayerYr, 2);
  const moDef = fmtUsdDec(m.deficitPerPayerMo, 2);
  const yrDef = fmtUsdDec(m.deficitPerPayerYr, 2);
  const popInt = fmtUsdDec(m.intPerPersonMo, 2);
  const popIntYr = fmtUsdDec(m.intPerPersonYr, 2);
  const popDefMo = fmtUsdDec(m.deficitPerPersonMo, 2);
  const popDefYr = fmtUsdDec(m.deficitPerPersonYr, 2);
  const popDebt = fmtUsdDec(m.debtPerPerson, 2);
  const payerDebt = fmtUsdDec(m.debtPerPayer, 2);
  const xElec = (m.intPerPayerMo / BILLS.electric).toFixed(2);
  const xGas = (m.intPerPayerMo / BILLS.gas).toFixed(2);
  const xWater = (m.intPerPayerMo / BILLS.water).toFixed(2);
  const xUtil = (m.intPerPayerMo / m.utilitiesCombo).toFixed(2);
  const xAuto = (m.intPerPayerMo / BILLS.autoIns).toFixed(2);
  const xHealth = (m.intPerPayerMo / BILLS.healthFam).toFixed(2);
  const xGroc = (m.intPerPayerMo / BILLS.groceries).toFixed(2);
  const xDefGroc = (m.deficitPerPayerMo / BILLS.groceries).toFixed(2);
  const mult = m.multiplier.toFixed(2);
  const leftOver = fmtUsdDec(Math.max(0, m.leftAfterUtilAuto), 2);
  const leftOverYr = fmtUsdDec(Math.max(0, m.leftAfterUtilAutoYr), 2);
  const debtLive = fmtUsdDec(m.liveDebt, 2);

  const elecYr = fmtUsdInt(BILLS.electric * 12);
  const gasYr = fmtUsdInt(BILLS.gas * 12);
  const waterYr = fmtUsdInt(BILLS.water * 12);
  const utilYr = fmtUsdInt(m.utilitiesCombo * 12);
  const autoYr = fmtUsdInt(BILLS.autoIns * 12);
  const healthYr = fmtUsdInt(BILLS.healthFam * 12);
  const grocYr = fmtUsdInt(BILLS.groceries * 12);
  const utilAutoYr = fmtUsdInt(m.utilAndAuto * 12);

  if (lang === 'zh') {
    return [
      { tag: '人均欠债', cls: 'text-rose-400', html: `美债 ${fmtLiveSpan('debt', debtLive)} · 全美每人 ${fmtLiveSpan('popDebt', popDebt)}（含婴儿/免税户）→ 每纳税户实扛 ${fmtLiveSpan('payerDebt', payerDebt)}（${mult}×）` },
      { tag: '光付利息', cls: 'text-amber-300', html: `你每月 ${fmtLiveSpan('moInt', moInt)} · 每年 ${fmtLiveSpan('yrInt', yrInt)} /纳税户（全美每人均摊也达 ${fmtLiveSpan('popInt', popInt)}/月 · ${fmtLiveSpan('popIntYr', popIntYr)}/年）` },
      { tag: '⚡ 对比电费', cls: 'text-yellow-300', html: `每纳税户 ${fmtLiveSpan('moInt', moInt)}/月 · ${fmtLiveSpan('yrInt', yrInt)}/年 ≈ 电费（$${BILLS.electric}/月 · ${elecYr}/年）的 ${xElec} 倍` },
      { tag: '💧 水电燃气', cls: 'text-cyan-300', html: `每纳税户 ${fmtLiveSpan('moInt', moInt)}/月 · ${fmtLiveSpan('yrInt', yrInt)}/年 ≈ 燃气($${BILLS.gas}/月·${gasYr}/年) ${xGas}× · 水费($${BILLS.water}/月·${waterYr}/年) ${xWater}× · 三项合计($${m.utilitiesCombo}/月·${utilYr}/年) ${xUtil}×` },
      { tag: '🚗 对比车险', cls: 'text-orange-300', html: `每纳税户 ${fmtLiveSpan('moInt', moInt)}/月 · ${fmtLiveSpan('yrInt', yrInt)}/年 ≈ 全险车险（$${BILLS.autoIns}/月 · ${autoYr}/年）的 ${xAuto} 倍` },
      { tag: '🛒 对比买菜', cls: 'text-emerald-300', html: `每纳税户 ${fmtLiveSpan('moInt', moInt)}/月 · ${fmtLiveSpan('yrInt', yrInt)}/年 ≈ 全家买菜（$${BILLS.groceries}/月 · ${grocYr}/年）的 ${xGroc} 倍 —— 光利息就超全年饭钱` },
      { tag: '🏥 对比医保', cls: 'text-sky-300', html: `每纳税户 ${fmtLiveSpan('moInt', moInt)}/月 · ${fmtLiveSpan('yrInt', yrInt)}/年 ≈ 家庭医保自付（$${BILLS.healthFam}/月 · ${healthYr}/年）的 ${xHealth} 倍` },
      { tag: '组合账单', cls: 'text-amber-200', html: `光利息就能付清你全年水+电+燃气+全险车险（$${m.utilAndAuto}/月 · ${utilAutoYr}/年），还多烧 ${fmtLiveSpan('leftOver', leftOver)}/月 · ${fmtLiveSpan('leftOverYr', leftOverYr)}/年` },
      { tag: '税基失衡', cls: 'text-rose-300', text: `约 40% 家庭联邦个税为 $0（TPC 2025）—— 这份每人/每户月年账单由 1.116 亿缴个税户硬扛` },
      { tag: '🚨 每月新债', cls: 'text-rose-400', html: `每纳税户再背新债 +${fmtLiveSpan('moDef', moDef)}/月 · +${fmtLiveSpan('yrDef', yrDef)}/年（全美每人 +${fmtLiveSpan('popDefMo', popDefMo)}/月 · +${fmtLiveSpan('popDefYr', popDefYr)}/年）≈ 每年多背 ${xDefGroc} 年全家买菜钱` },
      { tag: '点击审计', cls: 'text-amber-300 underline decoration-amber-400/70', text: `这笔每月每年从你账上划走的钱，被谁借“公平份额”分走了？→` }
    ];
  }

  return [
    { tag: 'YOUR SHARE', cls: 'text-rose-400', html: `US DEBT ${fmtLiveSpan('debt', debtLive)} · ${fmtLiveSpan('popDebt', popDebt)}/person (all ages) → ${fmtLiveSpan('payerDebt', payerDebt)}/taxpayer (${mult}×)` },
    { tag: 'INTEREST ONLY', cls: 'text-amber-300', html: `YOU PAY ${fmtLiveSpan('moInt', moInt)}/mo · ${fmtLiveSpan('yrInt', yrInt)}/yr per taxpayer (vs. ${fmtLiveSpan('popInt', popInt)}/mo · ${fmtLiveSpan('popIntYr', popIntYr)}/yr per person)` },
    { tag: '⚡ ELECTRIC', cls: 'text-yellow-300', html: `Your ${fmtLiveSpan('moInt', moInt)}/mo · ${fmtLiveSpan('yrInt', yrInt)}/yr ≈ ${xElec}× electric bill ($${BILLS.electric}/mo · ${elecYr}/yr, EIA)` },
    { tag: '💧 UTILITIES', cls: 'text-cyan-300', html: `Your ${fmtLiveSpan('moInt', moInt)}/mo · ${fmtLiveSpan('yrInt', yrInt)}/yr ≈ ${xGas}× gas ($${BILLS.gas}/mo·${gasYr}/yr) · ${xWater}× water ($${BILLS.water}/mo·${waterYr}/yr) · ${xUtil}× ALL 3 ($${m.utilitiesCombo}/mo·${utilYr}/yr)` },
    { tag: '🚗 AUTO INS', cls: 'text-orange-300', html: `Your ${fmtLiveSpan('moInt', moInt)}/mo · ${fmtLiveSpan('yrInt', yrInt)}/yr ≈ ${xAuto}× full-coverage auto ins ($${BILLS.autoIns}/mo · ${autoYr}/yr)` },
    { tag: '🛒 GROCERIES', cls: 'text-emerald-300', html: `Your ${fmtLiveSpan('moInt', moInt)}/mo · ${fmtLiveSpan('yrInt', yrInt)}/yr ≈ ${xGroc}× family groceries ($${BILLS.groceries}/mo · ${grocYr}/yr) — interest alone` },
    { tag: '🏥 HEALTH', cls: 'text-sky-300', html: `Your ${fmtLiveSpan('moInt', moInt)}/mo · ${fmtLiveSpan('yrInt', yrInt)}/yr ≈ ${xHealth}× family health share ($${BILLS.healthFam}/mo · ${healthYr}/yr, KFF)` },
    { tag: 'BUNDLE', cls: 'text-amber-200', html: `Interest pays your Electric+Gas+Water+Auto Ins ($${m.utilAndAuto}/mo · ${utilAutoYr}/yr) with ${fmtLiveSpan('leftOver', leftOver)}/mo · ${fmtLiveSpan('leftOverYr', leftOverYr)}/yr left over` },
    { tag: 'NARROW BASE', cls: 'text-rose-300', text: `~40% of U.S. households owe $0 federal income tax (TPC 2025) — 111.6M tax-paying returns carry the load` },
    { tag: '🚨 NEW DEBT', cls: 'text-rose-400', html: `Every taxpayer adds +${fmtLiveSpan('moDef', moDef)}/mo · +${fmtLiveSpan('yrDef', yrDef)}/yr (+${fmtLiveSpan('popDefMo', popDefMo)}/mo · +${fmtLiveSpan('popDefYr', popDefYr)}/yr per person) ≈ ${xDefGroc} yrs of groceries/yr` },
    { tag: 'AUDIT', cls: 'text-amber-300 underline decoration-amber-400/70', text: `Who actually takes what "Fair Share" bills you every month & year? →` }
  ];
}

function renderMarqueeTrackHtml(items) {
  const chunk = items
    .map(
      (it) =>
        `<span class="inline-flex items-center gap-1.5 px-3.5 whitespace-nowrap"><span class="px-1 py-px rounded bg-slate-800/90 border border-slate-700/80 text-[9px] font-black tracking-wider text-slate-300">${esc(it.tag)}</span><strong class="${esc(it.cls)} font-extrabold tracking-tight">${it.html ?? esc(it.text)}</strong><span class="text-amber-500/50 pl-2" aria-hidden="true">◆</span></span>`
    )
    .join('');
  return `<div class="inline-flex items-center py-1">${chunk}</div><div class="inline-flex items-center py-1" data-led-dup="1" aria-hidden="true">${chunk}</div>`;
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

  ensureStyles();

  let lang = detectLang();
  let snap = loadCache() || { ...BASELINE };
  let popOpen = false;
  let collapsed = isCollapsedPref();
  let lastMarqueeKey = '';
  const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const root = document.createElement('div');
  root.id = 'su-debt-ticker';
  root.className = 'su-tts-ignore relative z-30 w-full text-slate-100 select-none';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', t('ariaBar', lang));

  root.innerHTML = `
    <div data-debt-full>
      <div class="max-w-7xl mx-auto px-2.5 sm:px-6 py-1 flex items-center justify-between gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs font-mono">
        <div class="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 overflow-hidden">
          <span class="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 py-0.5 rounded bg-rose-600/25 border border-rose-500/60 text-rose-300 text-[9px] sm:text-[10px] font-black tracking-widest shrink-0">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 ${reducedMotion ? '' : 'animate-pulse'}"></span>
            <span data-debt-badge>EST</span>
          </span>

          <span class="inline-flex items-baseline gap-1 whitespace-nowrap shrink-0">
            <span class="hidden sm:inline text-slate-400 font-bold text-[10px]" data-lbl-debt></span>
            <strong data-val-debt class="hidden sm:inline su-led-glow-red text-rose-400 font-black tabular-nums tracking-tight text-xs sm:text-[13px]"></strong>
            <strong data-val-debt-short class="sm:hidden su-led-glow-red text-rose-400 font-black tabular-nums tracking-tight text-[11px]"></strong>
          </span>

          <span class="text-slate-700 shrink-0" aria-hidden="true">|</span>

          <span class="inline-flex items-baseline gap-1 whitespace-nowrap shrink-0 min-w-0">
            <span class="hidden md:inline text-slate-300 text-[10px] font-semibold" data-lbl-payer-prefix></span>
            <span class="inline-flex items-baseline">
              <strong data-val-payer-mo class="hidden sm:inline su-led-glow-amber text-amber-300 font-black tabular-nums text-xs sm:text-[13px]"></strong>
              <strong data-val-payer-mo-short class="sm:hidden su-led-glow-amber text-amber-300 font-black tabular-nums text-[11px]"></strong>
              <span class="text-amber-200/90 text-[9.5px] sm:text-[10px] font-bold" data-lbl-payer-mo-suf></span>
            </span>
            <span class="text-slate-500 text-[9.5px] sm:text-[10px]" aria-hidden="true">·</span>
            <span class="inline-flex items-baseline">
              <strong data-val-payer-yr class="hidden sm:inline su-led-glow-amber text-amber-300 font-black tabular-nums text-xs sm:text-[13px]"></strong>
              <strong data-val-payer-yr-short class="sm:hidden su-led-glow-amber text-amber-300 font-black tabular-nums text-[11px]"></strong>
              <span class="text-amber-200/90 text-[9.5px] sm:text-[10px] font-bold sm:hidden" data-lbl-payer-yr-mob></span>
              <span class="hidden sm:inline text-slate-300 text-[10px] font-semibold" data-lbl-payer-yr-suf></span>
            </span>
            <span class="hidden lg:inline text-rose-300 text-[10px] font-extrabold cursor-help" data-lbl-payer-zero></span>
          </span>

          <span class="hidden xl:inline text-slate-700 shrink-0" aria-hidden="true">|</span>

          <span class="hidden xl:inline-flex items-baseline gap-1 whitespace-nowrap shrink-0">
            <strong data-val-per-payer class="text-orange-300 font-extrabold tabular-nums"></strong>
            <span class="text-slate-400 text-[10px]" data-lbl-payer-total></span>
          </span>
        </div>

        <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <a href="${esc(FAIR_SHARE_URL)}" data-link-fair-share
             class="px-1.5 sm:px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/50 text-[10px] font-black tracking-tight transition no-underline whitespace-nowrap">
            <span class="hidden sm:inline" data-lbl-fair-share-full></span>
            <span class="sm:hidden" data-lbl-fair-share-short></span>
          </a>
          <button type="button" data-debt-info aria-expanded="false"
                  class="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-bold transition cursor-pointer">
            ⓘ <span class="hidden md:inline" data-lbl-details></span>
          </button>
          <button type="button" data-debt-collapse
                  class="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center justify-center text-xs font-bold leading-none transition cursor-pointer">
            −
          </button>
        </div>
      </div>

      <a href="${esc(FAIR_SHARE_URL)}"
         data-led-link
         class="su-led-viewport block w-full font-mono text-[10.5px] sm:text-[11px] no-underline hover:bg-slate-900/60 transition">
        <div class="su-led-track" data-led-track></div>
      </a>
    </div>

    <div data-debt-mini hidden class="max-w-7xl mx-auto px-3 sm:px-6 py-0.5 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-300">
      <button type="button" data-debt-expand class="inline-flex items-center gap-1.5 hover:text-white transition cursor-pointer min-w-0 truncate">
        <span class="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
        <span data-lbl-expand class="truncate"></span>
        <strong data-val-mini-debt class="text-rose-400 tabular-nums font-extrabold shrink-0"></strong>
        <strong data-val-mini-mo class="hidden sm:inline text-amber-300 tabular-nums font-extrabold shrink-0"></strong>
      </button>
      <div class="flex items-center gap-2 shrink-0">
        <a href="${esc(FAIR_SHARE_URL)}" data-mini-fair-share class="text-amber-300 hover:text-amber-200 font-bold no-underline whitespace-nowrap"></a>
        <button type="button" data-debt-expand-btn class="text-slate-400 hover:text-white px-1 cursor-pointer">+</button>
      </div>
    </div>

    <div data-debt-popover hidden
         class="absolute left-2 right-2 sm:left-auto sm:right-6 top-[calc(100%+6px)] z-[60] sm:w-[min(94vw,510px)] rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-2xl p-4 space-y-3 text-xs select-text max-h-[82vh] overflow-y-auto">
      <div class="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div class="space-y-0.5">
          <div class="font-black text-sm text-slate-950 dark:text-white leading-snug" data-pop-title></div>
          <div class="font-mono text-[10px] font-bold text-rose-700 dark:text-rose-400" data-pop-source></div>
        </div>
        <button type="button" data-pop-close class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer">×</button>
      </div>

      <div class="space-y-1.5">
        <div class="font-mono text-[10px] font-black tracking-wider text-rose-700 dark:text-rose-400" data-sec-core></div>
        <dl class="space-y-1.5 font-mono text-[11px]" data-pop-rows-core></dl>
      </div>

      <div class="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div class="font-mono text-[10px] font-black tracking-wider text-amber-700 dark:text-amber-300" data-sec-bills></div>
        <dl class="space-y-1.5 font-mono text-[11px]" data-pop-rows-bills></dl>
        <p class="text-[11px] font-bold text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-lg px-2.5 py-1.5" data-bill-combo></p>
      </div>

      <p class="text-[10.5px] leading-relaxed text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/70 rounded-xl p-2.5 border border-slate-200 dark:border-slate-800" data-pop-method></p>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <a href="${esc(FAIR_SHARE_URL)}" data-pop-fair-share
           class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-mono text-[11px] font-black no-underline transition shadow-sm">
        </a>
        <div class="flex flex-wrap gap-2.5 font-mono text-[10px] font-bold">
          <a href="https://fiscaldata.treasury.gov/datasets/debt-to-the-penny/debt-to-the-penny" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-300 hover:underline">Treasury ↗</a>
          <a href="https://taxpolicycenter.org/fiscal-facts/who-will-pay-no-federal-individual-income-tax-2025" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-300 hover:underline">TPC ↗</a>
          <a href="https://www.eia.gov/electricity/data.php" target="_blank" rel="noopener noreferrer" class="text-blue-700 dark:text-blue-300 hover:underline">EIA ↗</a>
        </div>
      </div>
    </div>
  `;

  container.insertBefore(root, container.firstChild);

  const fullEl = root.querySelector('[data-debt-full]');
  const miniEl = root.querySelector('[data-debt-mini]');
  const popoverEl = root.querySelector('[data-debt-popover]');
  const infoBtn = root.querySelector('[data-debt-info]');
  const ledTrackEl = root.querySelector('[data-led-track]');

  function syncLabels() {
    root.setAttribute('aria-label', t('ariaBar', lang));
    root.querySelector('[data-debt-badge]').textContent = snap.source === 'live' ? t('badgeLive', lang) : t('badgeEst', lang);
    root.querySelector('[data-lbl-debt]').textContent = t('debtLabel', lang);
    root.querySelector('[data-lbl-payer-prefix]').textContent = t('payerIntPrefix', lang);
    root.querySelector('[data-lbl-payer-mo-suf]').textContent = t('payerMoSuffix', lang);
    root.querySelector('[data-lbl-payer-yr-mob]').textContent = lang === 'zh' ? '/年' : '/yr';
    root.querySelector('[data-lbl-payer-yr-suf]').textContent = t('payerYrSuffix', lang);
    const zeroTagEl = root.querySelector('[data-lbl-payer-zero]');
    zeroTagEl.textContent = t('payerZeroTaxTag', lang);
    zeroTagEl.title = t('payerZeroTaxTitle', lang);
    root.querySelector('[data-lbl-payer-total]').textContent = t('payerTotalLabel', lang);
    root.querySelector('[data-lbl-fair-share-full]').textContent = t('fairShareBtn', lang);
    root.querySelector('[data-lbl-fair-share-short]').textContent = t('fairShareShortBtn', lang);
    root.querySelector('[data-link-fair-share]').title = t('fairShareTitle', lang);
    root.querySelector('[data-led-link]').title = t('fairShareTitle', lang);
    root.querySelector('[data-mini-fair-share]').textContent = t('fairShareBtn', lang);
    root.querySelector('[data-pop-fair-share]').textContent = t('fairShareBtn', lang);
    root.querySelector('[data-lbl-details]').textContent = t('details', lang);
    root.querySelector('[data-debt-collapse]').setAttribute('aria-label', t('collapse', lang));
    root.querySelector('[data-debt-collapse]').title = t('collapse', lang);
    root.querySelector('[data-lbl-expand]').textContent = t('expand', lang);
    root.querySelector('[data-pop-title]').textContent = t('popTitle', lang);
    root.querySelector('[data-pop-source]').textContent =
      snap.source === 'live'
        ? `${t('popSourceLive', lang)} · ${snap.recordDate}`
        : `${t('popSourceBase', lang)} · ${snap.recordDate}`;
    root.querySelector('[data-sec-core]').textContent = t('secCore', lang);
    root.querySelector('[data-sec-bills]').textContent = t('secBills', lang);
    root.querySelector('[data-pop-method]').textContent = t('method', lang);
  }

  function renderDl(el, rows) {
    el.innerHTML = rows
      .map(
        ([k, v, cls]) =>
          `<div class="flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-x-2 gap-y-0.5"><dt class="text-slate-600 dark:text-slate-400">${esc(k)}</dt><dd class="tabular-nums text-right shrink-0 ml-auto ${cls}">${esc(v)}</dd></div>`
      )
      .join('');
  }

  function renderValues(forceMarquee = false) {
    const m = computeLiveMetrics(snap);
    const perMo = lang === 'zh' ? '/月' : '/mo';
    const perYr = lang === 'zh' ? '/年' : '/yr';

    const debtDec = fmtUsdDec(m.liveDebt, 2);
    const debtShort = fmtTrillion(m.liveDebt, 2);
    const popDebtDec = fmtUsdDec(m.debtPerPerson, 2);
    const payerDebtDec = fmtUsdDec(m.debtPerPayer, 2);
    const moIntDec = fmtUsdDec(m.intPerPayerMo, 2);
    const yrIntDec = fmtUsdDec(m.intPerPayerYr, 2);
    const moIntShort = fmtUsdInt(m.intPerPayerMo);
    const yrIntShort = fmtUsdInt(m.intPerPayerYr);
    const popIntDec = fmtUsdDec(m.intPerPersonMo, 2);
    const popIntYrDec = fmtUsdDec(m.intPerPersonYr, 2);
    const moDefDec = fmtUsdDec(m.deficitPerPayerMo, 2);
    const yrDefDec = fmtUsdDec(m.deficitPerPayerYr, 2);
    const popDefMoDec = fmtUsdDec(m.deficitPerPersonMo, 2);
    const popDefYrDec = fmtUsdDec(m.deficitPerPersonYr, 2);
    const leftOverDec = fmtUsdDec(Math.max(0, m.leftAfterUtilAuto), 2);
    const leftOverYrDec = fmtUsdDec(Math.max(0, m.leftAfterUtilAutoYr), 2);

    root.querySelector('[data-val-debt]').textContent = debtDec;
    root.querySelector('[data-val-debt-short]').textContent = debtShort;
    root.querySelector('[data-val-mini-debt]').textContent = fmtTrillion(m.liveDebt, 4);
    root.querySelector('[data-val-mini-mo]').textContent = `${moIntShort}${perMo} · ${yrIntShort}${perYr}`;
    root.querySelector('[data-val-payer-mo]').textContent = moIntDec;
    root.querySelector('[data-val-payer-mo-short]').textContent = moIntShort;
    root.querySelector('[data-val-payer-yr]').textContent = yrIntDec;
    root.querySelector('[data-val-payer-yr-short]').textContent = yrIntShort;
    root.querySelector('[data-val-per-payer]').textContent = payerDebtDec;

    // Rebuild marquee structure only when language or integer multipliers shift; tick dollar spans in place every 250ms
    const marqueeKey = `${lang}|${Math.round(m.intPerPayerMo)}|${Math.round(m.deficitPerPayerMo)}`;
    if (forceMarquee || marqueeKey !== lastMarqueeKey) {
      lastMarqueeKey = marqueeKey;
      ledTrackEl.innerHTML = renderMarqueeTrackHtml(buildMarqueeItems(m, lang));
    } else {
      const liveMap = {
        debt: debtDec,
        popDebt: popDebtDec,
        payerDebt: payerDebtDec,
        moInt: moIntDec,
        yrInt: yrIntDec,
        popInt: popIntDec,
        popIntYr: popIntYrDec,
        moDef: moDefDec,
        yrDef: yrDefDec,
        popDefMo: popDefMoDec,
        popDefYr: popDefYrDec,
        leftOver: leftOverDec,
        leftOverYr: leftOverYrDec
      };
      ledTrackEl.querySelectorAll('[data-led-val]').forEach((el) => {
        const next = liveMap[el.dataset.ledVal];
        if (next && el.textContent !== next) el.textContent = next;
      });
    }

    if (popOpen) {
      const headroomTxt =
        m.headroom >= 0
          ? `${fmtTrillion(snap.debtCeiling, 2)} (${lang === 'zh' ? '余' : 'left'} ${fmtUsdDec(m.headroom / 1e9, 2)}B)`
          : `${fmtTrillion(snap.debtCeiling, 2)} (${lang === 'zh' ? '已超' : 'over'} ${fmtUsdDec(Math.abs(m.headroom) / 1e9, 2)}B)`;

      renderDl(root.querySelector('[data-pop-rows-core]'), [
        [t('rowGross', lang), debtDec, 'text-rose-700 dark:text-rose-400 font-black'],
        [t('rowAsOf', lang), snap.recordDate, 'text-slate-900 dark:text-slate-100 font-bold'],
        [t('rowCap', lang), headroomTxt, 'text-amber-700 dark:text-amber-300 font-bold'],
        [t('rowPerPop', lang), `${popDebtDec} · ${popIntDec}${perMo} (${popIntYrDec}${perYr})`, 'text-slate-800 dark:text-slate-200 font-bold'],
        [t('rowPerPayer', lang), `${payerDebtDec} · ${moIntDec}${perMo} (${yrIntDec}${perYr})`, 'text-rose-700 dark:text-rose-400 font-black'],
        [t('rowDeficitPop', lang), `+${popDefMoDec}${perMo} · +${popDefYrDec}${perYr}`, 'text-slate-800 dark:text-slate-200 font-bold'],
        [t('rowDeficitMo', lang), `+${moDefDec}${perMo} · +${yrDefDec}${perYr}`, 'text-rose-700 dark:text-rose-400 font-extrabold'],
        [t('rowRate', lang), `${snap.avgRatePct.toFixed(3)}% (${snap.rateDate})`, 'text-slate-900 dark:text-slate-100 font-bold'],
        [t('rowZeroTax', lang), `~${snap.zeroTaxSharePct}% (~${lang === 'zh' ? '7,600 万户' : '76M units'})`, 'text-amber-700 dark:text-amber-300 font-bold']
      ]);

      const multLbl = (denom) => {
        const ratio = (m.intPerPayerMo / denom).toFixed(2);
        return lang === 'zh' ? `${ratio} 倍 (${moIntShort}${perMo} · ${yrIntShort}${perYr})` : `${ratio}× (${moIntShort}${perMo} · ${yrIntShort}${perYr})`;
      };
      renderDl(root.querySelector('[data-pop-rows-bills]'), [
        [t('rowBillElectric', lang), multLbl(BILLS.electric), 'text-amber-700 dark:text-amber-300 font-black'],
        [t('rowBillUtil', lang), multLbl(m.utilitiesCombo), 'text-amber-700 dark:text-amber-300 font-black'],
        [t('rowBillAuto', lang), multLbl(BILLS.autoIns), 'text-orange-700 dark:text-orange-300 font-black'],
        [t('rowBillHealth', lang), multLbl(BILLS.healthFam), 'text-sky-700 dark:text-sky-300 font-extrabold'],
        [t('rowBillGrocery', lang), multLbl(BILLS.groceries), 'text-emerald-700 dark:text-emerald-300 font-black']
      ]);

      const utilAutoYr = fmtUsdInt(m.utilAndAuto * 12);
      const comboNote =
        lang === 'zh'
          ? `光是每纳税户利息（${moIntShort}/月 · ${yrIntShort}/年），就够你付清全年水+电+燃气+全险车险（$${m.utilAndAuto}/月 · ${utilAutoYr}/年），还多烧约 ${fmtUsdInt(Math.max(0, m.leftAfterUtilAuto))}/月（约 ${fmtUsdInt(Math.max(0, m.leftAfterUtilAutoYr))}/年）。`
          : `Interest alone (${moIntShort}/mo · ${yrIntShort}/yr per taxpayer) pays your Electric + Gas + Water + Auto Insurance ($${m.utilAndAuto}/mo · ${utilAutoYr}/yr) with ~${fmtUsdInt(Math.max(0, m.leftAfterUtilAuto))}/mo (~${fmtUsdInt(Math.max(0, m.leftAfterUtilAutoYr))}/yr) left over.`;
      root.querySelector('[data-bill-combo]').textContent = comboNote;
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
    renderValues(true);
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
      renderValues(true);
    }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  syncLabels();
  applyCollapsed();
  renderValues(true);

  // Smooth live tick every 250ms (or 2s when user prefers reduced motion)
  const intervalMs = reducedMotion ? 2000 : TICK_MS;
  setInterval(() => {
    if (!document.hidden) renderValues(false);
  }, intervalMs);

  // Refresh from official U.S. Treasury Fiscal Data API if cache is missing or stale
  if (!loadCache()) {
    fetchTreasuryLive().then((live) => {
      if (live) {
        snap = live;
        syncLabels();
        renderValues(true);
      }
    });
  }
}
