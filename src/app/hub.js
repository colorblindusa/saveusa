import { loadBaseData, REPO_ROOT_URL } from '../core/loader.js';
import { getInitialLang, saveLang, t, escapeHtml } from '../core/i18n.js';
import { getInitialTheme, applyTheme, getAccent } from '../core/theme.js';
import { renderHeader, renderFooter } from '../components/shell.js';
import { mountComments } from '../components/comments.js';
import { mountSiteSearch } from '../components/site-search.js';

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
    <div id="header-root" class="sm:sticky sm:top-0 z-40 border-b border-slate-200 dark:border-slate-800">
      <div id="header-inner"></div>
      <div id="search-root"></div>
    </div>
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div id="hub-content-root" class="space-y-8"></div>
      <div id="comments-root"></div>
    </main>
    <div id="footer-root"></div>
  `;

  const headerInner = rootEl.querySelector('#header-inner');
  const searchRoot = rootEl.querySelector('#search-root');
  const contentRoot = rootEl.querySelector('#hub-content-root');
  const commentsRoot = rootEl.querySelector('#comments-root');
  const footerRoot = rootEl.querySelector('#footer-root');

  const searchCtrl = mountSiteSearch(searchRoot, {
    lang: state.lang,
    ui,
    variant: 'embedded'
  });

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

    headerInner.innerHTML = renderHeader(state, { mode: 'hub' });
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
        <nav aria-label="Quick Links" class="flex flex-wrap gap-2 pt-1 font-mono text-[11px] font-extrabold">
          <a href="#standalone-audits" class="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 hover:opacity-90 transition no-underline">
            ${lang === 'zh' ? '🧭 独立专页与计算器 (9) ↓' : '🧭 Standalone Audits & Calc (9) ↓'}
          </a>
          <a href="#reports" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition no-underline">
            ${lang === 'zh' ? `📊 交互式报告 (${registry.reports.length}) ↓` : `📊 Interactive Reports (${registry.reports.length}) ↓`}
          </a>
          <a href="${escapeHtml(new URL('education-pipeline-audit.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-300 hover:opacity-90 transition no-underline">
            🏛️ education-pipeline-audit.html
          </a>
          <a href="${escapeHtml(new URL('global-talent-race-audit.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-900 dark:text-blue-300 hover:opacity-90 transition no-underline">
            🌏 global-talent-race-audit.html
          </a>
          <a href="${escapeHtml(new URL('immigrant-self-defense-trap.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-900 dark:text-blue-300 hover:opacity-90 transition no-underline">
            🎓 immigrant-self-defense-trap.html
          </a>
          <a href="${escapeHtml(new URL('rule-of-law-logic-audit.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-950/70 text-red-900 dark:text-red-200 hover:opacity-90 transition no-underline">
            📐 rule-of-law-logic-audit.html
          </a>
          <a href="${escapeHtml(new URL('wakeup.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-200 hover:opacity-90 transition no-underline">
            🕯️ wakeup.html
          </a>
          <a href="${escapeHtml(new URL('obama.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 hover:opacity-90 transition no-underline">
            ⚖️ obama.html
          </a>
          <a href="${escapeHtml(new URL('city-on-a-hill.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-sky-100 dark:bg-sky-950/70 text-sky-900 dark:text-sky-300 hover:opacity-90 transition no-underline">
            🗽 city-on-a-hill.html
          </a>
          <a href="${escapeHtml(new URL('price-of-a-vote.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-300 hover:opacity-90 transition no-underline">
            🧮 price-of-a-vote.html
          </a>
          <a href="${escapeHtml(new URL('medical-quality-audit.html', REPO_ROOT_URL).href)}" class="px-3 py-1.5 rounded-lg bg-teal-100 dark:bg-teal-950/70 text-teal-900 dark:text-teal-300 hover:opacity-90 transition no-underline">
            🩺 medical-quality-audit.html
          </a>
        </nav>
      </section>

      <section id="standalone-audits" class="space-y-3 scroll-mt-20" aria-label="Standalone Audits">
        <div class="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h3 class="text-sm sm:text-base font-black text-slate-950 dark:text-white tracking-tight">
            ${lang === 'zh' ? '独立深度审计专页与交互计算器（9）' : 'Standalone Deep-Dive Audits & Calculator (9)'}
          </h3>
          <span class="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
            ${lang === 'zh' ? '晋升漏斗 · 中美人才战 · 驱逐学者续篇 · 四幕逻辑与14修正案 · 清醒宣言 · 奥巴马时期 · 内部腐败/两党夹杀 · 选票账本 · 医学院审计' : 'Master Pipeline · Talent Race · Scholar Self-Harm · Four-Act & 14th Amend. Audit · Wake Up Declaration · Obama Era · Internal Rot / Dual Squeeze · Vote Ledger · Medical Quality'}
          </span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <a href="${escapeHtml(new URL('education-pipeline-audit.html', REPO_ROOT_URL).href)}" class="md:col-span-2 su-card su-card-hover rounded-2xl p-5 sm:p-6 border-l-4 border-l-indigo-600 dark:border-l-indigo-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-underline group bg-indigo-50/40 dark:bg-indigo-950/20">
          <div class="space-y-1.5 max-w-4xl">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-mono text-[11px] font-extrabold">
              <span>🏛️</span>
              <span>${lang === 'zh' ? '串联全局核心审计 · 1990–2026' : 'KEYSTONE MASTER AUDIT · 1990–2026'}</span>
            </span>
            <h3 class="text-base sm:text-xl font-black text-slate-950 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition leading-snug">
              ${lang === 'zh' ? '从历史契机到制度分裂：国会、奥巴马时期 OCR、高中成绩注水与 SFFA 后晋升漏斗全局审计' : 'The Broken Merit Pipeline: Congress, Obama-Era OCR, HS Grade Inflation & Post-SFFA Admissions'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '一根主线打通全站：两党国会 NCLB/ESSA → 奥巴马 34 份 OCR 指引、42 州豁免与“差别影响” → 高中 GPA 注水与 UCSD 2025（满分 4.0 补习中小学数学）→ 2026 SAT 1400+/1500+ 硬基线 → MIT vs 杜克/耶鲁分化 → 医学院审计。' : 'Links the entire platform: NCLB/ESSA → Obama 34 OCR docs, 42-state waivers & disparate impact → HS GPA inflation & UCSD 2025 → 2026 SAT 1400+/1500+ baseline → MIT vs. Duke/Yale → Medical School Audit.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
            ${lang === 'zh' ? '打开全局主线 →' : 'Open Master Audit →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('global-talent-race-audit.html', REPO_ROOT_URL).href)}" class="md:col-span-2 su-card su-card-hover rounded-2xl p-5 sm:p-6 border-l-4 border-l-blue-600 dark:border-l-blue-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-underline group bg-blue-50/40 dark:bg-blue-950/20">
          <div class="space-y-1.5 max-w-4xl">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600 text-white font-mono text-[11px] font-extrabold">
              <span>🌏</span>
              <span>${lang === 'zh' ? '国际竞争延伸审计 · 1998–2026' : 'GLOBAL TALENT RACE AUDIT · 1998–2026'}</span>
            </span>
            <h3 class="text-base sm:text-xl font-black text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-300 transition leading-snug">
              ${lang === 'zh' ? '国际竞争失衡审计：美国教育退化如何撞上中国 1999 扩招、PISA 2025、理工博士与黄仁勋预警' : 'US–China Talent & Education Race: 1999 Expansion, PISA 2025, STEM PhDs & Jensen Huang Fact-Check'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '承接国内教育漏斗审计：1999 扩招 108 万 → 2026 预计 1,270 万毕业生、PISA 2025 数学（京沪苏浙* 612 vs. 美国 463）、卡内基 NeurIPS 2025（57% 出身 / 41% 工作地）、黄仁勋原话逐条核查、Stanford AI Index 2026（2.7% 差距与赴美学者 −89%）及 2025 电力 550 GW vs. 53 GW。' : 'Companion to the domestic pipeline audit: 1999 boom (1.08M → 12.7M grads), PISA 2025 math (B-S-J-Z* 612 vs. U.S. 463), Carnegie NeurIPS 2025 (57% origin / 41% workplace), Jensen Huang fact-check, Stanford AI Index 2026 (2.7% gap, −89% inflows) & 2025 power (550 GW vs. 53 GW).'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-blue-700 dark:text-blue-300 whitespace-nowrap">
            ${lang === 'zh' ? '打开国际审计 →' : 'Open Global Audit →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('immigrant-self-defense-trap.html', REPO_ROOT_URL).href)}" class="md:col-span-2 su-card su-card-hover rounded-2xl p-5 sm:p-6 border-l-4 border-l-purple-600 dark:border-l-purple-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-underline group bg-purple-50/40 dark:bg-purple-950/20">
          <div class="space-y-1.5 max-w-4xl">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-600 text-white font-mono text-[11px] font-extrabold">
              <span>🎓</span>
              <span>${lang === 'zh' ? '国际竞争续篇 · 2015–2026' : 'GLOBAL COMPETITION FOLLOW-UP · 2015–2026'}</span>
            </span>
            <h3 class="text-base sm:text-xl font-black text-slate-950 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-300 transition leading-snug">
              ${lang === 'zh' ? '自毁长城：猎巫逼走华人学者、普林斯顿博士遭 ICE 逮捕与国会失能' : 'Driving Out the Best Minds: Scholar Witch-Hunts, Princeton PhD ICE Arrest & Congress'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '承接 global-talent-race-audit.html：“中国行动计划”错案（77 案仅约 1/3 定罪，吴瑛无指控离世）、19,955 名华裔学者离美（72% 感不安全 / 89% 仍愿助美领先）、2026.11–12 普林斯顿神经科学博士谢翌机场被捕案，对照中国 2025.10 免担保 K 签与国会演戏不修法。' : 'Follow-up to global-talent-race-audit.html: China Initiative overreach (77 cases, ~1/3 convicted, Jane Ying Wu tragedy), 19,955 departing scientists (72% unsafe / 89% still wanting U.S. leadership), Eva Yi Xie (Bronx Science → MIT → Princeton) ICE arrest, China K-Visa & Congressional theater.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-purple-700 dark:text-purple-300 whitespace-nowrap">
            ${lang === 'zh' ? '打开国际续篇 →' : 'Open Follow-Up →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('rule-of-law-logic-audit.html', REPO_ROOT_URL).href)}" class="md:col-span-2 su-card su-card-hover rounded-2xl p-5 sm:p-6 border-l-4 border-l-red-600 dark:border-l-red-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-underline group bg-red-50/40 dark:bg-red-950/20">
          <div class="space-y-1.5 max-w-4xl">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600 text-white font-mono text-[11px] font-extrabold">
              <span>📐</span>
              <span>${lang === 'zh' ? '四幕逻辑与第十四修正案审计 · 2019–2027' : 'FOUR-ACT LOGIC & 14TH AMEND. AUDIT · 2019–2027'}</span>
            </span>
            <h3 class="text-base sm:text-xl font-black text-slate-950 dark:text-white group-hover:text-red-700 dark:group-hover:text-red-300 transition leading-snug">
              ${lang === 'zh' ? '四幕合拢：从写废的法条、放回街头的惯犯，到第十四修正案下的合法自救' : 'Four-Act Logic & 14th Amendment Audit: Statutes, Courts, Voter Fork & Self-Rescue'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '全程不写情绪化标签，只摆公开记录与判例：第一幕立法“一刀切”阈值与 NRF 2019–2025 双向验证（2025 安防升级后 -12.4%）；第二幕司法端 Salerno (1987) + USSC (2x) + DCJ 2025 高风险未结案重罪翻倍；第三幕支持群体二选一逻辑叉路；第四幕对照 8 项最高法院判例（含 McDonald/Bruen/Rahimi、Armstrong 与 Sparf）划清三条正当自救路径与红线。' : 'Zero labels—only public records & precedent: Act I blanket thresholds & NRF 2019–2025 (-12.4% after 2025 store defense); Act II Salerno (1987) + USSC (2x) + DCJ 2025 doubled high-risk felony re-arrest; Act III binary logic fork; Act IV 14th Amendment self-rescue & boundaries across 8 SCOTUS rulings (incl. McDonald/Bruen/Rahimi, Armstrong & Sparf).'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-red-700 dark:text-red-300 whitespace-nowrap">
            ${lang === 'zh' ? '打开四幕审计 →' : 'Open Four-Act Audit →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('wakeup.html', REPO_ROOT_URL).href)}" class="md:col-span-2 su-card su-card-hover rounded-2xl p-5 sm:p-6 border-l-4 border-l-rose-600 dark:border-l-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-underline group bg-rose-50/40 dark:bg-rose-950/20">
          <div class="space-y-1.5 max-w-4xl">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-mono text-[11px] font-extrabold">
              <span>🕯️</span>
              <span>${lang === 'zh' ? '清醒宣言 · 2026.12.30' : 'PERSONAL DECLARATION · DEC 30, 2026'}</span>
            </span>
            <h3 class="text-base sm:text-xl font-black text-slate-950 dark:text-white group-hover:text-rose-700 dark:group-hover:text-amber-300 transition leading-snug">
              ${lang === 'zh' ? '清醒宣言：我是怎么从相信美国梦，走到彻底清醒的' : 'Wake Up: From Believing in the American Dream to Clear-Eyed Resolve'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '六个递进节点写透普通守法者的心路：从街头提醒、福利依赖与零元购，到美甲店/按摩店/梁杰财案、米歇尔·奥巴马 2024 播客原话、布鲁克林选情、国债爆表与基建翻车——拒绝暴戾，以 1999 扩招后精英的清醒、自由市场价值与一手事实发声反击。' : 'A 6-step common-sense chronicle from pocket-cash warnings, dependency cycles & retail theft to nail salon/massage-parlor tragedies, Jacky Liang, Michelle Obama’s 2024 podcast clip, Brooklyn voting history, $40.7T+ debt & failing infrastructure—answered through post-1999 merit, free-market value & facts.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-rose-700 dark:text-amber-300 whitespace-nowrap">
            ${lang === 'zh' ? '阅读宣言 →' : 'Read Declaration →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('obama.html', REPO_ROOT_URL).href)}" class="su-card su-card-hover rounded-2xl p-5 border-l-4 border-l-amber-500 flex flex-col justify-between gap-3 no-underline group">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 font-mono text-[11px] font-extrabold">
              <span>⚖️</span>
              <span>${lang === 'zh' ? '独立审计专页 · 2009–2026' : 'STANDALONE AUDIT · 2009–2026'}</span>
            </span>
            <h3 class="text-base sm:text-lg font-black text-slate-950 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition leading-snug">
              ${lang === 'zh' ? '从“我为什么不去抢你”到宪政根基受损：布鲁克林双铁盘实证' : 'From “Why Wouldn’t I Rob You?” to Constitutional Erosion & Brooklyn U-Shape'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '米歇尔·奥巴马原话、$1.2 万亿+ 账本、2009–2026 因果链、布鲁克林选票与 ACS 普查数据、Mosby / 砍警力 / Feeding Our Future、2018 vs 2026 三案对照及梁杰财死局。' : 'Michelle Obama’s quote, $1.2T+/yr ledger, 2009–2026 causality chain, Brooklyn voting & ACS data, Mosby / Defund Police / Feeding Our Future, 2018 vs 2026 3-case matrix, and Jacky Liang.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-amber-700 dark:text-amber-400">
            ${lang === 'zh' ? '打开专页 →' : 'Open Audit →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('city-on-a-hill.html', REPO_ROOT_URL).href)}" class="su-card su-card-hover rounded-2xl p-5 border-l-4 border-l-sky-600 dark:border-l-sky-400 flex flex-col justify-between gap-3 no-underline group">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/70 text-sky-900 dark:text-sky-300 font-mono text-[11px] font-extrabold">
              <span>🗽</span>
              <span>${lang === 'zh' ? '内部腐败与双向审计 · 1990–2026' : 'INTERNAL ROT & DUAL AUDIT · 1990–2026'}</span>
            </span>
            <h3 class="text-base sm:text-lg font-black text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition leading-snug">
              ${lang === 'zh' ? '内部腐败与两党夹杀：“无法反抗”陷阱、梁杰财 12 月进展与“山巅之城”危机' : 'Internal Rot & Dual Squeeze: Self-Defense Trap, Jacky Liang Dec ’26 & “City on a Hill”'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '已完整并入原“无法反抗”陷阱专题：并排核查奥巴马→纽约零问责与 2025–2026 严打合法移民、6 大未定罪先罚机制、梁杰财 12 月最新进展与四重无解假设，及全部移民叠加街头失控的后果。' : 'Now includes the full merged self-defense trap: Obama-to-NYC leniency vs. 2025–2026 legal-immigration curbs, 6 pre-conviction mechanisms, Jacky Liang Dec ’26 timeline & 4-scenario counterfactuals, and all-immigrants × obama.html stacking.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-sky-700 dark:text-sky-400">
            ${lang === 'zh' ? '打开专页 →' : 'Open Audit →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('price-of-a-vote.html', REPO_ROOT_URL).href)}" class="su-card su-card-hover rounded-2xl p-5 border-l-4 border-l-rose-600 dark:border-l-rose-500 flex flex-col justify-between gap-3 no-underline group">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-300 font-mono text-[11px] font-extrabold">
              <span>🧮</span>
              <span>${lang === 'zh' ? '交互计算器 · 谁在买单' : 'INTERACTIVE CALCULATOR · 2026'}</span>
            </span>
            <h3 class="text-base sm:text-lg font-black text-slate-950 dark:text-white group-hover:text-rose-700 dark:group-hover:text-rose-300 transition leading-snug">
              ${lang === 'zh' ? '你的良心卖得怎么样？！—— 选票成本与四年账单计算器' : '“How Much Did Your Vote Cost?” — 4-Year Ledger Calculator'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '一键套用 NY-08 / NY-10 / NY-11 / 净贡献州原型，算清福利、公校、税负与四年净额，并对照四笔算不进税单的代价与联邦党人文集法理警示。' : 'Model NY-08, NY-10, NY-11, and donor-state households, then compare four unpriced human costs & Federalist No. 10/51 legitimacy warnings.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-rose-700 dark:text-rose-400">
            ${lang === 'zh' ? '打开计算器 →' : 'Open Calculator →'}
          </span>
        </a>

        <a href="${escapeHtml(new URL('medical-quality-audit.html', REPO_ROOT_URL).href)}" class="su-card su-card-hover rounded-2xl p-5 border-l-4 border-l-teal-600 dark:border-l-teal-400 flex flex-col justify-between gap-3 no-underline group">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/70 text-teal-900 dark:text-teal-300 font-mono text-[11px] font-extrabold">
              <span>🩺</span>
              <span>${lang === 'zh' ? '医学院与选医审计 · 2026' : 'MEDICAL QUALITY AUDIT · 2026'}</span>
            </span>
            <h3 class="text-base sm:text-lg font-black text-slate-950 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition leading-snug">
              ${lang === 'zh' ? '医学院录取与如何甄选合格医生：联邦认定函、数据与免费核验工具' : 'Medical School Admissions & Finding Qualified Doctors: 2026 Evidence'}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${lang === 'zh' ? '8 所医学院 DOJ/HHS 评分权重与绕道机制（OSU 12/16/8、UCSD 分档、Davis Scale、杜克文书）、2011–2026 历年比例、硬指标标杆校对照及 6 步核验清单。' : 'Inside 8 schools’ DOJ/HHS scoring rubrics (OSU 12/16/8, UCSD batches, Davis Scale, Duke proxies), 2011–2026 ratio records, merit benchmarks & 6 vetting tools.'}
            </p>
          </div>
          <span class="font-mono text-xs font-extrabold text-teal-700 dark:text-teal-400">
            ${lang === 'zh' ? '打开审计与工具 →' : 'Open Audit & Tools →'}
          </span>
        </a>
        </div>
      </section>

      <section id="reports" class="space-y-3 scroll-mt-20" aria-label="Interactive Reports">
        <div class="flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h3 class="text-sm sm:text-base font-black text-slate-950 dark:text-white tracking-tight">
            ${lang === 'zh' ? `全链路交互式数据报告（${registry.reports.length}）` : `Interactive Data Reports (${registry.reports.length})`}
          </h3>
          <span class="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
            ${lang === 'zh' ? '工资单 → 司法 → 四大账单 → 60 年历史 → 终极受益人' : 'Paycheck → Justice → Bills → 60-Yr Arc → Beneficiaries'}
          </span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${cardsHtml}
        </div>
      </section>
    `;
    footerRoot.innerHTML = renderFooter(state);
    searchCtrl.update({ lang: state.lang, ui });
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
