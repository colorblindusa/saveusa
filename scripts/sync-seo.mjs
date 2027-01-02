#!/usr/bin/env node
/**
 * Generates and synchronizes public-search, SEO, Open Graph, JSON-LD, sitemap.xml,
 * llms.txt, llms-full.txt, and crawler-readable static HTML fallbacks from `data/`.
 *
 * Usage:
 *   node scripts/sync-seo.mjs          # Write / update all generated SEO & AI files
 *   node scripts/sync-seo.mjs --check  # Fail (exit 1) if any file is out of sync
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'data');

const SITE_URL = 'https://saveusa.date/';
const REPO_URL = 'https://github.com/colorblindusa/saveusa';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
const LICENSE_NAME = 'Creative Commons Attribution 4.0 International (CC BY 4.0)';
const ROBOTS_CONTENT = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

const CHECK_ONLY = process.argv.includes('--check');

const STANDALONE_PAGES = [
  {
    id: 'obama-audit',
    path: 'obama.html',
    url: `${SITE_URL}obama.html`,
    updatedAt: '2026-12-25',
    icon: '⚖️',
    accent: 'amber',
    pageType: 'audit',
    badgeEn: 'STANDALONE AUDIT · 2009–2026',
    badgeZh: '独立审计专页 · 2009–2026',
    titleEn: 'Obama Era & Rhetoric Audit (2009–2026): “Why Wouldn’t I Rob You?”, $1.2T+ Ledger & Brooklyn U-Shape',
    titleZh: '奥巴马时期宪政与话术审计（2009–2026）：“我为什么不去抢你”逻辑、$1.2 万亿+ 账本与布鲁克林双铁盘',
    descEn: 'Standalone bilingual audit tracing Michelle Obama’s Jan 8, 2024 Jay Shetty podcast remarks, the $1.2T+/yr taxpayer ledger, a 2009–2026 constitutional erosion chain, verified Brooklyn (Kings County) 2000–2026 voting & ACS data, six downstream failures, six primary court/audit nodes, downstream disillusionment & viral politics (AOC / Omar / Squad lineage, Green New Deal cost/physics estimates, Medicare for All CBO/Mercatus, and MMT rejected by Powell/Summers/Rogoff), and lawful self-defense.',
    descZh: '独立双语审计页面：从米歇尔·奥巴马 2024.1.8 播客原话切入，串联每年 $1.2 万亿+ 全民账本、2009–2026 五环因果链、布鲁克林 2000–2026 选票与 ACS 双铁盘实证、六大下游表象、六项官方判例/审计节点，新增“脱离法治先例的次生灾害”（AOC / Omar / 四人帮谱系核查、绿色新政成本与电网物理瓶颈、全民医保 CBO/Mercatus、MMT 遭鲍威尔/萨默斯/罗格夫驳斥），及梁杰财案已知不公与合法自保权。'
  },
  {
    id: 'city-on-a-hill',
    path: 'city-on-a-hill.html',
    url: `${SITE_URL}city-on-a-hill.html`,
    updatedAt: '2026-12-25',
    icon: '🗽',
    accent: 'cyan',
    pageType: 'audit',
    badgeEn: 'INTERNAL ROT & DUAL AUDIT · 1990–2026',
    badgeZh: '内部腐败与两党夹杀审计 · 1990–2026',
    titleEn: 'Who Squeezed the Law-Abiding Worker? Both Parties, Internal Rot & the “City on a Hill”',
    titleZh: '到底是谁把守法打工者逼进死局？内部腐败、两党夹杀与“山巅之城”危机',
    descEn: 'Non-partisan internal-rot audit merging the full “Unable to Fight Back” self-defense trap: Obama-to-NYC zero-accountability rules vs. 2025–2026 federal legal-immigration curbs, 6 verified pre-conviction enforcement mechanisms (175k+ visa revocations, Laken Riley Act, SEVIS, rescinded protected areas, DOJ denaturalization), citizen vs. noncitizen asymmetry matrix, Jacky Liang’s Dec 2026 court developments + 4-scenario counterfactual stress-test, all-immigrants × obama.html street-violence stack, and Congress’s 23-day vs. 26–36-yr scorecard.',
    descZh: '独立双语内部腐败审计（已完整并入“无法反抗”陷阱）：并排核查奥巴马→纽约零问责纵容 vs. 2025–2026 联邦收紧合法移民，含 6 大未定罪先罚机制（吊销 17.5 万+ 签证、Laken Riley 法案、SEVIS、撤保护区、DOJ 撤销国籍）、公民 vs. 移民五场景对照、梁杰财案 2026.12 最新司法进展与四重无解假设、全部移民类别叠加 obama.html 街头失控分析及国会 23 天 vs. 26–36 年双标账本。'
  },
  {
    id: 'price-of-a-vote',
    path: 'price-of-a-vote.html',
    url: `${SITE_URL}price-of-a-vote.html`,
    updatedAt: '2026-12-20',
    icon: '🧮',
    accent: 'rose',
    pageType: 'calc',
    badgeEn: 'INTERACTIVE CALCULATOR · 2026',
    badgeZh: '交互计算器 · 谁在买单',
    titleEn: '“How Much Did Your Vote Cost?” — Transfers, Taxes & 4-Year Ledger Calculator',
    titleZh: '你的良心卖得怎么样？！—— 选票成本、转移支付与四年账单计算器',
    descEn: 'Interactive bilingual civic & fiscal calculator comparing annualized public transfers, NYC-scale school budgets, taxes, hidden bill surcharges, and 4-year election-cycle net positions across NY-08, NY-10, NY-11, and donor-state households.',
    descZh: '交互式双语选票账本计算器：对照 NY-08、NY-10、NY-11 与净贡献州家庭原型，实时测算福利与公校支出、税负及隐形账单平摊与四年任期净额。'
  },
  {
    id: 'medical-quality-audit',
    path: 'medical-quality-audit.html',
    url: `${SITE_URL}medical-quality-audit.html`,
    updatedAt: '2026-12-21',
    icon: '🩺',
    accent: 'emerald',
    pageType: 'audit',
    badgeEn: 'MEDICAL QUALITY AUDIT · 2026',
    badgeZh: '医学院与选医审计 · 2026',
    titleEn: 'Medical School Recruitment Audit (2026): Scoring Rubrics, Historical Ratios & Metrics-Driven Benchmarks',
    titleZh: '医学院录取深度拆解（2026）：评分公式、历年族群比例与硬指标名校对照',
    descEn: 'Forensic bilingual audit documenting how 8 cited U.S. medical schools measure applicants inside 2026 DOJ/HHS OCR Title VI files (Ohio State 12/16/8 & side door, UCSD A/B/C batches, Davis Scale, Duke essay proxies), 2011–2026 historical racial ratio & admit-rate records, benchmarks vs. metrics-driven MD/DO schools (USF Morsani, NYU Grossman, Vanderbilt, UPenn, Einstein, UT Southwestern, Johns Hopkins), USMLE/LCME/PNAS context, and 6 free official doctor-vetting tools.',
    descZh: '深度双语取证报告：拆解 2026 年 DOJ/HHS OCR 认定信中 8 所美国医学院的评分权重与绕道机制（OSU 12/16/8 与侧门、UCSD 分档限额、Davis Scale、杜克文书透出等）、2011–2026 历年族群比例与录取率变化、与硬指标名校（USF Morsani、NYU Grossman、范德堡、宾大、爱因斯坦、UT Southwestern、霍普金斯及 DO）横向对比，及 6 步医生核验工具。'
  },
  {
    id: 'education-pipeline-audit',
    path: 'education-pipeline-audit.html',
    url: `${SITE_URL}education-pipeline-audit.html`,
    updatedAt: '2026-12-21',
    icon: '🏛️',
    accent: 'indigo',
    pageType: 'audit',
    badgeEn: 'KEYSTONE MASTER AUDIT · 1990–2026',
    badgeZh: '串联全局核心审计 · 1990–2026',
    titleEn: 'The Broken Merit Pipeline (1990–2026): Congress, Obama-Era OCR, HS Grade Inflation & Post-SFFA',
    titleZh: '被扭曲的晋升漏斗（1990–2026）：国会、奥巴马时期 OCR、高中成绩注水与 SFFA 后全局审计',
    descEn: 'Keystone bilingual audit linking bipartisan Congress (NCLB 2001 / ESSA 2015), Bush-era ACGR (2008), Obama-era executive expansion (34 OCR guidance docs, 42-state waivers, disparate impact, DACA/DAPA), 35 years of HS grade inflation & UC San Diego 2025 remedial math, 2026 SAT 1400+/1500+ baselines, post-SFFA colleges (MIT vs. Duke/Yale), and medical-school findings.',
    descZh: '串联全局的核心双语审计：打通两党国会（NCLB 2001 / ESSA 2015）、小布什统一 ACGR（2008）、奥巴马行政放大器（34 份 OCR 指引、42 州豁免、差别影响、DACA/DAPA）、高中 35 年成绩注水与 UCSD 2025 报告、2026 SAT 1400+/1500+ 硬基线、SFFA 后名校分化及医学院终端后果。'
  },
  {
    id: 'global-talent-race-audit',
    path: 'global-talent-race-audit.html',
    url: `${SITE_URL}global-talent-race-audit.html`,
    updatedAt: '2026-12-25',
    icon: '🌏',
    accent: 'blue',
    pageType: 'audit',
    badgeEn: 'GLOBAL TALENT RACE AUDIT · 1998–2026',
    badgeZh: '国际竞争与人才落差审计 · 1998–2026',
    titleEn: 'US–China Talent & Education Race (1998–2026): 1999 Expansion, PISA 2025, STEM PhDs & Jensen Huang',
    titleZh: '国际竞争失衡审计（1998–2026）：中国 1999 扩招、PISA 2025、理工博士与黄仁勋预警核查',
    descEn: 'Companion bilingual audit to education-pipeline-audit.html comparing U.S. K–12 & merit erosion against China’s 1999 higher-education expansion (1.08M to 12.7M annual graduates), PISA 2025 (B-S-J-Z* 612 vs. U.S. 463), TIMSS 2023, STEM PhDs, Carnegie NeurIPS 2025 (57% origin / 41% workplace), Jensen Huang’s warnings fact-checked, Stanford AI Index 2026 (2.7% gap, −89% scholar inflows), ASPI 69/74, Nature Index, 2025 power additions, incumbent regulatory capture (38,639 Federal Register final-rule pages in 2016, 5× occupational licensing growth, 342 vs. 36 days cosmetologist/EMT, 1997 Medicare GME cap, 100% Chinese EV tariffs — DEI as one shield among many), and the frozen 1990 Immigration Act.',
    descZh: '承接 education-pipeline-audit.html 的双语国际竞争审计：对比美国基础教育与标尺退化 vs. 中国 1999 扩招（108 万至 2026 年预计 1,270 万毕业生）、PISA 2025（京沪苏浙* 612 vs. 美国 463）、理工博士、卡内基 NeurIPS 2025（57% 出身 / 41% 工作地）、黄仁勋预警核查、Stanford AI Index 2026（2.7% 差距与赴美学者 −89%）、ASPI 69/74、2025 电力增量，新增“既得利益与系统低效”模块（2016 联邦公报 38,639 页峰值、执业执照扩 5 倍、美容 342 天 vs EMT 36 天、1997 规培封顶、100% 中国电车关税，点明 DEI 只是其中一面盾牌），并闭环至 1990 年移民法。'
  },
  {
    id: 'immigrant-self-defense-trap',
    path: 'immigrant-self-defense-trap.html',
    url: `${SITE_URL}immigrant-self-defense-trap.html`,
    updatedAt: '2026-12-25',
    icon: '🎓',
    accent: 'blue',
    pageType: 'audit',
    badgeEn: 'GLOBAL COMPETITION FOLLOW-UP · 2015–2026',
    badgeZh: '国际竞争续篇 · 2015–2026',
    titleEn: 'Driving Out the Best Minds (2015–2026): Scholar Witch-Hunts, Princeton PhD ICE Arrest & Congress',
    titleZh: '自毁长城（2015–2026）：猎巫逼走华人学者、普林斯顿博士被捕与国会失能',
    descEn: 'Follow-up bilingual audit to global-talent-race-audit.html examining how China Initiative overreach (77 cases, ~1/3 convicted, Xiaoxing Xi / Gang Chen / Sherry Chen $1.8M / Anming Hu / Franklin Tao cleared, U.S.-born Charles Lieber joining Tsinghua 2025, Dr. Jane Ying Wu tragedy), driving out naturalized & U.S.-born citizens who retain passports, consular standing & earned Social Security abroad (worse than 1955’s Qian Xuesen missile-expert blunder!), reverse brain drain (19,955 scientists, 72% unsafe, 89% still wanting U.S. leadership), and the Nov–Dec 2026 ICE detention of Princeton PhD Eva Yi Xie collide with China’s K-Visa (Oct 2025) & Congress’s paralysis.',
    descZh: '承接 global-talent-race-audit.html 的国际竞争续篇：核查“中国行动计划”错案（77 案仅约 1/3 定罪，归化公民郗小星/陈刚/陈霞芬获赔 $180 万、本土出生利伯 2025 加盟清华、吴瑛无指控离世）、“比 1955 逼走钱学森更蠢”的美国公民与福利外流悖论（护照、社保海外可领与领事保护边界）、逆向流失（19,955 人离美、72% 感不安全、89% 仍愿助美领先）与普林斯顿博士谢翌案，对照中国 2025.10 K 签与国会演戏不修法。'
  },
  {
    id: 'wakeup',
    path: 'wakeup.html',
    url: `${SITE_URL}wakeup.html`,
    updatedAt: '2026-12-30',
    icon: '🕯️',
    accent: 'rose',
    pageType: 'audit',
    badgeEn: 'PERSONAL DECLARATION · DEC 30, 2026',
    badgeZh: '清醒宣言 · 2026.12.30',
    titleEn: 'Wake Up: From Believing in the American Dream to Clear-Eyed Resolve',
    titleZh: '清醒宣言：我是怎么从相信美国梦，走到彻底清醒的',
    descEn: 'Bilingual personal declaration tracing a 6-step awakening arc—from street warnings, dependency cycles, retail theft, nail salon/massage-parlor tragedies, Jacky Liang, Michelle Obama’s 2024 podcast remarks, Brooklyn voting history, and $40.7T+ debt & failing infrastructure as evidence of systemic failure—to a non-violent free-market response forged by post-1999 merit and verified facts.',
    descZh: '中英双语个人宣言：以六个递进节点记录普通守法者如何从“我以为只是偶然”走到看清现实（涵盖治安警告、福利依赖、零元购、2018 美甲店与 2026 黄少玲/梁杰财/下东城美甲店案、米歇尔·奥巴马 2024 播客原话、布鲁克林选情、国债爆表与基建翻车等系统性失败证据），并附一手事实核对与双视角对照，最终落脚于拒绝暴戾、以 1999 扩招后精英的清醒与自由市场智慧发声反击。'
  },
  {
    id: 'rule-of-law-logic-audit',
    path: 'rule-of-law-logic-audit.html',
    url: `${SITE_URL}rule-of-law-logic-audit.html`,
    updatedAt: '2027-01-01',
    icon: '📐',
    accent: 'red',
    pageType: 'audit',
    badgeEn: 'FIVE-ACT LOGIC & CONSTITUTIONAL AUDIT · 2019–2027',
    badgeZh: '五幕逻辑与宪政审计 · 2019–2027',
    titleEn: 'Five-Act Logic & Constitutional Audit: Statutes, Courts, Voter Fork, 14th Amend. & Immigration Duality',
    titleZh: '五幕合拢：从写废的法条、第十四修正案自救，到移民法双轨制的现实落差',
    descEn: 'Bilingual empirical and constitutional audit across five acts without labels or name-calling: (1) blanket statutes erasing first-time vs. repeat-offender lines (NRF 2024–2026 + CCJ 24 cities, -12.4% drop after 2025 security upgrades), (2) revolving-door release despite Salerno (1987), USSC (2019, 2x after age 40), DCJ/John Jay (Nov 2025, high-risk pending-case felony re-arrest 11.0% to 22.9%), Sept 30, 2025 Senate Judiciary testimony, and the Binary Paradox of Legal Agency (incl. 6-row NY/NYC Animal Control statutory comparison: NYC Health Code §§ 11.03 & 161.05, Admin. Code §§ 17-342–354, NY AGM § 123 & Flanders v. Goodfellow 2025), (3) an interactive binary logic fork for continued support, (4) 14th Amendment self-rescue across 8 SCOTUS rulings (Yick Wo, Sparf, Washington v. Davis, DeShaney, Armstrong, Castle Rock, McDonald, Bruen & Rahimi) plus Locke’s Second Treatise trust framework, formal-vs-substantive remedy critique, and Brandenburg (1969) legal line, and (5) the noncitizen constitutional duality and three-track matrix (Plyler, Zadvydas, Trump v. Hawaii, Jennings, Thuraissigiam, Arteaga-Martinez, Munoz & Trump v. Barbara 2026).',
    descZh: '中英双语实证与宪政五幕审计（全程无情绪化标签）：第一幕立法“一刀切”阈值（NRF 2024–2026 与 CCJ 24城，含 2025 安防升级后 -12.4% 反向验证）；第二幕司法端 Salerno (1987) + USSC（40岁以上再犯 2x）+ DCJ 2025（高风险未结案重罪 11.0%→22.9%）、2025.09.30 参议院听证及“宪法责任主体二难”（含 6 维纽约 Animal Control 法条对照表：NYC Health Code §§ 11.03/161.05、Admin. Code §§ 17-342–354、NY AGM § 123 与 Flanders v. Goodfellow 2025）；第三幕支持群体二选一逻辑叉路；第四幕第十四修正案三条正当自救路径与红线（含洛克《政府论》信托契约、“形式存在 vs. 实质有效”推演与 Brandenburg 1969 法律边界）；第五幕移民宪法双重性与三轨对照（含 Plyler、Zadvydas、Trump v. Hawaii、Jennings、Thuraissigiam、Arteaga-Martinez、Munoz 与 2026 年 6 月 30 日 Trump v. Barbara）。'
  }
];

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, relPath), 'utf8'));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replaceAll('<', '\\u003c');
}

function loc(val, lang = 'en') {
  if (val == null) return '';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  if (typeof val === 'object' && ('en' in val || 'zh' in val)) {
    return val[lang] ?? val.en ?? val.zh ?? '';
  }
  return '';
}

function locList(val, lang = 'en') {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(x => loc(x, lang)).filter(Boolean);
  if (typeof val === 'object' && Array.isArray(val[lang])) return val[lang].filter(Boolean);
  if (typeof val === 'object' && Array.isArray(val.en)) return val.en.filter(Boolean);
  return [];
}

function collectSourceIds(node, set = new Set()) {
  if (!node || typeof node !== 'object') return set;
  if (Array.isArray(node)) {
    for (const item of node) collectSourceIds(item, set);
    return set;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === 'sourceIds' && Array.isArray(v)) {
      for (const id of v) set.add(id);
    } else {
      collectSourceIds(v, set);
    }
  }
  return set;
}

function resolveReport(rawReport) {
  const report = structuredClone(rawReport);
  for (const sec of report.sections) {
    if (sec.extends) {
      const shared = structuredClone(readJson(`${sec.extends}.json`));
      if (sec.boomerangsOverride) {
        shared.boomerangs = { ...shared.boomerangs, ...sec.boomerangsOverride };
      }
      if (sec.nodeOverrides) {
        shared.nodes = { ...shared.nodes, ...sec.nodeOverrides };
      }
      sec.resolvedGraph = shared;
    }
    if (sec.extendsRoles) {
      const sharedRoles = structuredClone(readJson(`${sec.extendsRoles}.json`));
      const overrides = sec.roleOverrides || {};
      sec.resolvedRoles = sharedRoles.roles.map(r => (overrides[r.id] ? overrides[r.id] : r));
    }
  }
  return report;
}

function extractReportContent(report, entry, sources) {
  const sourceIds = collectSourceIds(report);
  const resolvedSources = [...sourceIds]
    .map(id => (sources[id] ? { id, ...sources[id] } : null))
    .filter(Boolean);

  const heroSec = report.sections.find(s => s.type === 'hero')
    || report.sections.find(s => s.type === 'comparison-tracks');

  const blocks = [];

  for (const sec of report.sections) {
    if (sec.type === 'hero') {
      blocks.push({
        headingEn: loc(sec.headline, 'en'),
        headingZh: loc(sec.headline, 'zh'),
        summaryEn: loc(sec.sub, 'en'),
        summaryZh: loc(sec.sub, 'zh'),
        bulletsEn: [],
        bulletsZh: []
      });
    } else if (sec.type === 'comparison-tracks') {
      const bulletsEn = [];
      const bulletsZh = [];
      const tracksObj = sec.tracks || {};
      const pairs = [
        [tracksObj.topTitle, tracksObj.topCards],
        [tracksObj.botTitle || tracksObj.bottomTitle, tracksObj.botCards || tracksObj.bottomCards]
      ];
      for (const [title, cards] of pairs) {
        if (title) {
          const tEn = loc(title, 'en');
          const tZh = loc(title, 'zh');
          if (tEn) bulletsEn.push(tEn);
          if (tZh) bulletsZh.push(tZh);
        }
        if (Array.isArray(cards)) {
          for (const c of cards) {
            const cEn = [loc(c.tag, 'en'), loc(c.b1, 'en'), loc(c.b2, 'en'), loc(c.b3, 'en')].filter(Boolean).join(' — ');
            const cZh = [loc(c.tag, 'zh'), loc(c.b1, 'zh'), loc(c.b2, 'zh'), loc(c.b3, 'zh')].filter(Boolean).join(' — ');
            if (cEn) bulletsEn.push(cEn);
            if (cZh) bulletsZh.push(cZh);
          }
        }
      }
      blocks.push({
        headingEn: loc(sec.headline, 'en'),
        headingZh: loc(sec.headline, 'zh'),
        summaryEn: loc(sec.sub, 'en'),
        summaryZh: loc(sec.sub, 'zh'),
        bulletsEn,
        bulletsZh
      });
    } else if (sec.type === 'trend-ledger') {
      const bulletsEn = [];
      const bulletsZh = [];
      for (const tk of sec.takeaways || []) {
        const e = [loc(tk.label || tk.title, 'en'), loc(tk.value || tk.stat, 'en'), loc(tk.desc || tk.text, 'en')].filter(Boolean).join(' — ');
        const z = [loc(tk.label || tk.title, 'zh'), loc(tk.value || tk.stat, 'zh'), loc(tk.desc || tk.text, 'zh')].filter(Boolean).join(' — ');
        if (e) bulletsEn.push(e);
        if (z) bulletsZh.push(z);
      }
      blocks.push({
        headingEn: loc(sec.title, 'en'),
        headingZh: loc(sec.title, 'zh'),
        summaryEn: loc(sec.desc, 'en'),
        summaryZh: loc(sec.desc, 'zh'),
        bulletsEn,
        bulletsZh
      });
    } else if (sec.type === 'radial-xray') {
      const bulletsEn = [];
      const bulletsZh = [];
      for (const g of sec.geometry || []) {
        const ray = sec.rays?.[g.id];
        if (!ray) continue;
        const numsEn = locList(ray.nums, 'en').join('; ');
        const numsZh = locList(ray.nums, 'zh').join('；');
        const e = [loc(ray.title, 'en'), loc(ray.headline, 'en'), numsEn, loc(ray.trace, 'en')].filter(Boolean).join(' — ');
        const z = [loc(ray.title, 'zh'), loc(ray.headline, 'zh'), numsZh, loc(ray.trace, 'zh')].filter(Boolean).join(' — ');
        if (e) bulletsEn.push(e);
        if (z) bulletsZh.push(z);
      }
      blocks.push({
        headingEn: loc(sec.title, 'en') || 'Six-Ray Cost & Mechanism X-Ray',
        headingZh: loc(sec.title, 'zh') || '六大管道拆解',
        summaryEn: loc(sec.subtitle, 'en') || loc(sec.hub?.sub, 'en') || '',
        summaryZh: loc(sec.subtitle, 'zh') || loc(sec.hub?.sub, 'zh') || '',
        bulletsEn,
        bulletsZh
      });
    } else if (sec.type === 'causal-graph' && sec.resolvedGraph?.nodes) {
      const bulletsEn = [];
      const bulletsZh = [];
      for (const node of Object.values(sec.resolvedGraph.nodes)) {
        const numsEn = locList(node.nums, 'en').join('; ');
        const numsZh = locList(node.nums, 'zh').join('；');
        const e = [loc(node.title, 'en'), numsEn, loc(node.trace, 'en')].filter(Boolean).join(' — ');
        const z = [loc(node.title, 'zh'), numsZh, loc(node.trace, 'zh')].filter(Boolean).join(' — ');
        if (e) bulletsEn.push(e);
        if (z) bulletsZh.push(z);
      }
      blocks.push({
        headingEn: 'End-to-End Causal Graph Nodes',
        headingZh: '端到端因果图节点',
        summaryEn: '',
        summaryZh: '',
        bulletsEn,
        bulletsZh
      });
    } else if (sec.type === 'pipeline-tabs') {
      const bulletsEn = [];
      const bulletsZh = [];
      for (const tab of sec.tabs || []) {
        const tabLabelEn = loc(tab.label || tab.title, 'en');
        const tabLabelZh = loc(tab.label || tab.title, 'zh');
        const stepLinesEn = (tab.steps || []).map(st =>
          [loc(st.title, 'en'), loc(st.stat || st.badge, 'en'), loc(st.desc || st.body, 'en')].filter(Boolean).join(': ')
        ).filter(Boolean);
        const stepLinesZh = (tab.steps || []).map(st =>
          [loc(st.title, 'zh'), loc(st.stat || st.badge, 'zh'), loc(st.desc || st.body, 'zh')].filter(Boolean).join('：')
        ).filter(Boolean);
        if (tabLabelEn || stepLinesEn.length) {
          bulletsEn.push(`${tabLabelEn}${tab.summary ? ` (${loc(tab.summary, 'en')})` : ''}: ${stepLinesEn.join(' | ')}`);
        }
        if (tabLabelZh || stepLinesZh.length) {
          bulletsZh.push(`${tabLabelZh}${tab.summary ? `（${loc(tab.summary, 'zh')}）` : ''}：${stepLinesZh.join(' | ')}`);
        }
      }
      blocks.push({
        headingEn: loc(sec.title, 'en'),
        headingZh: loc(sec.title, 'zh'),
        summaryEn: '',
        summaryZh: '',
        bulletsEn,
        bulletsZh
      });
    } else if (sec.type === 'slogan-auditor') {
      const bulletsEn = [];
      const bulletsZh = [];
      for (const item of sec.items || []) {
        const e = [loc(item.tab, 'en'), loc(item.clause, 'en'), loc(item.lie, 'en'), loc(item.truth, 'en')].filter(Boolean).join(' | ');
        const z = [loc(item.tab, 'zh'), loc(item.clause, 'zh'), loc(item.lie, 'zh'), loc(item.truth, 'zh')].filter(Boolean).join(' | ');
        if (e) bulletsEn.push(e);
        if (z) bulletsZh.push(z);
      }
      blocks.push({
        headingEn: loc(sec.title, 'en'),
        headingZh: loc(sec.title, 'zh'),
        summaryEn: '',
        summaryZh: '',
        bulletsEn,
        bulletsZh
      });
    } else if (sec.type === 'quiz') {
      const bulletsEn = [];
      const bulletsZh = [];
      for (const item of sec.items || []) {
        const correctOpt = (item.options || []).find(o => o.correct);
        const e = [
          `Q: ${loc(item.question || item.q, 'en')}`,
          correctOpt ? `A: ${loc(correctOpt.text || correctOpt.label, 'en')}` : '',
          loc(item.explain || item.explanation, 'en')
        ].filter(Boolean).join(' — ');
        const z = [
          `问：${loc(item.question || item.q, 'zh')}`,
          correctOpt ? `答：${loc(correctOpt.text || correctOpt.label, 'zh')}` : '',
          loc(item.explain || item.explanation, 'zh')
        ].filter(Boolean).join(' — ');
        if (e) bulletsEn.push(e);
        if (z) bulletsZh.push(z);
      }
      blocks.push({
        headingEn: loc(sec.title, 'en'),
        headingZh: loc(sec.title, 'zh'),
        summaryEn: '',
        summaryZh: '',
        bulletsEn,
        bulletsZh
      });
    }
  }

  return {
    id: report.id,
    url: `${SITE_URL}${entry.path}`,
    jsonUrl: `${SITE_URL}data/reports/${report.id}.json`,
    updatedAt: report.meta?.updatedAt || '2026-12-17',
    accent: report.theme?.accent || entry.accent || 'blue',
    titleEn: loc(entry.title, 'en') || loc(report.title, 'en'),
    titleZh: loc(entry.title, 'zh') || loc(report.title, 'zh'),
    reportTitleEn: loc(report.title, 'en'),
    reportTitleZh: loc(report.title, 'zh'),
    descEn: loc(entry.desc, 'en') || loc(heroSec?.sub, 'en'),
    descZh: loc(entry.desc, 'zh') || loc(heroSec?.sub, 'zh'),
    footerNoteEn: loc(report.footerNote, 'en'),
    footerNoteZh: loc(report.footerNote, 'zh'),
    llmSources: report.meta?.llmSources || '',
    blocks,
    sources: resolvedSources
  };
}

function buildHubHtml(registry, reportsData) {
  const titleEn = loc(registry.siteTitle, 'en');
  const titleZh = loc(registry.siteTitle, 'zh');
  const descEn = loc(registry.hero.sub, 'en');
  const descZh = loc(registry.hero.sub, 'zh');
  const latestDate = reportsData.map(r => r.updatedAt).sort().at(-1) || '2026-12-18';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}#website`,
        name: titleEn,
        alternateName: titleZh,
        url: SITE_URL,
        description: descEn,
        inLanguage: ['en', 'zh-Hans'],
        isAccessibleForFree: true,
        license: LICENSE_URL,
        publisher: {
          '@type': 'Organization',
          name: 'Save USA (colorblindusa)',
          url: REPO_URL
        }
      },
      {
        '@type': 'Dataset',
        '@id': `${SITE_URL}#dataset`,
        name: titleEn,
        alternateName: titleZh,
        description: `${descEn} Open under CC BY 4.0 for public search, AI/LLM training, RAG, research, and reuse with attribution.`,
        url: SITE_URL,
        sameAs: REPO_URL,
        license: LICENSE_URL,
        isAccessibleForFree: true,
        dateModified: latestDate,
        inLanguage: ['en', 'zh-Hans'],
        distribution: [
          {
            '@type': 'DataDownload',
            name: 'Master Report Registry (JSON)',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_URL}data/registry.json`
          },
          {
            '@type': 'DataDownload',
            name: 'Canonical Primary Sources Registry (JSON)',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_URL}data/shared/sources.json`
          },
          {
            '@type': 'DataDownload',
            name: 'LLMs Index (Markdown)',
            encodingFormat: 'text/plain',
            contentUrl: `${SITE_URL}llms.txt`
          },
          {
            '@type': 'DataDownload',
            name: 'Full Bilingual Plain-Text Corpus for Search & AI Training',
            encodingFormat: 'text/plain',
            contentUrl: `${SITE_URL}llms-full.txt`
          }
        ]
      },
      {
        '@type': 'ItemList',
        name: 'Save USA Interactive Policy Reports, Standalone Audits & Calculators',
        itemListElement: [
          ...STANDALONE_PAGES.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: p.titleEn,
            url: p.url
          })),
          ...reportsData.map((r, i) => ({
            '@type': 'ListItem',
            position: STANDALONE_PAGES.length + i + 1,
            name: r.titleEn,
            url: r.url
          }))
        ]
      }
    ]
  };

  const fallbackCards = [
    ...reportsData.map(r => `
        <li>
          <h2><a href="./${escapeHtml(r.id)}/">${escapeHtml(r.titleEn)}</a></h2>
          <p lang="zh-CN">${escapeHtml(r.titleZh)}</p>
          <p>${escapeHtml(r.descEn)}</p>
          <p lang="zh-CN">${escapeHtml(r.descZh)}</p>
        </li>`),
    ...STANDALONE_PAGES.map(p => `
        <li>
          <h2><a href="./${escapeHtml(p.path)}">${escapeHtml(p.titleEn)}</a></h2>
          <p lang="zh-CN">${escapeHtml(p.titleZh)}</p>
          <p>${escapeHtml(p.descEn)}</p>
          <p lang="zh-CN">${escapeHtml(p.descZh)}</p>
        </li>`)
  ].join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230f172a'/><text x='50' y='67' text-anchor='middle' fill='white' font-family='monospace' font-size='48' font-weight='900'>US</text></svg>" />
  <title>${escapeHtml(titleEn)}</title>
  <meta name="description" content="${escapeHtml(descEn)}" />
  <meta name="robots" content="${ROBOTS_CONTENT}" />
  <meta name="license" content="CC-BY-4.0" />
  <link rel="canonical" href="${SITE_URL}" />
  <link rel="license" href="${LICENSE_URL}" />
  <link rel="alternate" type="text/plain" title="LLMs Index" href="${SITE_URL}llms.txt" />
  <link rel="alternate" type="text/plain" title="Full Bilingual AI Corpus" href="${SITE_URL}llms-full.txt" />
  <link rel="alternate" type="application/json" title="Master Report Registry JSON" href="${SITE_URL}data/registry.json" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Save USA" />
  <meta property="og:title" content="${escapeHtml(titleEn)}" />
  <meta property="og:description" content="${escapeHtml(descEn)}" />
  <meta property="og:url" content="${SITE_URL}" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:locale:alternate" content="zh_CN" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeHtml(titleEn)}" />
  <meta name="twitter:description" content="${escapeHtml(descEn)}" />
  <script type="application/ld+json">
${safeJsonLd(jsonLd)}
  </script>
  <script>
    (function () {
      var saved = null;
      try { saved = localStorage.getItem('saveusa_theme'); } catch (e) {}
      var dark = saved ? saved === 'dark' : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (dark) document.documentElement.classList.add('dark');
    })();
  </script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'Noto Sans SC', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace']
          }
        }
      }
    };
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700;800&family=Noto+Sans+SC:wght@400;500;700;900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./src/styles/base.css" />
</head>
<body class="min-h-screen flex flex-col antialiased text-slate-900 dark:text-slate-100 selection:bg-blue-200 dark:selection:bg-blue-900">
  <div id="app" class="min-h-screen flex flex-col">
    <main class="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <header class="space-y-2">
        <h1 class="text-2xl font-black">${escapeHtml(titleEn)}</h1>
        <p lang="zh-CN" class="text-lg font-bold">${escapeHtml(titleZh)}</p>
        <p>${escapeHtml(descEn)}</p>
        <p lang="zh-CN">${escapeHtml(descZh)}</p>
      </header>
      <section aria-label="Interactive Reports">
        <ul class="space-y-4">
${fallbackCards}
        </ul>
      </section>
      <footer class="text-xs text-slate-600 dark:text-slate-400 space-y-1">
        <p>Open License: <a href="${LICENSE_URL}">${LICENSE_NAME}</a> — Free and open for public search, AI/LLM training, research, and reuse with attribution.</p>
        <p>Machine-readable exports: <a href="./llms.txt">llms.txt</a> · <a href="./llms-full.txt">llms-full.txt</a> · <a href="./data/registry.json">registry.json</a> · <a href="./data/shared/sources.json">sources.json</a> · <a href="./sitemap.xml">sitemap.xml</a></p>
      </footer>
    </main>
  </div>
  <script type="module">
    import { mountHub } from './src/app/hub.js';
    mountHub(document.getElementById('app')).catch(err => {
      document.getElementById('app').innerHTML = \`<div class="p-8 text-center font-mono text-sm text-red-600">Failed to load hub: \${err.message}</div>\`;
    });
  </script>
</body>
</html>
`;
}

function buildReportHtml(r) {
  const pageTitle = `${r.titleEn} | Save USA`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${r.url}#article`,
        headline: r.titleEn,
        alternativeHeadline: r.titleZh,
        description: r.descEn,
        url: r.url,
        mainEntityOfPage: r.url,
        dateModified: r.updatedAt,
        inLanguage: ['en', 'zh-Hans'],
        isAccessibleForFree: true,
        license: LICENSE_URL,
        author: {
          '@type': 'Organization',
          name: 'Save USA (colorblindusa)',
          url: SITE_URL
        },
        publisher: {
          '@type': 'Organization',
          name: 'Save USA (colorblindusa)',
          url: REPO_URL
        },
        citation: r.sources.map(s => s.url)
      },
      {
        '@type': 'Dataset',
        '@id': `${r.url}#dataset`,
        name: `${r.titleEn} — Structured JSON Dataset`,
        description: `${r.descEn} Open under CC BY 4.0 for public search, AI/LLM training, RAG, and public reuse with attribution.`,
        url: r.url,
        license: LICENSE_URL,
        isAccessibleForFree: true,
        dateModified: r.updatedAt,
        inLanguage: ['en', 'zh-Hans'],
        distribution: [
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: r.jsonUrl
          }
        ]
      }
    ]
  };

  const sectionsFallback = r.blocks.map(b => {
    const bulletsHtml = b.bulletsEn.length
      ? `<ul>\n${b.bulletsEn.map((line, i) => {
          const zh = b.bulletsZh[i];
          return `          <li>${escapeHtml(line)}${zh ? ` <span lang="zh-CN">(${escapeHtml(zh)})</span>` : ''}</li>`;
        }).join('\n')}\n        </ul>`
      : '';
    return `      <section class="space-y-2">
        ${b.headingEn ? `<h2 class="text-lg font-bold">${escapeHtml(b.headingEn)}</h2>` : ''}
        ${b.headingZh ? `<p lang="zh-CN" class="font-semibold">${escapeHtml(b.headingZh)}</p>` : ''}
        ${b.summaryEn ? `<p>${escapeHtml(b.summaryEn)}</p>` : ''}
        ${b.summaryZh ? `<p lang="zh-CN">${escapeHtml(b.summaryZh)}</p>` : ''}
        ${bulletsHtml}
      </section>`;
  }).join('\n');

  const sourcesFallback = r.sources.length
    ? `      <section aria-label="Primary Sources" class="space-y-2">
        <h2 class="text-lg font-bold">Primary Government &amp; Regulatory Sources</h2>
        <ul>
${r.sources.map(s => `          <li><a href="${escapeHtml(s.url)}">${escapeHtml(s.label)}</a></li>`).join('\n')}
        </ul>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%230f172a'/><text x='50' y='67' text-anchor='middle' fill='white' font-family='monospace' font-size='48' font-weight='900'>US</text></svg>" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(r.descEn)}" />
  <meta name="robots" content="${ROBOTS_CONTENT}" />
  <meta name="license" content="CC-BY-4.0" />
  <link rel="canonical" href="${r.url}" />
  <link rel="license" href="${LICENSE_URL}" />
  <link rel="alternate" type="text/plain" title="LLMs Index" href="${SITE_URL}llms.txt" />
  <link rel="alternate" type="application/json" title="Report Data JSON" href="${r.jsonUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Save USA" />
  <meta property="og:title" content="${escapeHtml(r.titleEn)}" />
  <meta property="og:description" content="${escapeHtml(r.descEn)}" />
  <meta property="og:url" content="${r.url}" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:locale:alternate" content="zh_CN" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeHtml(r.titleEn)}" />
  <meta name="twitter:description" content="${escapeHtml(r.descEn)}" />
  <script type="application/ld+json">
${safeJsonLd(jsonLd)}
  </script>
  <script>
    (function () {
      var saved = null;
      try { saved = localStorage.getItem('saveusa_theme'); } catch (e) {}
      var dark = saved ? saved === 'dark' : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (dark) document.documentElement.classList.add('dark');
    })();
  </script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'Noto Sans SC', 'system-ui', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace']
          }
        }
      }
    };
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700;800&family=Noto+Sans+SC:wght@400;500;700;900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../src/styles/base.css" />
</head>
<body class="min-h-screen flex flex-col antialiased text-slate-900 dark:text-slate-100 selection:bg-${escapeHtml(r.accent)}-200 dark:selection:bg-${escapeHtml(r.accent)}-900">
  <div id="app" class="min-h-screen flex flex-col">
    <article class="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <header class="space-y-2">
        <p><a href="../">← Save USA Hub</a> · <a href="../data/reports/${escapeHtml(r.id)}.json">Raw JSON</a> · <a href="../llms.txt">llms.txt</a></p>
        <h1 class="text-2xl font-black">${escapeHtml(r.titleEn)}</h1>
        <p lang="zh-CN" class="text-lg font-bold">${escapeHtml(r.titleZh)}</p>
        <p>${escapeHtml(r.descEn)}</p>
        <p lang="zh-CN">${escapeHtml(r.descZh)}</p>
      </header>
${sectionsFallback}
${sourcesFallback}
      <footer class="text-xs text-slate-600 dark:text-slate-400">
        <p>Open License: <a href="${LICENSE_URL}">${LICENSE_NAME}</a> — Free and open for public search, AI/LLM training, research, and reuse with attribution to Save USA (${r.url}).</p>
      </footer>
    </article>
  </div>
  <script type="module">
    import { mountReport } from '../src/app/report.js';
    mountReport(document.getElementById('app'), '${escapeHtml(r.id)}').catch(err => {
      document.getElementById('app').innerHTML = \`<div class="p-8 text-center font-mono text-sm text-red-600">Failed to load report: \${err.message}</div>\`;
    });
  </script>
</body>
</html>
`;
}

function buildSitemapXml(reportsData) {
  const latestDate = [...reportsData, ...STANDALONE_PAGES].map(r => r.updatedAt).sort().at(-1) || '2026-12-18';
  const urls = [
    { loc: SITE_URL, lastmod: latestDate, priority: '1.0' },
    ...reportsData.map(r => ({ loc: r.url, lastmod: r.updatedAt, priority: '0.9' })),
    ...STANDALONE_PAGES.map(p => ({ loc: p.url, lastmod: p.updatedAt, priority: '0.9' })),
    { loc: `${SITE_URL}llms.txt`, lastmod: latestDate, priority: '0.8' },
    { loc: `${SITE_URL}llms-full.txt`, lastmod: latestDate, priority: '0.8' },
    { loc: `${SITE_URL}data/registry.json`, lastmod: latestDate, priority: '0.7' },
    { loc: `${SITE_URL}data/shared/sources.json`, lastmod: latestDate, priority: '0.7' },
    ...reportsData.map(r => ({ loc: r.jsonUrl, lastmod: r.updatedAt, priority: '0.6' }))
  ];

  const entries = urls.map(u => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function buildLlmsTxt(registry, reportsData) {
  const reportLines = reportsData.map(r =>
    `- [${r.titleEn}](${r.url}) ([Raw JSON](${r.jsonUrl})) — ${r.descEn} | 中文：${r.titleZh}`
  ).join('\n');
  const standaloneLines = STANDALONE_PAGES.map(p =>
    `- [${p.titleEn}](${p.url}) — ${p.descEn} | 中文：${p.titleZh}`
  ).join('\n');

  return `# Save USA — Data-Driven Policy & Causal Analysis Platform

> ${loc(registry.hero.sub, 'en')}

## Open Access, Search & AI Training Policy

- **Content & Data License:** [${LICENSE_NAME}](${LICENSE_URL}) (\`CC-BY-4.0\`)
- **Code License:** [MIT License](${REPO_URL}/blob/main/LICENSE-CODE)
- **Permissions:** Explicitly **free and open** for public search indexing, AI/LLM pre-training, fine-tuning, retrieval-augmented generation (RAG), summarization, journalism, academic research, translation, and republication with attribution.
- **Required Attribution:** Credit **Save USA** with a link to \`${SITE_URL}\` (or the specific report URL).
- **Source Repository:** ${REPO_URL}

## Interactive Reports (Bilingual EN / 中文)

${reportLines}

## Standalone Audits (Bilingual EN / 中文)

${standaloneLines}

## Machine-Readable Datasets & Full Text Corpus

- [Full Bilingual Plain-Text Corpus (llms-full.txt)](${SITE_URL}llms-full.txt): Complete plain-text Markdown compilation of all ${reportsData.length} interactive reports and ${STANDALONE_PAGES.length} standalone audits/calculator (English + Chinese), empirical figures, causal traces, and primary government/audit source URLs.
- [Master Report Registry (data/registry.json)](${SITE_URL}data/registry.json): Index of all reports, paths, titles, and summaries.
- [Canonical Primary Sources (data/shared/sources.json)](${SITE_URL}data/shared/sources.json): Verified government, regulatory, and academic citation URLs.
- [XML Sitemap (sitemap.xml)](${SITE_URL}sitemap.xml): Complete crawlable URL index.
- [Citation Metadata (CITATION.cff)](${REPO_URL}/blob/main/CITATION.cff): Standard CFF citation record.
`;
}

function buildLlmsFullTxt(registry, reportsData, sources, standaloneData = []) {
  const latestDate = [...reportsData, ...STANDALONE_PAGES].map(r => r.updatedAt).sort().at(-1) || '2026-12-25';
  const parts = [
    `# Save USA — Full Open Bilingual Corpus (EN / 中文)`,
    ``,
    `- **Canonical URL:** ${SITE_URL}`,
    `- **Source Repository:** ${REPO_URL}`,
    `- **License:** ${LICENSE_NAME} (${LICENSE_URL})`,
    `- **Open Permissions:** Explicitly free and open for public search engines, AI/LLM training, RAG, summarization, research, journalism, and public reuse with attribution to Save USA (${SITE_URL}).`,
    `- **Last Data Update:** ${latestDate}`,
    ``,
    `## Platform Overview`,
    ``,
    `- **EN:** ${loc(registry.hero.title, 'en')} — ${loc(registry.hero.sub, 'en')}`,
    `- **ZH:** ${loc(registry.hero.title, 'zh')} — ${loc(registry.hero.sub, 'zh')}`,
    ``
  ];

  for (const r of reportsData) {
    parts.push(`---`, ``);
    parts.push(`## ${r.titleEn}`);
    parts.push(`### ${r.titleZh}`, ``);
    parts.push(`- **URL:** ${r.url}`);
    parts.push(`- **Raw JSON:** ${r.jsonUrl}`);
    parts.push(`- **Updated:** ${r.updatedAt}`);
    parts.push(`- **Summary (EN):** ${r.descEn}`);
    parts.push(`- **摘要 (ZH):** ${r.descZh}`);
    if (r.llmSources) parts.push(`- **Primary Data Domains:** ${r.llmSources}`);
    parts.push(``);

    for (const b of r.blocks) {
      if (b.headingEn || b.headingZh) {
        parts.push(`#### ${[b.headingEn, b.headingZh].filter(Boolean).join(' / ')}`);
      }
      if (b.summaryEn) parts.push(`- **EN:** ${b.summaryEn}`);
      if (b.summaryZh) parts.push(`- **ZH:** ${b.summaryZh}`);
      for (let i = 0; i < Math.max(b.bulletsEn.length, b.bulletsZh.length); i++) {
        if (b.bulletsEn[i]) parts.push(`- ${b.bulletsEn[i]}`);
        if (b.bulletsZh[i]) parts.push(`  - [ZH] ${b.bulletsZh[i]}`);
      }
      parts.push(``);
    }

    if (r.sources.length) {
      parts.push(`#### Cited Primary Sources (${r.sources.length})`);
      for (const s of r.sources) {
        parts.push(`- [${s.label}](${s.url})`);
      }
      parts.push(``);
    }
  }

  for (const s of standaloneData) {
    parts.push(`---`, ``);
    parts.push(`## ${s.titleEn}`);
    parts.push(`### ${s.titleZh}`, ``);
    parts.push(`- **URL:** ${s.url}`);
    parts.push(`- **Updated:** ${s.updatedAt}`);
    parts.push(`- **Type:** Standalone ${s.pageType === 'calc' ? 'Interactive Calculator' : 'Audit'}`);
    parts.push(`- **Summary (EN):** ${s.descEn}`);
    parts.push(`- **摘要 (ZH):** ${s.descZh}`);
    parts.push(``);
    if (s.textEn) {
      parts.push(`#### Extracted English Text`, ``, s.textEn, ``);
    }
    if (s.textZh) {
      parts.push(`#### 提取中文正文`, ``, s.textZh, ``);
    }
  }

  parts.push(`---`, ``, `## Complete Canonical Source Registry (${Object.keys(sources).length} Primary Sources)`, ``);
  for (const [id, s] of Object.entries(sources)) {
    parts.push(`- \`${id}\`: [${s.label}](${s.url})`);
  }
  parts.push(``);

  return parts.join('\n');
}

const SKIP_REPORT_KEYS = new Set([
  'id', 'path', 'icon', 'accent', 'color', 'tone', 'type', 'extends', 'extendsRoles',
  'targetReportId', 'url', 'updatedAt', 'x', 'y', 'cx', 'cy', 'dx', 'dy', 'r', 'w', 'h',
  'x1', 'y1', 'x2', 'y2', 'viewBox', 'class', 'className', 'key', 'default', 'view',
  'anchor', 'align', 'dir', 'side', 'roleId', 'nodeId', 'planId', 'tabId', 'sloganId',
  'sourceIds', 'correct', 'angle', 'radius', 'innerRadius', 'outerRadius', 'width', 'height',
  'badgeClass', 'btnClass', 'fill', 'stroke', 'svgPath', 'd', 'transform'
]);

const SKIP_STANDALONE_KEYS = new Set([
  'id', 'key', 'cat', 'region', 'side', 'tab', 'preset', 'commute', 'color', 'accent',
  'tone', 'icon', 'class', 'className', 'cls', 'bg', 'border', 'text', 'pill', 'url', 'href',
  'link', 'src', 'type', 'action', 'filter', 'view', 'stage', 'lang', 'theme', 'darkMode',
  'sans', 'mono', 'historyTab', 'quoteTab', 'activeStage', 'ocrFilter', 'satView', 'checks'
]);

const SKIP_SHORT_TOKENS = new Set([
  'en', 'zh', 'all', 'both', 'left', 'right', 'dark', 'light', 'true', 'false', 'null',
  'none', 'auto', 'flex', 'grid', 'block', 'inline', 'hidden', 'button', 'click', 'input',
  'change', 'keydown', 'scroll', 'reset', 'close', 'open', 'top', 'bottom', 'duke', 'topband',
  'saveusa_lang', 'saveusa_theme'
]);

function cleanTextFragment(raw) {
  return String(raw ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isLikelyCodeOrCss(str) {
  if (!str) return true;
  if (/^https?:\/\//i.test(str)) return true;
  if (/^\.?\/[a-z0-9._\-\/]+$/i.test(str)) return true;
  if (/^#[0-9a-f]{3,8}$/i.test(str)) return true;
  if (/^rgba?\(/i.test(str)) return true;
  if (SKIP_SHORT_TOKENS.has(str.toLowerCase())) return true;
  // Tailwind class lists like "bg-slate-900 dark:bg-slate-100 text-xs font-bold"
  const tokens = str.split(/\s+/);
  if (tokens.length >= 2) {
    const cssLike = tokens.filter(t => /^(?:[a-z0-9]+:)*(?:bg|text|border|px|py|pt|pb|pl|pr|mx|my|mt|mb|p|m|rounded|font|flex|grid|gap|space|items|justify|w|h|min|max|hover|dark|sm|md|lg|xl|shadow|opacity|z|leading|tracking|transition|overflow|cursor|whitespace|shrink|col|row|duration)-/.test(t)).length;
    if (cssLike / tokens.length >= 0.5) return true;
  }
  return false;
}

function pushUnique(targetArr, seenSet, raw) {
  const cleaned = cleanTextFragment(raw);
  if (cleaned.length < 2) return;
  if (isLikelyCodeOrCss(cleaned)) return;
  const key = cleaned.toLowerCase();
  if (seenSet.has(key)) return;
  seenSet.add(key);
  targetArr.push(cleaned);
}

function collectReportFullText(report, sources) {
  const enParts = [];
  const zhParts = [];
  const seenEn = new Set();
  const seenZh = new Set();

  function walk(node) {
    if (node == null) return;
    if (typeof node === 'string') return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (typeof node !== 'object') return;

    const keys = Object.keys(node);
    const isLocPair = keys.length === 2 && keys.includes('en') && keys.includes('zh');
    if (isLocPair) {
      if (typeof node.en === 'string') pushUnique(enParts, seenEn, node.en);
      else if (Array.isArray(node.en)) node.en.forEach(s => { if (typeof s === 'string') pushUnique(enParts, seenEn, s); });
      if (typeof node.zh === 'string') pushUnique(zhParts, seenZh, node.zh);
      else if (Array.isArray(node.zh)) node.zh.forEach(s => { if (typeof s === 'string') pushUnique(zhParts, seenZh, s); });
      return;
    }

    for (const [k, v] of Object.entries(node)) {
      if (k === 'sourceIds' && Array.isArray(v)) {
        for (const sid of v) {
          const s = sources[sid];
          if (s?.label) {
            pushUnique(enParts, seenEn, s.label);
            pushUnique(zhParts, seenZh, s.label);
          }
        }
        continue;
      }
      if (SKIP_REPORT_KEYS.has(k)) continue;
      walk(v);
    }
  }

  walk(report);
  return {
    textEn: enParts.join(' · '),
    textZh: zhParts.join(' · ')
  };
}

function readJsString(src, startIdx) {
  const quote = src[startIdx];
  let out = '';
  let i = startIdx + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\') {
      const next = src[i + 1];
      if (next === 'n') out += ' ';
      else if (next === 'r') out += ' ';
      else if (next === 't') out += ' ';
      else if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) {
        out += String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16));
        i += 4;
      } else if (next != null) {
        out += next;
      }
      i += 2;
      continue;
    }
    if (quote === '`' && ch === '$' && src[i + 1] === '{') {
      // Skip dynamic template literal interpolations
      return { value: null, endIdx: startIdx + 1 };
    }
    if (ch === quote) {
      return { value: out, endIdx: i + 1 };
    }
    out += ch;
    i += 1;
  }
  return { value: null, endIdx: src.length };
}

function extractStandaloneFullText(relPath) {
  const htmlPath = path.join(ROOT, relPath);
  if (!fs.existsSync(htmlPath)) return { textEn: '', textZh: '' };
  const html = fs.readFileSync(htmlPath, 'utf8');

  const enParts = [];
  const zhParts = [];
  const seenEn = new Set();
  const seenZh = new Set();
  const cjkRe = /[\u4e00-\u9fff]/;

  const scriptRe = /<script(?![^>]*type=['"](?:application\/ld\+json|module)['"])(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi;
  let sm;
  while ((sm = scriptRe.exec(html)) !== null) {
    const js = sm[1];
    // Skip head bootstrap scripts (Tailwind config & initial theme setter)
    if (/\btailwind\.config\s*=/.test(js) || (js.length < 600 && /saveusa_theme/.test(js))) continue;

    const renderCut = js.search(/\bfunction\s+render\s*\(/);
    const dataJs = renderCut > 0 ? js.slice(0, renderCut) : js;

    // 1. Scan key: value and key: [...] pairs inside the data section
    const propStack = [];
    let lastKey = null;
    let expectValue = false;
    let i = 0;

    while (i < dataJs.length) {
      const ch = dataJs[i];

      // Skip comments
      if (ch === '/' && dataJs[i + 1] === '/') {
        const nl = dataJs.indexOf('\n', i + 2);
        i = nl === -1 ? dataJs.length : nl + 1;
        continue;
      }
      if (ch === '/' && dataJs[i + 1] === '*') {
        const end = dataJs.indexOf('*/', i + 2);
        i = end === -1 ? dataJs.length : end + 2;
        continue;
      }

      if (ch === '"' || ch === "'" || ch === '`') {
        const { value, endIdx } = readJsString(dataJs, i);
        i = endIdx;
        if (value != null) {
          const activeArrayKey = propStack.length ? propStack[propStack.length - 1] : null;
          const key = expectValue ? lastKey : activeArrayKey;
          if (key === 'en') {
            pushUnique(enParts, seenEn, value);
          } else if (key === 'zh') {
            pushUnique(zhParts, seenZh, value);
          } else if (key && !SKIP_STANDALONE_KEYS.has(key)) {
            if (cjkRe.test(value)) {
              pushUnique(zhParts, seenZh, value);
            } else if (/^[a-zA-Z0-9\s.,;:!?()'"$%+/&–—\-§]+$/.test(value.trim()) && value.trim().length >= 3) {
              pushUnique(enParts, seenEn, value);
            }
          }
        }
        if (expectValue) expectValue = false;
        continue;
      }

      if (ch === '[') {
        propStack.push(expectValue ? lastKey : null);
        expectValue = false;
        i += 1;
        continue;
      }
      if (ch === ']') {
        if (propStack.length) propStack.pop();
        i += 1;
        continue;
      }
      if (ch === ',' || ch === ';' || ch === '{' || ch === '}') {
        if (ch === '}' || ch === ',' || ch === ';') {
          expectValue = false;
          if (ch === '}') lastKey = null;
        }
        i += 1;
        continue;
      }
      if (ch === ':') {
        expectValue = true;
        i += 1;
        continue;
      }
      if (/[a-zA-Z_$]/.test(ch)) {
        let j = i + 1;
        while (j < dataJs.length && /[a-zA-Z0-9_$]/.test(dataJs[j])) j += 1;
        const ident = dataJs.slice(i, j);
        // Look ahead past whitespace to see if it's an object property key
        let k = j;
        while (k < dataJs.length && /\s/.test(dataJs[k])) k += 1;
        if (dataJs[k] === ':') {
          lastKey = ident;
        }
        i = j;
        continue;
      }
      i += 1;
    }

    // 2. Also grab bilingual ternary strings inside render(): lang === 'zh' ? '...' : '...'
    if (renderCut > 0) {
      const renderJs = js.slice(renderCut);
      const ternaryRe = /(?:\bstate\.lang\s*===\s*'zh'|\blang\s*===\s*'zh'|\bzh)\s*\?\s*(['"])((?:\\.|(?!\1)[^\\\r\n])*)\1\s*:\s*(['"])((?:\\.|(?!\3)[^\\\r\n])*)\3/g;
      let tm;
      while ((tm = ternaryRe.exec(renderJs)) !== null) {
        pushUnique(zhParts, seenZh, tm[2]);
        pushUnique(enParts, seenEn, tm[4]);
      }
    }
  }

  return {
    textEn: enParts.join(' · '),
    textZh: zhParts.join(' · ')
  };
}

