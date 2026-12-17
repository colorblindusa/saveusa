import { t, interpolate, escapeHtml } from '../core/i18n.js';
import { computeRoleSnapshot, computeHealthcarePlan, computeFairShareCliff } from '../calculators/models.js';

export function renderRoleVoterSim(sec, secIdx, ctx) {
  const { lang, ui, sectionState } = ctx;
  const rs = ui.roleSim;
  const yr = t(ui.yrSuffix, lang);
  const roles = sec.resolvedRoles;
  const st = sectionState[secIdx] || {};
  const activeRole = roles.find(r => r.id === st.roleId) || roles[0];
  const income = st.income ?? activeRole.defaultIncome;
  const choiceIdx = st.choiceIdx ?? null;

  const metrics = computeRoleSnapshot(income, activeRole.calcParams);
  const vars = { income: income.toLocaleString(), tax: metrics.tax.toLocaleString() };
  const cliffRaw = activeRole.cliffAlert.threshold != null && income <= activeRole.cliffAlert.threshold
    ? activeRole.cliffAlert.below
    : activeRole.cliffAlert.above;
  const cliffText = interpolate(t(cliffRaw, lang), vars);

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
            <div class="font-mono text-[10px] uppercase tracking-wider ${isGood ? 'text-emerald-300' : 'text-red-300'}">
              ${escapeHtml(t(rs.verdictSub, lang))}: $${income.toLocaleString()}/${escapeHtml(yr)}
            </div>
            <h4 class="text-base sm:text-lg font-black mt-0.5">
              ${escapeHtml(isGood ? t(rs.verdictGood, lang) : t(rs.verdictBad, lang))}
            </h4>
          </div>
          <button data-action="role-vote" data-sec="${secIdx}" data-choice="${otherIdx}"
                  class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold transition">
            ${escapeHtml(t(rs.compareOther, lang))}
          </button>
        </div>
        <div class="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-950">
          <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div class="font-mono text-xs font-extrabold text-amber-700 dark:text-amber-400">${escapeHtml(t(rs.hShort, lang))}</div>
            <p class="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed">${escapeHtml(interpolate(t(opt.short, lang), vars))}</p>
          </div>
          <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div class="font-mono text-xs font-extrabold ${isGood ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-rose-400'}">${escapeHtml(t(rs.hLong, lang))}</div>
            <p class="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed">${escapeHtml(interpolate(t(opt.long, lang), vars))}</p>
          </div>
          <div class="p-4 rounded-xl bg-slate-900 dark:bg-slate-900 border border-slate-800 text-white space-y-1.5">
            <div class="font-mono text-xs font-extrabold text-cyan-400">${escapeHtml(t(rs.hFuture, lang))}</div>
            <p class="text-xs sm:text-[13px] text-slate-200 leading-relaxed">${escapeHtml(interpolate(t(opt.future, lang), vars))}</p>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-amber-500 space-y-6">
      <div class="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-4">
        <span class="px-2.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 font-mono text-xs font-extrabold uppercase">
          ${escapeHtml(t(sec.badge, lang))}
        </span>
        <h3 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white">${escapeHtml(t(sec.title, lang))}</h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">${escapeHtml(t(sec.subtitle, lang))}</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        ${roles.map(r => {
          const active = r.id === activeRole.id;
          return `
            <button data-action="select-role" data-sec="${secIdx}" data-role="${escapeHtml(r.id)}"
                    class="p-3 rounded-xl text-left transition flex flex-col justify-between gap-1.5 ${
                      active
                        ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-2 border-slate-950 dark:border-white shadow-md'
                        : 'bg-slate-50 hover:bg-white dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700'
                    }">
              <div class="flex items-center justify-between">
                <span class="text-xl">${escapeHtml(r.icon)}</span>
                ${!r.hasVote ? `<span class="px-1.5 py-0.5 rounded bg-red-600 text-white font-mono text-[9px] font-extrabold">${escapeHtml(t(rs.noVote, lang))}</span>` : ''}
              </div>
              <div class="text-xs font-extrabold leading-snug">${escapeHtml(t(r.name, lang))}</div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="font-bold text-sm text-slate-900 dark:text-slate-100">${escapeHtml(activeRole.icon)} ${escapeHtml(t(activeRole.name, lang))}</div>
          <span class="px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-amber-400 text-amber-400 dark:text-slate-950 font-mono text-sm sm:text-base font-black">
            $${income.toLocaleString()} / ${escapeHtml(yr)}
          </span>
        </div>

        <div class="space-y-2">
          <input type="range" data-action="role-income" data-sec="${secIdx}"
                 min="${sec.slider.min}" max="${sec.slider.max}" step="${sec.slider.step}" value="${income}" class="w-full" />
          <div class="flex justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
            ${sec.slider.ticks.map(tk => `<span>${escapeHtml(t(tk, lang))}</span>`).join('')}
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono text-xs">
          <div class="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div class="text-[10px] text-slate-500 dark:text-slate-400">${escapeHtml(t(rs.grossLabel, lang))}</div>
            <div class="text-sm font-black text-slate-950 dark:text-white mt-0.5">$${metrics.income.toLocaleString()}</div>
          </div>
          <div class="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div class="text-[10px] text-slate-500 dark:text-slate-400">${escapeHtml(t(rs.taxLabel, lang))}</div>
            <div class="text-sm font-black text-red-600 dark:text-rose-400 mt-0.5">-$${metrics.tax.toLocaleString()}</div>
          </div>
          <div class="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div class="text-[10px] text-slate-500 dark:text-slate-400">${escapeHtml(t(rs.subLabel, lang))}</div>
            <div class="text-sm font-black text-emerald-700 dark:text-emerald-400 mt-0.5">${metrics.sub > 0 ? `+$${metrics.sub.toLocaleString()}` : '$0'}</div>
          </div>
          <div class="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div class="text-[10px] text-slate-500 dark:text-slate-400">${escapeHtml(t(rs.hiddenLabel, lang))}</div>
            <div class="text-sm font-black text-rose-700 dark:text-rose-400 mt-0.5">${metrics.hidden > 0 ? `-$${metrics.hidden.toLocaleString()}` : '$0'}</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-950 dark:bg-slate-800 text-white col-span-2 sm:col-span-1">
            <div class="text-[10px] text-amber-400">${escapeHtml(t(rs.netLabel, lang))}</div>
            <div class="text-sm font-black text-white mt-0.5">$${metrics.net.toLocaleString()}/${escapeHtml(yr)}</div>
          </div>
        </div>

        <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-slate-800 dark:text-amber-100 font-medium leading-relaxed">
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
            return `
              <button data-action="role-vote" data-sec="${secIdx}" data-choice="${idx}"
                      class="text-left p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 group ${
                        isChosen
                          ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-slate-950 dark:border-white shadow-lg'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-900 dark:hover:bg-slate-800 hover:text-white border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                      }">
                <div class="space-y-1.5">
                  <span class="inline-block px-2 py-0.5 rounded font-mono text-[10px] font-extrabold ${
                    idx === 0 ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }">
                    ${escapeHtml(idx === 0 ? t(rs.optABadge, lang) : t(rs.optBBadge, lang))}
                  </span>
                  <div class="text-sm sm:text-base font-black leading-snug">${escapeHtml(t(opt.title, lang))}</div>
                  <p class="text-xs leading-relaxed ${isChosen ? 'text-slate-300 dark:text-slate-600' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-300'}">
                    ${escapeHtml(t(opt.desc, lang))}
                  </p>
                </div>
                <div class="font-mono text-xs font-extrabold ${idx === 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}">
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
  const { lang, activeView, ui, sectionState } = ctx;
  const yr = t(ui.yrSuffix, lang);
  const st = sectionState[secIdx] || {};
  const planId = st.planId || sec.plans[0].id;
  const income = st.income ?? sec.slider.default;
  const plan = sec.plans.find(p => p.id === planId) || sec.plans[0];
  const res = computeHealthcarePlan(income, plan, activeView || 'nyc');

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-slate-950 dark:border-t-slate-400 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <span class="px-2.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 font-mono text-xs font-extrabold">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white mt-1.5">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <span class="px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-rose-500 text-rose-400 dark:text-slate-950 font-mono text-base font-black">
          $${income.toLocaleString()} / ${escapeHtml(yr)}
        </span>
      </div>

      <div class="flex flex-wrap gap-2">
        ${sec.plans.map(p => {
          const active = p.id === plan.id;
          return `
            <button data-action="hc-plan" data-sec="${secIdx}" data-plan="${escapeHtml(p.id)}"
                    class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                      active
                        ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 shadow'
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
        <div class="lg:col-span-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm">
          <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
            <span class="text-slate-600 dark:text-slate-400">${lang === 'en' ? 'Annual Plan Total Pool:' : '年度保单总资金池：'}</span>
            <span class="font-mono font-black text-slate-950 dark:text-white">$${res.totalPkg.toLocaleString()}/${escapeHtml(yr)}</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
            <span class="text-slate-600 dark:text-slate-400">${lang === 'en' ? 'Your Direct Premium Outflow:' : '你直接承担保费部分：'}</span>
            <span class="font-mono font-bold text-rose-600 dark:text-rose-400">$${res.employeeDirect.toLocaleString()}/${escapeHtml(yr)}</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
            <span class="text-slate-600 dark:text-slate-400">${lang === 'en' ? 'Out-of-Pocket on $60k Stay:' : '$6万住院自付免赔额：'}</span>
            <span class="font-mono font-bold text-amber-700 dark:text-amber-400">$${res.stayOop.toLocaleString()}</span>
          </div>
          <p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
            ${escapeHtml(t(res.noteObj, lang))}
          </p>
        </div>

        <div class="lg:col-span-7 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-3">
          <div class="font-mono text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400">
            ${lang === 'en' ? `WHERE YOUR $${res.totalPkg.toLocaleString()}/YR POOL ACTUALLY GOES:` : `你的 $${res.totalPkg.toLocaleString()}/年 医保资金池真实去向：`}
          </div>
          <div class="space-y-2.5">
            ${sec.breakdownBars.map(b => {
              const dollars = Math.round(res.totalPkg * (b.pct / 100));
              return `
                <div class="space-y-1">
                  <div class="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>${escapeHtml(t(b.label, lang))}</span>
                    <span class="font-mono">$${dollars.toLocaleString()}/${escapeHtml(yr)}</span>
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
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <span class="px-2.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 font-mono text-xs font-extrabold">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-xl sm:text-2xl font-black text-slate-950 dark:text-white mt-1.5">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <button data-action="mrv-reset" data-sec="${secIdx}"
                class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100">
          ${lang === 'en' ? 'Restart Simulation' : '重新模拟'}
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        ${sec.roles.map(r => {
          const active = r.id === role.id;
          return `
            <button data-action="mrv-role" data-sec="${secIdx}" data-role="${escapeHtml(r.id)}"
                    class="p-3 rounded-xl text-left transition space-y-1 ${
                      active
                        ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-2 border-slate-950 dark:border-white shadow'
                        : 'bg-slate-50 hover:bg-white dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700'
                    }">
              <div class="text-lg">${escapeHtml(r.icon)}</div>
              <div class="text-xs font-extrabold">${escapeHtml(t(r.name, lang))}</div>
              <div class="text-[11px] opacity-80 leading-snug">${escapeHtml(t(r.note, lang))}</div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="grid grid-cols-3 gap-3 font-mono text-center">
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div class="text-[10px] text-slate-500 dark:text-slate-400">${lang === 'en' ? 'ANNUAL PLAN' : '年度保单'}</div>
          <div class="text-lg font-black text-slate-950 dark:text-white">$${pkg.toLocaleString()}</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div class="text-[10px] text-slate-500 dark:text-slate-400">${lang === 'en' ? 'OUT-OF-POCKET' : '自付免赔'}</div>
          <div class="text-lg font-black text-rose-600 dark:text-rose-400">$${oop.toLocaleString()}</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div class="text-[10px] text-slate-500 dark:text-slate-400">${lang === 'en' ? 'FRONTLINE CARE' : '一线临床占比'}</div>
          <div class="text-lg font-black text-emerald-600 dark:text-emerald-400">${carePct}%</div>
        </div>
      </div>

      ${lastFeedback ? `
        <div class="p-4 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 text-xs sm:text-sm text-slate-100 leading-relaxed">
          ${escapeHtml(t(lastFeedback, lang))}
        </div>
      ` : ''}

      ${isDone ? `
        <div class="p-5 rounded-2xl bg-slate-950 text-white space-y-3 border border-slate-800">
          <div class="font-mono text-xs text-amber-400">${lang === 'en' ? 'SIMULATION COMPLETE' : '4 轮医保博弈完成'}</div>
          <h4 class="text-lg font-black text-emerald-400">
            ${lang === 'en'
              ? `Final Outcome for ${t(role.name, lang)}: $${pkg.toLocaleString()}/yr plan · $${oop.toLocaleString()} out-of-pocket · ${carePct}% reaching frontline care`
              : `${t(role.name, lang)} 最终结果：年保费 $${pkg.toLocaleString()} · 自付 $${oop.toLocaleString()} · 一线临床占比 ${carePct}%`}
          </h4>
          <button data-action="mrv-reset" data-sec="${secIdx}" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold">
            ${lang === 'en' ? 'Play Again' : '再试一次'}
          </button>
        </div>
      ` : `
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4">
          <div class="font-mono text-xs font-extrabold text-rose-700 dark:text-rose-400">${escapeHtml(t(rd.tag, lang))}</div>
          <div class="text-sm sm:text-base font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(rd.question, lang))}</div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${rd.choices.map((c, ci) => `
              <button data-action="mrv-vote" data-sec="${secIdx}" data-choice="${ci}"
                      class="text-left p-4 rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-900 dark:hover:bg-slate-800 hover:text-white border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 transition space-y-1.5 group">
                <div class="text-xs sm:text-sm font-black leading-snug">${escapeHtml(t(c.title, lang))}</div>
                <p class="text-xs text-slate-600 dark:text-slate-400 group-hover:text-slate-300 leading-relaxed">${escapeHtml(t(c.desc, lang))}</p>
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
    <section class="su-card rounded-2xl p-5 sm:p-6 border-t-4 border-t-amber-500 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <span class="px-2.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-300 font-mono text-xs font-extrabold">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white mt-1.5">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <span class="px-3.5 py-1.5 rounded-xl bg-slate-950 dark:bg-amber-400 text-amber-400 dark:text-slate-950 font-mono text-base font-black">
          $${income.toLocaleString()} / ${escapeHtml(yr)}
        </span>
      </div>

      <div class="space-y-2">
        <input type="range" data-action="fs-income" data-sec="${secIdx}"
               min="${sec.slider.min}" max="${sec.slider.max}" step="${sec.slider.step}" value="${income}" class="w-full" />
        <div class="flex justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
          ${sec.slider.ticks.map(tk => `<span>${escapeHtml(t(tk, lang))}</span>`).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
          <div class="font-mono text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
            ${lang === 'zh' ? '1. 你的真实税务地位' : '1. YOUR REAL TAX STATUS'}
          </div>
          <div class="text-xl font-black text-red-600 dark:text-rose-400 font-mono">-$${r.fedStateCityTax.toLocaleString()} / ${escapeHtml(yr)}</div>
          <p class="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">${escapeHtml(taxNote)}</p>
        </div>

        <div class="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900 space-y-1.5">
          <div class="font-mono text-[11px] font-extrabold text-rose-800 dark:text-rose-300">
            ${lang === 'zh' ? '2. 强加的托儿与隐形账单抽血' : '2. DAYCARE & HIDDEN BILL PASS-THROUGHS'}
          </div>
          <div class="text-xl font-black text-red-700 dark:text-rose-400 font-mono">-$${(r.daycareOutOfPocket + r.hiddenBills).toLocaleString()} / ${escapeHtml(yr)}</div>
          <p class="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
            ${lang === 'zh'
              ? `包含自费全价托儿 ($${r.daycareOutOfPocket.toLocaleString()}) + 四张账单暗扣 ($${r.hiddenBills.toLocaleString()})——全是在替免责罪犯与福利池平账。`
              : `Includes out-of-pocket daycare ($${r.daycareOutOfPocket.toLocaleString()}) + 4-bill surcharges ($${r.hiddenBills.toLocaleString()}) subsidizing unpaid ERs, theft & discounts.`}
          </p>
        </div>

        <div class="p-4 rounded-2xl bg-slate-950 dark:bg-slate-900 border border-slate-800 text-white space-y-1.5">
          <div class="font-mono text-[11px] font-extrabold text-amber-400">
            ${lang === 'zh' ? '3. 双职工完整家庭实际可用资源' : '3. INTACT FAMILY NET RESOURCES'}
          </div>
          <div class="text-xl font-black ${r.netMarried >= r.singleParentBenchmark ? 'text-emerald-400' : 'text-amber-300'} font-mono">
            $${r.netMarried.toLocaleString()} / ${escapeHtml(yr)}
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">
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
    <section class="su-card rounded-2xl p-5 sm:p-6 border-t-4 border-t-slate-950 dark:border-t-slate-400 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <span class="px-2.5 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 font-mono text-xs font-extrabold">
            ${escapeHtml(t(sec.badge, lang))}
          </span>
          <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white mt-1.5">${escapeHtml(t(sec.title, lang))}</h3>
        </div>
        <div class="flex items-center gap-2">
          <span class="px-3 py-1.5 rounded-xl bg-slate-950 dark:bg-amber-400 text-amber-400 dark:text-slate-950 font-mono text-xs font-extrabold">
            SCORE: ${st.score} / ${sec.items.length}
          </span>
          <button data-action="quiz-reset" data-sec="${secIdx}"
                  class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200">
            ${escapeHtml(t(sec.restartLabel, lang))}
          </button>
        </div>
      </div>

      ${isDone ? `
        <div class="p-5 rounded-2xl bg-slate-950 text-white space-y-3 border border-slate-800">
          <div class="font-mono text-xs text-amber-400">CONSTITUTIONAL AUDIT COMPLETE</div>
          <h4 class="text-lg sm:text-xl font-black text-emerald-400">
            ${lang === 'zh'
              ? `你识破了 ${st.score} / ${sec.items.length} 个“Fair Share”与集体责任话术陷阱！`
              : `You exposed ${st.score} / ${sec.items.length} "Fair Share" & Collective Responsibility traps!`}
          </h4>
          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${escapeHtml(t(sec.completeSummary, lang))}</p>
          <div class="flex flex-wrap gap-2.5 pt-1">
            <button data-action="open-share" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold transition">
              ${lang === 'zh' ? '📤 转发反“Fair Share”宪政卡' : '📤 Share Constitutional Fact Card'}
            </button>
            <button data-action="quiz-reset" data-sec="${secIdx}" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-600">
              ${lang === 'zh' ? '再测一次' : 'Play Again'}
            </button>
          </div>
        </div>
      ` : (() => {
        const item = sec.items[st.idx];
        return `
          <div class="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
            <div class="font-mono text-xs font-extrabold text-red-700 dark:text-rose-400">QUESTION ${st.idx + 1} / ${sec.items.length}</div>
            <div class="text-sm sm:text-base font-black text-slate-950 dark:text-white leading-snug">${escapeHtml(t(item.question, lang))}</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${item.options.map((o, oi) => `
                <button data-action="quiz-answer" data-sec="${secIdx}" data-opt="${oi}" ${st.answered ? 'disabled' : ''}
                        class="text-left p-4 rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-900 dark:hover:bg-slate-800 hover:text-white border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 transition text-xs sm:text-sm font-bold leading-relaxed disabled:opacity-70">
                  ${escapeHtml(t(o.text, lang))}
                </button>
              `).join('')}
            </div>
            ${st.answered ? `
              <div class="p-4 rounded-xl border-2 text-xs sm:text-sm font-medium leading-relaxed space-y-3 ${
                st.chosenCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
                  : 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-800 text-red-950 dark:text-red-100'
              }">
                <div>${escapeHtml(t(item.explanation, lang))}</div>
                <button data-action="quiz-next" data-sec="${secIdx}" class="px-4 py-2 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-extrabold">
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
