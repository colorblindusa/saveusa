import { t, interpolate, escapeHtml } from '../core/i18n.js';
import { getAccent } from '../core/theme.js';
import { computeRoleSnapshot, computeFundingShare, computeHealthcarePlan, computeFairShareCliff } from '../calculators/models.js';

function renderSliderTicks(ticks, lang) {
  return `
    <div class="flex justify-between gap-2 font-mono text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
      ${ticks.map(tk => {
        const full = t(tk, lang);
        const short = full.split(/\s*\(/)[0];
        return `
          <span class="text-center">
            <span class="sm:hidden font-bold">${escapeHtml(short)}</span>
            <span class="hidden sm:inline">${escapeHtml(full)}</span>
          </span>
        `;
      }).join('')}
    </div>
  `;
}

export function renderRoleVoterSim(sec, secIdx, ctx) {
  const { lang, ui, report, sectionState } = ctx;
  const accent = getAccent(report.theme.accent);
  const rs = ui.roleSim;
  const fs = ui.fundingSim;
  const yr = t(ui.yrSuffix, lang);
  const mo = t(ui.moSuffix, lang);
  const roles = sec.resolvedRoles;
  const st = sectionState[secIdx] || {};
  const defaultRole = roles.find(r => r.id === sec.defaultRoleId) || roles[0];
  const activeRole = roles.find(r => r.id === st.roleId) || defaultRole;
  const income = st.income ?? activeRole.defaultIncome;
  const choiceIdx = st.choiceIdx ?? null;
  const isFundingMode = sec.mode === 'funding-share';

  const metrics = computeRoleSnapshot(income, activeRole.calcParams);
  const funding = isFundingMode
    ? computeFundingShare(income, activeRole.calcParams, activeRole.fundingParams, sec.benchmarks)
    : null;
  const vars = { income: income.toLocaleString(), tax: metrics.tax.toLocaleString() };
  const cliffRaw = activeRole.cliffAlert.threshold != null && income <= activeRole.cliffAlert.threshold
    ? activeRole.cliffAlert.below
    : activeRole.cliffAlert.above;
  const cliffText = interpolate(t(cliffRaw, lang), vars);

  const notes = activeRole.calcParams.notes || {};
  const fmtAmt = (val) => {
    const m = Math.round(val / 12);
    if (val <= 0) {
      return `<div class="text-right font-mono shrink-0"><div class="text-sm font-black text-emerald-700 dark:text-emerald-400">$0</div><div class="text-[11px] text-slate-500 dark:text-slate-400">$0/${escapeHtml(mo)}</div></div>`;
    }
    return `<div class="text-right font-mono shrink-0"><div class="text-sm font-black text-rose-700 dark:text-rose-400">-$${val.toLocaleString()}/${escapeHtml(yr)}</div><div class="text-[11px] text-slate-600 dark:text-slate-400">-$${m.toLocaleString()}/${escapeHtml(mo)}</div></div>`;
  };
  const fmtDecadeAmt = (valYr) => {
    const v20 = valYr * 20;
    if (valYr <= 0) {
      return `<div class="text-right font-mono shrink-0"><div class="text-sm font-black text-emerald-700 dark:text-emerald-400">$0/${escapeHtml(yr)}</div><div class="text-[11px] text-slate-500 dark:text-slate-400">$0 (20y)</div></div>`;
    }
    return `<div class="text-right font-mono shrink-0"><div class="text-sm font-black text-rose-700 dark:text-rose-400">-$${valYr.toLocaleString()}/${escapeHtml(yr)}</div><div class="text-[11px] font-bold text-amber-700 dark:text-amber-300">-$${v20.toLocaleString()} (20y)</div></div>`;
  };
  const renderLine = (icon, label, note, val, formatter = fmtAmt) => `
    <div class="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0">
      <div class="min-w-0">
        <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">${icon} ${escapeHtml(label)}</div>
        ${note ? `<div class="text-xs text-slate-600 dark:text-slate-400 leading-snug mt-0.5">${escapeHtml(note)}</div>` : ''}
      </div>
      ${formatter(val)}
    </div>
  `;

  const choices = [activeRole.optA, activeRole.optB];
  let verdictHtml = '';
  if (choiceIdx !== null) {
    const opt = choices[choiceIdx];
    const isGood = choiceIdx === 1;
    const otherIdx = choiceIdx === 0 ? 1 : 0;
    verdictHtml = `
      <div class="rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-sm">
        <div class="px-5 py-4 ${isGood ? 'bg-emerald-950 text-white' : 'bg-red-950 text-white'} flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="font-mono text-xs uppercase tracking-wider ${isGood ? 'text-emerald-300' : 'text-red-300'}">
              ${escapeHtml(t(rs.verdictSub, lang))}: $${income.toLocaleString()}/${escapeHtml(yr)}
            </div>
            <h4 class="text-base sm:text-lg font-black mt-0.5">
              ${escapeHtml(isGood ? t(rs.verdictGood, lang) : t(rs.verdictBad, lang))}
            </h4>
          </div>
          <button data-action="role-vote" data-sec="${secIdx}" data-choice="${otherIdx}"
                  class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-extrabold transition">
            ${escapeHtml(t(rs.compareOther, lang))}
          </button>
        </div>
        <div class="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-950">
          <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div class="font-mono text-xs font-extrabold text-amber-700 dark:text-amber-400">${escapeHtml(t(rs.hShort, lang))}</div>
            <p class="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">${escapeHtml(interpolate(t(opt.short, lang), vars))}</p>
          </div>
          <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div class="font-mono text-xs font-extrabold ${isGood ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-rose-400'}">${escapeHtml(t(rs.hLong, lang))}</div>
            <p class="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">${escapeHtml(interpolate(t(opt.long, lang), vars))}</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-900 dark:bg-slate-900 border border-slate-700 text-white space-y-2">
            <div class="font-mono text-xs font-extrabold text-cyan-400">${escapeHtml(t(rs.hFuture, lang))}</div>
            <p class="text-sm text-slate-200 leading-relaxed">${escapeHtml(interpolate(t(opt.future, lang), vars))}</p>
          </div>
        </div>
      </div>
    `;
  }

  const ledgerBodyHtml = isFundingMode ? `
        <!-- Multi-Decade Funding-Share KPI Strip -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs">
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(fs.kpi1Yr, lang))}</div>
            <div class="text-sm sm:text-base font-black text-rose-700 dark:text-rose-400 mt-1">-$${funding.totalYr.toLocaleString()}/${escapeHtml(yr)}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">-$${Math.round(funding.totalYr / 12).toLocaleString()}/${escapeHtml(mo)}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(fs.kpi10Yr, lang))}</div>
            <div class="text-sm sm:text-base font-black text-red-600 dark:text-rose-400 mt-1">-$${funding.total10Yr.toLocaleString()}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">10 ${lang === 'zh' ? '年累计' : 'yrs cumulative'}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-red-950 dark:bg-red-950/90 border-2 border-red-600 text-white col-span-2 sm:col-span-1 shadow">
            <div class="text-[11px] text-rose-200 font-bold">${escapeHtml(t(fs.kpi20Yr, lang))}</div>
            <div class="text-base sm:text-lg font-black text-amber-300 mt-1">-$${funding.total20Yr.toLocaleString()}</div>
            <div class="text-[11px] text-rose-200">2006–2026</div>
          </div>
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(fs.kpiShareOfTax, lang))}</div>
            <div class="text-sm sm:text-base font-black text-amber-700 dark:text-amber-400 mt-1">${funding.taxDivertedPct}%</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">IRS: -$${funding.fedTax.toLocaleString()}/${escapeHtml(yr)}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 col-span-2 sm:col-span-1">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(fs.kpiSubReceived, lang))}</div>
            <div class="text-sm sm:text-base font-black ${funding.sub > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-200'} mt-1">${funding.sub > 0 ? `+$${funding.sub.toLocaleString()}/${escapeHtml(yr)}` : '$0'}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${funding.sub > 0 ? `+$${(funding.sub * 20).toLocaleString()} (20y)` : (lang === 'zh' ? '纯输血净贡献者' : '100% Net Donor')}</div>
          </div>
        </div>

        <!-- 3-Column Decades-Long Funding Trail -->
        <div class="space-y-3">
          <div class="font-mono text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            🩸 ${escapeHtml(t(fs.autopsyHeader, lang))}
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <!-- Col 1: Federal IRS Siphon -->
            <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 pb-2.5 mb-1 border-b border-slate-200 dark:border-slate-700">
                  <span class="font-mono text-xs font-extrabold text-red-700 dark:text-rose-400">${escapeHtml(t(fs.colFed, lang))}</span>
                  <span class="font-mono text-xs font-black text-red-700 dark:text-rose-400">-$${(funding.fedTotalYr * 20).toLocaleString()}</span>
                </div>
                ${renderLine('🩸', t(fs.rowNyCaSiphon, lang), t(fs.noteNyCaSiphon, lang), funding.nyCaSiphonYr, fmtDecadeAmt)}
                ${renderLine('💸', t(fs.rowFedDebt, lang), t(fs.noteFedDebt, lang), funding.fedDebtWelfareYr, fmtDecadeAmt)}
              </div>
              <div class="mt-3 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300">
                <span>${lang === 'zh' ? '20 年联邦抽血合计' : '20-Yr Federal Siphon'}</span>
                <span class="text-red-600 dark:text-rose-400">-$${(funding.fedTotalYr * 20).toLocaleString()}</span>
              </div>
            </div>

            <!-- Col 2: State/City & Commercial Spillover -->
            <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 pb-2.5 mb-1 border-b border-slate-200 dark:border-slate-700">
                  <span class="font-mono text-xs font-extrabold text-amber-800 dark:text-amber-400">${escapeHtml(t(fs.colLocal, lang))}</span>
                  <span class="font-mono text-xs font-black text-amber-800 dark:text-amber-400">-$${(funding.localTotalYr * 20).toLocaleString()}</span>
                </div>
                ${renderLine('🏛️', t(fs.rowLocalPipe, lang), funding.localPipeYr === 0 ? t(fs.noteLocalZero, lang) : t(fs.noteLocalActive, lang), funding.localPipeYr, fmtDecadeAmt)}
                ${renderLine('🏥', t(fs.rowShift, lang), t(fs.noteShift, lang), funding.commercialShiftYr, fmtDecadeAmt)}
              </div>
              <div class="mt-3 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300">
                <span>${lang === 'zh' ? '20 年地方与保费转嫁' : '20-Yr Local & Bill Shift'}</span>
                <span class="text-amber-700 dark:text-amber-400">-$${(funding.localTotalYr * 20).toLocaleString()}</span>
              </div>
            </div>

            <!-- Col 3: What YOUR 20-Year Bill Actually Funded -->
            <div class="p-4 rounded-xl bg-slate-950 dark:bg-slate-900 border-2 border-red-600/80 text-white flex flex-col justify-between">
              <div class="space-y-2.5">
                <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <span class="font-mono text-xs font-extrabold text-amber-400">${escapeHtml(t(fs.colEquiv, lang))}</span>
                </div>
                <div class="grid grid-cols-2 gap-2.5 font-mono">
                  <div class="p-2.5 rounded-lg bg-red-950/60 border border-red-800/70">
                    <div class="text-lg font-black text-amber-300">${funding.equivalencies.juvenileMonths}</div>
                    <div class="text-[11px] font-sans text-rose-100 leading-snug mt-0.5">${escapeHtml(t(fs.eqJuvenile, lang))}</div>
                  </div>
                  <div class="p-2.5 rounded-lg bg-red-950/60 border border-red-800/70">
                    <div class="text-lg font-black text-rose-300">${funding.equivalencies.adultMonths}</div>
                    <div class="text-[11px] font-sans text-rose-100 leading-snug mt-0.5">${escapeHtml(t(fs.eqAdult, lang))}</div>
                  </div>
                  <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-700">
                    <div class="text-lg font-black text-cyan-300">${funding.equivalencies.schoolYears}</div>
                    <div class="text-[11px] font-sans text-slate-200 leading-snug mt-0.5">${escapeHtml(t(fs.eqSchool, lang))}</div>
                  </div>
                  <div class="p-2.5 rounded-lg bg-slate-900 border border-slate-700">
                    <div class="text-lg font-black text-amber-300">${funding.equivalencies.breakupYears}</div>
                    <div class="text-[11px] font-sans text-slate-200 leading-snug mt-0.5">${escapeHtml(t(fs.eqBreakup, lang))}</div>
                  </div>
                </div>
              </div>
              <div class="mt-3 pt-2.5 border-t border-slate-800 text-xs text-rose-200 font-medium leading-snug">
                ${escapeHtml(t(fs.eqFooter, lang))}
              </div>
            </div>
          </div>
        </div>
  ` : `
        <!-- Top-Line Financial Summary Strip -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs">
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(rs.grossLabel, lang))}</div>
            <div class="text-sm sm:text-base font-black text-slate-950 dark:text-white mt-1">$${metrics.income.toLocaleString()}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">$${Math.round(metrics.income / 12).toLocaleString()}/${escapeHtml(mo)}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(rs.taxLabel, lang))}</div>
            <div class="text-sm sm:text-base font-black text-red-600 dark:text-rose-400 mt-1">-$${metrics.tax.toLocaleString()}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">-$${Math.round(metrics.tax / 12).toLocaleString()}/${escapeHtml(mo)}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(rs.subLabel, lang))}</div>
            <div class="text-sm sm:text-base font-black text-emerald-700 dark:text-emerald-400 mt-1">${metrics.sub > 0 ? `+$${metrics.sub.toLocaleString()}` : '$0'}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${metrics.sub > 0 ? `+$${Math.round(metrics.sub / 12).toLocaleString()}/${escapeHtml(mo)}` : `$0/${escapeHtml(mo)}`}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
            <div class="text-[11px] text-slate-600 dark:text-slate-400">${escapeHtml(t(rs.hiddenLabel, lang))}</div>
            <div class="text-sm sm:text-base font-black text-rose-700 dark:text-rose-400 mt-1">${metrics.hidden > 0 ? `-$${metrics.hidden.toLocaleString()}` : '$0'}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">${metrics.hidden > 0 ? `-$${Math.round(metrics.hidden / 12).toLocaleString()}/${escapeHtml(mo)}` : `$0/${escapeHtml(mo)}`}</div>
          </div>
          <div class="p-3.5 rounded-xl bg-slate-950 dark:bg-slate-800 border border-slate-800 dark:border-amber-500/60 text-white col-span-2 sm:col-span-1">
            <div class="text-[11px] text-amber-300">${escapeHtml(t(rs.netLabel, lang))}</div>
            <div class="text-sm sm:text-base font-black ${metrics.net < 60000 ? 'text-amber-300' : 'text-emerald-400'} mt-1">$${metrics.net.toLocaleString()}/${escapeHtml(yr)}</div>
            <div class="text-[11px] text-slate-300">$${Math.round(metrics.net / 12).toLocaleString()}/${escapeHtml(mo)}</div>
          </div>
        </div>

        <!-- Itemized 3-Column Paycheck Autopsy -->
        <div class="space-y-3">
          <div class="font-mono text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            🔪 ${escapeHtml(t(rs.breakdownHeader, lang))}
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <!-- Col 1: Taxes Split -->
            <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 pb-2.5 mb-1 border-b border-slate-200 dark:border-slate-700">
                  <span class="font-mono text-xs font-extrabold text-red-700 dark:text-rose-400">${escapeHtml(t(rs.colTaxes, lang))}</span>
                  <span class="font-mono text-xs font-black text-red-700 dark:text-rose-400">-$${metrics.tax.toLocaleString()}</span>
                </div>
                ${renderLine('🇺🇸', t(rs.rowFedTax, lang), lang === 'zh' ? 'IRS 联邦个税 + 社保/医保税' : 'IRS federal income + Social Security & Medicare', metrics.fedTax)}
                ${renderLine('🏛️', t(activeRole.calcParams.stateTaxLabel, lang), metrics.stateTax === 0 ? (lang === 'zh' ? '免州个税或低于起征点，但仍被联邦税抽血' : '$0 state tax here — Washington still takes Federal IRS') : (lang === 'zh' ? '州个人所得税 + 纽约市/地方税' : 'State + municipal income withholding'), metrics.stateTax)}
              </div>
              <div class="mt-3 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300">
                <span>${lang === 'zh' ? '综合有效税率' : 'Effective Tax Bite'}</span>
                <span class="text-red-600 dark:text-rose-400">${Math.round((metrics.tax / Math.max(1, metrics.income)) * 1000) / 10}%</span>
              </div>
            </div>

            <!-- Col 2: Insurance Bleed -->
            <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 pb-2.5 mb-1 border-b border-slate-200 dark:border-slate-700">
                  <span class="font-mono text-xs font-extrabold text-rose-700 dark:text-rose-400">${escapeHtml(t(rs.colInsurance, lang))}</span>
                  <span class="font-mono text-xs font-black text-rose-700 dark:text-rose-400">-$${metrics.insurance.total.toLocaleString()}</span>
                </div>
                ${renderLine('🏥', t(rs.rowMedIns, lang), t(notes.medical, lang), metrics.insurance.medical)}
                ${renderLine('🏠', t(rs.rowHomeIns, lang), t(notes.home, lang), metrics.insurance.home)}
                ${renderLine('🚗', t(rs.rowAutoIns, lang), t(notes.auto, lang), metrics.insurance.auto)}
              </div>
              <div class="mt-3 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300">
                <span>${lang === 'zh' ? '三险月均失血' : 'Monthly Insurance Drain'}</span>
                <span class="text-rose-600 dark:text-rose-400">-$${Math.round(metrics.insurance.total / 12).toLocaleString()}/${escapeHtml(mo)}</span>
              </div>
            </div>

            <!-- Col 3: Utilities, Commute & Daycare -->
            <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 pb-2.5 mb-1 border-b border-slate-200 dark:border-slate-700">
                  <span class="font-mono text-xs font-extrabold text-amber-800 dark:text-amber-400">${escapeHtml(t(rs.colBills, lang))}</span>
                  <span class="font-mono text-xs font-black text-amber-800 dark:text-amber-400">-$${metrics.bills.total.toLocaleString()}</span>
                </div>
                ${renderLine('⚡', t(rs.rowElectric, lang), t(notes.electric, lang), metrics.bills.electric)}
                ${renderLine('🔥', t(rs.rowGas, lang), t(notes.gas, lang), metrics.bills.gas)}
                ${renderLine('💧', t(rs.rowWater, lang), t(notes.water, lang), metrics.bills.water)}
                ${renderLine('🚆', t(rs.rowCommute, lang), t(notes.commute, lang), metrics.bills.commute)}
                ${metrics.bills.daycare > 0 ? renderLine('👶', t(rs.rowDaycare, lang), t(notes.daycare, lang), metrics.bills.daycare) : ''}
              </div>
              <div class="mt-3 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300">
                <span>${lang === 'zh' ? '刚性账单月均' : 'Monthly Bills & Commute'}</span>
                <span class="text-amber-700 dark:text-amber-400">-$${Math.round(metrics.bills.total / 12).toLocaleString()}/${escapeHtml(mo)}</span>
              </div>
            </div>
          </div>
        </div>
  `;

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-amber-500 space-y-6">
      <div class="space-y-2 border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <span class="inline-block px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 font-mono text-xs font-extrabold uppercase leading-snug">
          ${escapeHtml(t(sec.badge, lang))}
        </span>
        <h3 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(sec.title, lang))}</h3>
        <p class="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">${escapeHtml(t(sec.subtitle, lang))}</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        ${roles.map(r => {
          const active = r.id === activeRole.id;
          return `
            <button data-action="select-role" data-sec="${secIdx}" data-role="${escapeHtml(r.id)}"
                    class="p-3.5 rounded-xl text-left transition flex flex-col justify-between gap-2 ${
                      active
                        ? 'bg-slate-950 dark:bg-slate-800 text-white border-2 border-slate-950 dark:border-amber-400 shadow-md ring-1 ring-amber-400/30'
                        : 'bg-slate-50 hover:bg-white dark:bg-slate-950/70 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700'
                    }">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xl">${escapeHtml(r.icon)}</span>
                ${!r.hasVote ? `<span class="px-2 py-0.5 rounded bg-red-600 text-white font-mono text-[10px] font-extrabold">${escapeHtml(t(rs.noVote, lang))}</span>` : ''}
              </div>
              <div class="text-xs sm:text-[13px] font-extrabold leading-snug">${escapeHtml(t(r.name, lang))}</div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">${escapeHtml(activeRole.icon)} ${escapeHtml(t(activeRole.name, lang))}</div>
          <span class="px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-amber-600 text-amber-300 dark:text-white font-mono text-sm sm:text-base font-black">
            $${income.toLocaleString()} / ${escapeHtml(yr)} ($${Math.round(income / 12).toLocaleString()}/${escapeHtml(mo)})
          </span>
        </div>

        <div class="space-y-2.5">
          <input type="range" data-action="role-income" data-sec="${secIdx}"
                 min="${sec.slider.min}" max="${sec.slider.max}" step="${sec.slider.step}" value="${income}" class="w-full" />
          ${renderSliderTicks(sec.slider.ticks, lang)}
        </div>

        ${ledgerBodyHtml}

        <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-200 dark:border-amber-800/80 text-sm text-slate-800 dark:text-amber-100 font-medium leading-relaxed">
          ${escapeHtml(cliffText)}
        </div>
      </div>

      <div class="space-y-3">
        <div class="font-mono text-xs font-extrabold text-slate-700 dark:text-slate-300">
          ${escapeHtml(activeRole.hasVote ? t(rs.promptVote, lang) : t(rs.promptVoice, lang))}
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${choices.map((opt, idx) => {
            const isChosen = choiceIdx === idx;
            const chosenRing = idx === 0
              ? 'bg-slate-950 dark:bg-red-950/60 text-white border-slate-950 dark:border-rose-500 shadow-lg'
              : 'bg-slate-950 dark:bg-emerald-950/60 text-white border-slate-950 dark:border-emerald-500 shadow-lg';
            return `
              <button data-action="role-vote" data-sec="${secIdx}" data-choice="${idx}"
                      class="text-left p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 group ${
                        isChosen
                          ? chosenRing
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-900 dark:hover:bg-slate-800 hover:text-white border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                      }">
                <div class="space-y-2">
                  <span class="inline-block px-2.5 py-0.5 rounded font-mono text-[11px] font-extrabold ${
                    idx === 0 ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  }">
                    ${escapeHtml(idx === 0 ? t(rs.optABadge, lang) : t(rs.optBBadge, lang))}
                  </span>
                  <div class="text-sm sm:text-base font-black leading-snug">${escapeHtml(t(opt.title, lang))}</div>
                  <p class="text-sm leading-relaxed ${isChosen ? 'text-slate-200' : 'text-slate-600 dark:text-slate-300 group-hover:text-slate-200'}">
                    ${escapeHtml(t(opt.desc, lang))}
                  </p>
                </div>
                <div class="font-mono text-xs font-extrabold ${idx === 0 ? 'text-red-500 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}">
                  ${escapeHtml(activeRole.hasVote ? t(rs.ctaVote, lang) : t(rs.ctaVoice, lang))}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      ${verdictHtml}
    </section>
  `;
}

export function renderHealthcareCalc(sec, secIdx, ctx) {
  const { lang, activeView, ui, report, sectionState } = ctx;
  const accent = getAccent(report.theme.accent);
  const yr = t(ui.yrSuffix, lang);
  const st = sectionState[secIdx] || {};
  const planId = st.planId || sec.plans[0].id;
  const income = st.income ?? sec.slider.default;
  const plan = sec.plans.find(p => p.id === planId) || sec.plans[0];
  const res = computeHealthcarePlan(income, plan, activeView || 'nyc');

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-slate-950 dark:border-t-slate-500 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-200 font-mono text-xs font-extrabold leading-snug">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <span class="px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-rose-600 text-rose-300 dark:text-white font-mono text-base font-black">
          $${income.toLocaleString()} / ${escapeHtml(yr)}
        </span>
      </div>

      <div class="flex flex-wrap gap-2">
        ${sec.plans.map(p => {
          const active = p.id === plan.id;
          return `
            <button data-action="hc-plan" data-sec="${secIdx}" data-plan="${escapeHtml(p.id)}"
                    class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                      active
                        ? accent.activeTab
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                    }">
              ${escapeHtml(t(p.label, lang))}
            </button>
          `;
        }).join('')}
      </div>

      <input type="range" data-action="hc-income" data-sec="${secIdx}"
             min="${sec.slider.min}" max="${sec.slider.max}" step="${sec.slider.step}" value="${income}" class="w-full" />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 space-y-3 text-sm">
          <div class="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
            <span class="text-slate-600 dark:text-slate-300">${lang === 'en' ? 'Annual Plan Total Pool:' : '年度保单总资金池：'}</span>
            <span class="font-mono font-black text-slate-950 dark:text-white whitespace-nowrap">$${res.totalPkg.toLocaleString()}/${escapeHtml(yr)}</span>
          </div>
          <div class="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
            <span class="text-slate-600 dark:text-slate-300">${lang === 'en' ? 'Your Direct Premium Outflow:' : '你直接承担保费部分：'}</span>
            <span class="font-mono font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap">$${res.employeeDirect.toLocaleString()}/${escapeHtml(yr)}</span>
          </div>
          <div class="flex justify-between gap-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
            <span class="text-slate-600 dark:text-slate-300">${lang === 'en' ? 'Out-of-Pocket on $60k Stay:' : '$6万住院自付免赔额：'}</span>
            <span class="font-mono font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">$${res.stayOop.toLocaleString()}</span>
          </div>
          <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
            ${escapeHtml(t(res.noteObj, lang))}
          </p>
        </div>

        <div class="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
          <div class="font-mono text-xs font-extrabold uppercase text-slate-600 dark:text-slate-300">
            ${lang === 'en' ? `WHERE YOUR $${res.totalPkg.toLocaleString()}/YR POOL ACTUALLY GOES:` : `你的 $${res.totalPkg.toLocaleString()}/年 医保资金池真实去向：`}
          </div>
          <div class="space-y-3">
            ${sec.breakdownBars.map(b => {
              const dollars = Math.round(res.totalPkg * (b.pct / 100));
              return `
                <div class="space-y-1.5">
                  <div class="flex items-baseline justify-between gap-3 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                    <span class="leading-snug">${escapeHtml(t(b.label, lang))}</span>
                    <span class="font-mono shrink-0">$${dollars.toLocaleString()}/${escapeHtml(yr)}</span>
                  </div>
                  <div class="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div class="h-full ${b.color} rounded-full" style="width:${b.pct}%"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderMultiRoundVoter(sec, secIdx, ctx) {
  const { lang, sectionState } = ctx;
  const st = sectionState[secIdx] || {};
  const role = sec.roles.find(r => r.id === st.roleId) || sec.roles[0];
  const roundIdx = st.roundIdx ?? 0;
  const pkg = st.pkg ?? role.basePkg;
  const oop = st.oop ?? role.baseOop;
  const carePct = st.carePct ?? 34;
  const lastFeedback = st.lastFeedback || null;

  const isDone = roundIdx >= sec.rounds.length;
  const rd = !isDone ? sec.rounds[roundIdx] : null;

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-rose-600 dark:border-t-rose-500 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 py-1 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-200 font-mono text-xs font-extrabold leading-snug">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <button data-action="mrv-reset" data-sec="${secIdx}"
                class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
          ${lang === 'en' ? 'Restart Simulation' : '重新模拟'}
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        ${sec.roles.map(r => {
          const active = r.id === role.id;
          return `
            <button data-action="mrv-role" data-sec="${secIdx}" data-role="${escapeHtml(r.id)}"
                    class="p-3.5 rounded-xl text-left transition space-y-1.5 ${
                      active
                        ? 'bg-slate-950 dark:bg-slate-800 text-white border-2 border-slate-950 dark:border-rose-400 shadow-md ring-1 ring-rose-400/30'
                        : 'bg-slate-50 hover:bg-white dark:bg-slate-950/70 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700'
                    }">
              <div class="text-lg">${escapeHtml(r.icon)}</div>
              <div class="text-sm font-extrabold leading-snug">${escapeHtml(t(r.name, lang))}</div>
              <div class="text-xs leading-relaxed ${active ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'}">${escapeHtml(t(r.note, lang))}</div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="grid grid-cols-3 gap-3 font-mono text-center">
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80">
          <div class="text-[11px] text-slate-600 dark:text-slate-400">${lang === 'en' ? 'ANNUAL PLAN' : '年度保单'}</div>
          <div class="text-base sm:text-lg font-black text-slate-950 dark:text-white mt-0.5">$${pkg.toLocaleString()}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80">
          <div class="text-[11px] text-slate-600 dark:text-slate-400">${lang === 'en' ? 'OUT-OF-POCKET' : '自付免赔'}</div>
          <div class="text-base sm:text-lg font-black text-rose-600 dark:text-rose-400 mt-0.5">$${oop.toLocaleString()}</div>
        </div>
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80">
          <div class="text-[11px] text-slate-600 dark:text-slate-400">${lang === 'en' ? 'FRONTLINE CARE' : '一线临床占比'}</div>
          <div class="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 mt-0.5">${carePct}%</div>
        </div>
      </div>

      ${lastFeedback ? `
        <div class="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 text-sm text-slate-100 leading-relaxed">
          ${escapeHtml(t(lastFeedback, lang))}
        </div>
      ` : ''}

      ${isDone ? `
        <div class="p-5 rounded-2xl bg-slate-950 text-white space-y-3 border border-slate-700">
          <div class="font-mono text-xs text-amber-400">${lang === 'en' ? 'SIMULATION COMPLETE' : '4 轮医保博弈完成'}</div>
          <h4 class="text-lg font-black text-emerald-400 leading-snug">
            ${lang === 'en'
              ? `Final Outcome for ${t(role.name, lang)}: $${pkg.toLocaleString()}/yr plan · $${oop.toLocaleString()} out-of-pocket · ${carePct}% reaching frontline care`
              : `${t(role.name, lang)} 最终结果：年保费 $${pkg.toLocaleString()} · 自付 $${oop.toLocaleString()} · 一线临床占比 ${carePct}%`}
          </h4>
          <button data-action="mrv-reset" data-sec="${secIdx}" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-extrabold">
            ${lang === 'en' ? 'Play Again' : '再试一次'}
          </button>
        </div>
      ` : `
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 space-y-4">
          <div class="font-mono text-xs font-extrabold text-rose-700 dark:text-rose-400">${escapeHtml(t(rd.tag, lang))}</div>
          <div class="text-base font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(rd.question, lang))}</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${rd.choices.map((c, ci) => `
              <button data-action="mrv-vote" data-sec="${secIdx}" data-choice="${ci}"
                      class="text-left p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-900 dark:hover:bg-slate-800 hover:text-white border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 transition space-y-2 group">
                <div class="text-sm sm:text-base font-black leading-snug">${escapeHtml(t(c.title, lang))}</div>
                <p class="text-sm text-slate-600 dark:text-slate-300 group-hover:text-slate-200 leading-relaxed">${escapeHtml(t(c.desc, lang))}</p>
              </button>
            `).join('')}
          </div>
        </div>
      `}
    </section>
  `;
}

export function renderFairShareCalc(sec, secIdx, ctx) {
  const { lang, ui, sectionState } = ctx;
  const yr = t(ui.yrSuffix, lang);
  const st = sectionState[secIdx] || {};
  const income = st.income ?? sec.slider.default;
  const r = computeFairShareCliff(income, sec.params);

  const taxNote = income >= 100000
    ? (lang === 'zh' ? '你已进入贡献全美超 70% 联邦个税的核心纳税群体——政客喊“Fair Share”割的就是你！' : 'You are in the core taxpaying tier funding >70% of federal income taxes—"Fair Share" targets YOU!')
    : (income <= 25000
      ? (lang === 'zh' ? '处于低收入退税区，实际享受负所得税退现与全套凭证补贴。' : 'Inside the refundable credit & voucher zone.')
      : (lang === 'zh' ? '刚跨过福利悬崖，一分钱补贴拿不到却开始全额交税。' : 'Just crossed the benefit cliff: $0 subsidies while paying full payroll & income taxes.'));

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-amber-500 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 font-mono text-xs font-extrabold leading-snug">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <span class="px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-amber-600 text-amber-300 dark:text-white font-mono text-base font-black">
          $${income.toLocaleString()} / ${escapeHtml(yr)}
        </span>
      </div>

      <div class="space-y-2.5">
        <input type="range" data-action="fs-income" data-sec="${secIdx}"
               min="${sec.slider.min}" max="${sec.slider.max}" step="${sec.slider.step}" value="${income}" class="w-full" />
        ${renderSliderTicks(sec.slider.ticks, lang)}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 space-y-2">
          <div class="font-mono text-xs font-extrabold text-slate-600 dark:text-slate-300">
            ${lang === 'zh' ? '1. 你的真实税务地位' : '1. YOUR REAL TAX STATUS'}
          </div>
          <div class="text-xl font-black text-red-600 dark:text-rose-400 font-mono">-$${r.fedStateCityTax.toLocaleString()} / ${escapeHtml(yr)}</div>
          <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${escapeHtml(taxNote)}</p>
        </div>

        <div class="p-4 sm:p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/80 space-y-2">
          <div class="font-mono text-xs font-extrabold text-rose-800 dark:text-rose-300">
            ${lang === 'zh' ? '2. 强加的托儿与隐形账单抽血' : '2. DAYCARE & HIDDEN BILL PASS-THROUGHS'}
          </div>
          <div class="text-xl font-black text-red-700 dark:text-rose-400 font-mono">-$${(r.daycareOutOfPocket + r.hiddenBills).toLocaleString()} / ${escapeHtml(yr)}</div>
          <p class="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            ${lang === 'zh'
              ? `包含自费全价托儿 ($${r.daycareOutOfPocket.toLocaleString()}) + 四张账单暗扣 ($${r.hiddenBills.toLocaleString()})——全是在替免责罪犯与福利池平账。`
              : `Includes out-of-pocket daycare ($${r.daycareOutOfPocket.toLocaleString()}) + 4-bill surcharges ($${r.hiddenBills.toLocaleString()}) subsidizing unpaid ERs, theft & discounts.`}
          </p>
        </div>

        <div class="p-4 sm:p-5 rounded-2xl bg-slate-950 dark:bg-slate-900 border border-slate-800 dark:border-slate-700 text-white space-y-2">
          <div class="font-mono text-xs font-extrabold text-amber-400">
            ${lang === 'zh' ? '3. 双职工完整家庭实际可用资源' : '3. INTACT FAMILY NET RESOURCES'}
          </div>
          <div class="text-xl font-black ${r.netMarried >= r.singleParentBenchmark ? 'text-emerald-400' : 'text-amber-300'} font-mono">
            $${r.netMarried.toLocaleString()} / ${escapeHtml(yr)}
          </div>
          <p class="text-sm text-slate-300 leading-relaxed">
            ${r.netMarried < r.singleParentBenchmark
              ? (lang === 'zh'
                ? `比吃满五重补贴的单亲家庭（~$${r.singleParentBenchmark.toLocaleString()}/年）还要少 $${r.gapToSingleParent.toLocaleString()}/年！这就是“Fair Share”制造的逆向淘汰。`
                : `That is $${r.gapToSingleParent.toLocaleString()}/yr LESS than a full-subsidy single-parent household (~$${r.singleParentBenchmark.toLocaleString()}/yr)!`)
              : (lang === 'zh'
                ? '只有赚到这个水平，税后扣完硬支出才刚刚追平吃透全套福利的单亲家庭。'
                : 'Only at this income does an intact working family finally match a full-subsidy household.')}
          </p>
        </div>
      </div>
    </section>
  `;
}

export function renderQuiz(sec, secIdx, ctx) {
  const { lang, sectionState } = ctx;
  const st = sectionState[secIdx] || { idx: 0, score: 0, answered: false, chosenCorrect: false };
  const isDone = st.idx >= sec.items.length;

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-slate-950 dark:border-t-slate-500 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 py-1 rounded-md bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-200 font-mono text-xs font-extrabold leading-snug">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <div class="flex items-center gap-2">
          <span class="px-3 py-1.5 rounded-xl bg-slate-950 dark:bg-amber-600 text-amber-300 dark:text-white font-mono text-xs font-extrabold">
            SCORE: ${st.score} / ${sec.items.length}
          </span>
          <button data-action="quiz-reset" data-sec="${secIdx}"
                  class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            ${escapeHtml(t(sec.restartLabel, lang))}
          </button>
        </div>
      </div>

      ${isDone ? `
        <div class="p-5 rounded-2xl bg-slate-950 text-white space-y-3 border border-slate-700">
          <div class="font-mono text-xs text-amber-400">AUDIT QUIZ COMPLETE</div>
          <h4 class="text-lg sm:text-xl font-black text-emerald-400">
            ${sec.completeTitle
              ? escapeHtml(t(sec.completeTitle, lang).replace('{score}', st.score).replace('{total}', sec.items.length))
              : (lang === 'zh'
                ? `你在本页事实核验中答对了 ${st.score} / ${sec.items.length} 题！`
                : `You answered ${st.score} / ${sec.items.length} fact-check questions correctly!`)}
          </h4>
          <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(t(sec.completeSummary, lang))}</p>
          <div class="flex flex-wrap gap-2.5 pt-1">
            <button data-action="open-share" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-extrabold transition">
              ${lang === 'zh' ? '📤 转发本页核心事实卡' : '📤 Share Report Fact Card'}
            </button>
            <button data-action="quiz-reset" data-sec="${secIdx}" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold border border-slate-600">
              ${lang === 'zh' ? '再测一次' : 'Play Again'}
            </button>
          </div>
        </div>
      ` : (() => {
        const item = sec.items[st.idx];
        const indexedOptions = item.options.map((o, oi) => ({ o, oi }));
        const swapOrder = ((secIdx * 17 + st.idx * 7 + (item.question?.en?.length || 0)) % 2) === 1;
        const orderedOptions = swapOrder ? [...indexedOptions].reverse() : indexedOptions;
        return `
          <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 space-y-4">
            <div class="font-mono text-xs font-extrabold text-red-700 dark:text-rose-400">QUESTION ${st.idx + 1} / ${sec.items.length}</div>
            <div class="text-base font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(item.question, lang))}</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              ${orderedOptions.map(({ o, oi }) => `
                <button data-action="quiz-answer" data-sec="${secIdx}" data-opt="${oi}" ${st.answered ? 'disabled' : ''}
                        class="text-left p-4 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-900 dark:hover:bg-slate-800 hover:text-white border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 transition text-sm font-bold leading-relaxed disabled:opacity-70">
                  ${escapeHtml(t(o.text, lang))}
                </button>
              `).join('')}
            </div>
            ${st.answered ? `
              <div class="p-4 rounded-xl border-2 text-sm font-medium leading-relaxed space-y-3 ${
                st.chosenCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                  : 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-800 text-red-950 dark:text-red-100'
              }">
                <div>${escapeHtml(t(item.explanation, lang))}</div>
                <button data-action="quiz-next" data-sec="${secIdx}" class="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-red-600 dark:hover:bg-red-500 text-white text-xs sm:text-sm font-extrabold">
                  ${lang === 'zh' ? '下一题 ➔' : 'Next Question ➔'}
                </button>
              </div>
            ` : ''}
          </div>
        `;
      })()}
    </section>
  `;
}