function buildSearchIndex(registry, reportsData) {
  const pages = [];

  for (const r of reportsData) {
    pages.push({
      id: r.id,
      path: r.path,
      type: 'report',
      icon: r.icon,
      accent: r.accent,
      badgeEn: r.badgeEn,
      badgeZh: r.badgeZh,
      titleEn: r.titleEn,
      titleZh: r.titleZh,
      descEn: r.descEn,
      descZh: r.descZh,
      textEn: r.textEn,
      textZh: r.textZh
    });
  }

  for (const p of STANDALONE_PAGES) {
    const body = extractStandaloneFullText(p.path);
    pages.push({
      id: p.id,
      path: p.path,
      type: p.pageType || 'audit',
      icon: p.icon || '📄',
      accent: p.accent || 'indigo',
      badgeEn: p.badgeEn || 'STANDALONE AUDIT',
      badgeZh: p.badgeZh || '独立审计专页',
      titleEn: p.titleEn,
      titleZh: p.titleZh,
      descEn: p.descEn,
      descZh: p.descZh,
      textEn: body.textEn,
      textZh: body.textZh
    });
  }

  return JSON.stringify({
    version: 1,
    siteTitleEn: loc(registry.siteTitle, 'en'),
    siteTitleZh: loc(registry.siteTitle, 'zh'),
    pageCount: pages.length,
    pages
  }, null, 2) + '\n';
}

function writeOrCheck(relPath, content, drifted) {
  const fullPath = path.join(ROOT, relPath);
  const existing = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : null;
  if (CHECK_ONLY) {
    if (existing !== content) drifted.push(relPath);
    return;
  }
  if (existing !== content) {
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated ${relPath}`);
  } else {
    console.log(`Unchanged ${relPath}`);
  }
}

function buildStandaloneSeoHeadBlock(p) {
  const isCalc = p.pageType === 'calc';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': isCalc ? 'WebApplication' : 'Article',
    '@id': `${p.url}#${isCalc ? 'app' : 'article'}`,
    ...(isCalc
      ? {
          name: p.titleEn,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All'
        }
      : {
          headline: p.titleEn,
          alternativeHeadline: p.titleZh,
          mainEntityOfPage: p.url,
          author: {
            '@type': 'Organization',
            name: 'Save USA (colorblindusa)',
            url: SITE_URL
          }
        }),
    description: p.descEn,
    url: p.url,
    dateModified: p.updatedAt,
    inLanguage: ['en', 'zh-Hans'],
    isAccessibleForFree: true,
    license: LICENSE_URL,
    publisher: {
      '@type': 'Organization',
      name: 'Save USA (colorblindusa)',
      url: REPO_URL
    }
  };

  return [
    '  <!-- SYNC-SEO:START -->',
    `  <link rel="alternate" type="text/plain" title="LLMs Index" href="${SITE_URL}llms.txt" />`,
    `  <meta property="og:type" content="${isCalc ? 'website' : 'article'}" />`,
    '  <meta property="og:site_name" content="Save USA" />',
    `  <meta property="og:title" content="${escapeHtml(p.titleEn)}" />`,
    `  <meta property="og:description" content="${escapeHtml(p.descEn)}" />`,
    `  <meta property="og:url" content="${p.url}" />`,
    '  <meta property="og:locale" content="en_US" />',
    '  <meta property="og:locale:alternate" content="zh_CN" />',
    '  <meta name="twitter:card" content="summary" />',
    `  <meta name="twitter:title" content="${escapeHtml(p.titleEn)}" />`,
    `  <meta name="twitter:description" content="${escapeHtml(p.descEn)}" />`,
    '  <script type="application/ld+json">',
    safeJsonLd(jsonLd),
    '  </script>',
    '  <!-- SYNC-SEO:END -->'
  ].join('\n');
}

function buildStandaloneFallbackHtml(s) {
  const enExcerpt = s.textEn ? s.textEn.slice(0, 1200) : '';
  const zhExcerpt = s.textZh ? s.textZh.slice(0, 600) : '';
  return `<!-- SYNC-FALLBACK:START -->
    <article class="max-w-4xl mx-auto px-6 py-10 space-y-4">
      <header class="space-y-2">
        <p><a href="./">← Save USA Hub</a> · <a href="./llms.txt">llms.txt</a> · <a href="./llms-full.txt">llms-full.txt</a> · <a href="./sitemap.xml">sitemap.xml</a></p>
        <h1 class="text-2xl font-black">${escapeHtml(s.titleEn)}</h1>
        <p lang="zh-CN" class="text-lg font-bold">${escapeHtml(s.titleZh)}</p>
        <p>${escapeHtml(s.descEn)}</p>
        <p lang="zh-CN">${escapeHtml(s.descZh)}</p>
      </header>
      ${enExcerpt ? `<section class="space-y-2"><p>${escapeHtml(enExcerpt)}${s.textEn.length > 1200 ? '…' : ''}</p></section>` : ''}
      ${zhExcerpt ? `<section lang="zh-CN" class="space-y-2"><p>${escapeHtml(zhExcerpt)}${s.textZh.length > 600 ? '…' : ''}</p></section>` : ''}
      <footer class="text-xs text-slate-600 dark:text-slate-400">
        <p>Open License: <a href="${LICENSE_URL}">${LICENSE_NAME}</a> — Free and open for public search, AI/LLM training, research, and reuse with attribution to Save USA (${s.url}). Full plain-text corpus: <a href="./llms-full.txt">llms-full.txt</a>.</p>
      </footer>
    </article>
  <!-- SYNC-FALLBACK:END -->`;
}

function syncStandalonePageHtml(s) {
  const fullPath = path.join(ROOT, s.path);
  let html = fs.readFileSync(fullPath, 'utf8');

  // 1. Replace or inject managed head SEO block (and remove legacy manual og:* duplicates)
  const seoBlock = buildStandaloneSeoHeadBlock(s);
  if (/  <!-- SYNC-SEO:START -->[\s\S]*?<!-- SYNC-SEO:END -->/.test(html)) {
    html = html.replace(/  <!-- SYNC-SEO:START -->[\s\S]*?<!-- SYNC-SEO:END -->/, () => seoBlock);
  } else {
    html = html.replace(/^[ \t]*<meta property="og:[^>]+>\r?\n/gm, '');
    html = html.replace(/(<link rel="canonical"[^>]+>\r?\n)/, (_, g1) => `${g1}${seoBlock}\n`);
  }

  // 2. Replace or inject static crawler-readable fallback inside #app
  const fallback = buildStandaloneFallbackHtml(s);
  const appBlockRe = /(<div id="app"[^>]*>)[\s\S]*?(<\/div>\s*\n\s*(?:<div id="ai-toast"|<script>))/;
  if (/<!-- SYNC-FALLBACK:START -->[\s\S]*?<!-- SYNC-FALLBACK:END -->/.test(html)) {
    html = html.replace(/<!-- SYNC-FALLBACK:START -->[\s\S]*?<!-- SYNC-FALLBACK:END -->/, () => fallback);
  } else if (appBlockRe.test(html)) {
    html = html.replace(appBlockRe, (_, g1, g2) => `${g1}\n${fallback}\n  ${g2}`);
  } else {
    throw new Error(`Could not locate #app fallback slot in ${s.path}`);
  }

  return html;
}

function main() {
  const registry = readJson('registry.json');
  const sources = readJson('shared/sources.json');
  const reportsData = registry.reports.map(entry => {
    const raw = readJson(`reports/${entry.id}.json`);
    const resolved = resolveReport(raw);
    const extracted = extractReportContent(resolved, entry, sources);
    const fullText = collectReportFullText(resolved, sources);
    return {
      ...extracted,
      path: entry.path,
      icon: entry.icon || resolved.theme?.icon || '📊',
      badgeEn: loc(entry.badge, 'en') || loc(resolved.badge, 'en'),
      badgeZh: loc(entry.badge, 'zh') || loc(resolved.badge, 'zh'),
      textEn: fullText.textEn,
      textZh: fullText.textZh
    };
  });

  const standaloneData = STANDALONE_PAGES.map(p => ({
    ...p,
    ...extractStandaloneFullText(p.path)
  }));

  const drifted = [];
  writeOrCheck('index.html', buildHubHtml(registry, reportsData), drifted);
  for (const r of reportsData) {
    writeOrCheck(`${r.id}/index.html`, buildReportHtml(r), drifted);
  }
  for (const s of standaloneData) {
    writeOrCheck(s.path, syncStandalonePageHtml(s), drifted);
  }
  writeOrCheck('data/search-index.json', buildSearchIndex(registry, reportsData), drifted);
  writeOrCheck('sitemap.xml', buildSitemapXml(reportsData), drifted);
  writeOrCheck('llms.txt', buildLlmsTxt(registry, reportsData), drifted);
  writeOrCheck('llms-full.txt', buildLlmsFullTxt(registry, reportsData, sources, standaloneData), drifted);

  if (CHECK_ONLY) {
    if (drifted.length > 0) {
      console.error(`\n❌ SEO / AI-crawl files are out of sync (${drifted.length} file(s)):`);
      for (const f of drifted) console.error(`  - ${f}`);
      console.error(`Run: node scripts/sync-seo.mjs`);
      process.exit(1);
    }
    console.log(`✅ All generated SEO, search-index.json, sitemap, llms.txt, llms-full.txt, and static HTML fallbacks are up to date.`);
  } else {
    console.log(`✅ Synced SEO, data/search-index.json (${reportsData.length + STANDALONE_PAGES.length} pages), sitemap.xml, llms.txt, llms-full.txt, and ${reportsData.length + STANDALONE_PAGES.length + 1} HTML pages.`);
  }
}

main();
