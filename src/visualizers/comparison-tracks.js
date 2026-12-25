import { t, escapeHtml } from '../core/i18n.js';
import { resolveSources } from '../core/loader.js';

export function renderComparisonTracks(sec, ctx) {
  const { lang } = ctx;
  const xs = [20, 308, 596, 884];
  const ws = [245, 245, 245, 216];

  const topTrack = sec.tracks.topCards.map((c, i) => `
    <rect x="${xs[i]}" y="38" width="${ws[i]}" height="92" rx="11" fill="#06281e" stroke="${i === 3 ? '#34d399' : '#10b981'}" stroke-width="${i === 3 ? '2.2' : '2'}" />
    <text x="${xs[i] + 14}" y="61" fill="${i === 3 ? '#fde047' : '#6ee7b7'}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">${escapeHtml(c.tag)}</text>
    <text x="${xs[i] + 14}" y="81" fill="#ffffff" font-size="10.5" font-weight="800">${escapeHtml(t(c.b1, lang))}</text>
    <text x="${xs[i] + 14}" y="99" fill="#d1fae5" font-size="9.5">${escapeHtml(t(c.b2, lang))}</text>
    <text x="${xs[i] + 14}" y="116" fill="#d1fae5" font-size="9.5">${escapeHtml(t(c.b3, lang))}</text>
    ${i < 3 ? `<line x1="${xs[i] + ws[i]}" y1="84" x2="${xs[i + 1] - 3}" y2="84" stroke="#f59e0b" stroke-width="2.2" class="flow-line" marker-end="url(#ct-arr-gold)" />` : ''}
  `).join('');

  const bottomTrack = sec.tracks.bottomCards.map((c, i) => `
    <rect x="${xs[i]}" y="190" width="${ws[i]}" height="105" rx="11" fill="${i === 3 ? '#450a0a' : '#2b0d14'}" stroke="${i === 3 ? '#fb7185' : '#ef4444'}" stroke-width="${i === 3 ? '2.4' : '2'}" />
    <text x="${xs[i] + 14}" y="212" fill="${i === 3 ? '#fde047' : '#fda4af'}" font-family="JetBrains Mono, monospace" font-size="${i === 1 ? '9.5' : '10'}" font-weight="800">${escapeHtml(c.tag)}</text>
    <text x="${xs[i] + 14}" y="232" fill="#ffffff" font-size="10.5" font-weight="800">${escapeHtml(t(c.b1, lang))}</text>
    <text x="${xs[i] + 14}" y="250" fill="#ffe4e6" font-size="9.5">${escapeHtml(t(c.b2, lang))}</text>
    <text x="${xs[i] + 14}" y="267" fill="#ffe4e6" font-size="9.5">${escapeHtml(t(c.b3, lang))}</text>
    <text x="${xs[i] + 14}" y="284" fill="${i === 3 ? '#fb7185' : '#fbbf24'}" font-family="JetBrains Mono, monospace" font-size="9" font-weight="800">${escapeHtml(t(c.b4, lang))}</text>
    ${i < 3 ? `<line x1="${xs[i] + ws[i]}" y1="242" x2="${xs[i + 1] - 3}" y2="242" stroke="#ef4444" stroke-width="2.2" class="flow-line" marker-end="url(#ct-arr-red)" />` : ''}
  `).join('');

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 border-t-4 border-t-red-600 dark:border-t-red-500 space-y-5">
      <div class="space-y-3 max-w-4xl">
        <div class="inline-block px-3 py-1 rounded-lg bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 font-mono text-xs font-extrabold leading-snug">
          ⚖️ ${escapeHtml(t(sec.pill, lang))}
        </div>
        <h2 class="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white leading-tight">
          ${escapeHtml(t(sec.headline, lang))}
        </h2>
        <p class="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
          ${escapeHtml(t(sec.sub, lang))}
        </p>
      </div>

      <div class="w-full overflow-x-auto rounded-2xl bg-slate-900 dark:bg-slate-950 p-4 border border-slate-700/80">
        <svg viewBox="0 0 1120 315" class="w-full min-w-[900px] h-auto select-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="ct-arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id="ct-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
          </defs>

          <text x="20" y="26" fill="#34d399" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800">
            ${escapeHtml(t(sec.tracks.topTitle, lang))}
          </text>
          ${topTrack}
          <line x1="20" y1="154" x2="1100" y2="154" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 6" />
          <text x="20" y="178" fill="#fb7185" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800">
            ${escapeHtml(t(sec.tracks.bottomTitle, lang))}
          </text>
          ${bottomTrack}
        </svg>
      </div>
    </section>
  `;
}

export function renderSloganAuditor(sec, secIdx, ctx) {
  const { lang, sources, sectionState } = ctx;
  const activeId = sectionState[secIdx]?.sloganId || sec.items[0].id;
  const s = sec.items.find(x => x.id === activeId) || sec.items[0];
  const nums = t(s.nums, lang) || [];
  const resolved = resolveSources(s.sourceIds, sources);

  return `
    <section class="su-card rounded-2xl p-5 sm:p-7 space-y-5">
      <div class="border-b border-slate-200 dark:border-slate-700/80 pb-4 space-y-1.5">
        <span class="inline-block px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-amber-400 font-mono text-xs font-extrabold leading-snug">
          ${escapeHtml(t(sec.badge, lang))}
        </span>
        <h3 class="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">
          ${escapeHtml(t(sec.title, lang))}
        </h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        ${sec.items.map(item => {
          const active = item.id === s.id;
          return `
            <button data-action="select-slogan" data-sec="${secIdx}" data-slogan="${escapeHtml(item.id)}"
                    class="p-3.5 rounded-xl text-left transition flex flex-col justify-between gap-2 ${
                      active
                        ? 'bg-slate-950 dark:bg-slate-800 text-white border-2 border-slate-950 dark:border-red-500 shadow-md ring-1 ring-red-500/30'
                        : 'bg-slate-50 hover:bg-white dark:bg-slate-950/70 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700'
                    }">
              <span class="text-lg">${escapeHtml(item.icon)}</span>
              <span class="text-xs sm:text-[13px] font-extrabold leading-snug">${escapeHtml(t(item.tab, lang))}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="rounded-2xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-700/80 p-5 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3.5">
          <span class="inline-block px-3 py-1 rounded-lg bg-red-600 text-white font-mono text-xs font-extrabold leading-snug">
            ${escapeHtml(t(s.clause, lang))}
          </span>
          <span class="text-xl">${escapeHtml(s.icon)}</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="p-4 sm:p-5 rounded-xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 space-y-2">
            <div class="font-mono text-xs font-extrabold text-rose-800 dark:text-rose-300">
              ${lang === 'zh' ? '🎭 政客洗脑口号（表面包装）：' : '🎭 THE SLOGAN (SURFACE PACKAGING):'}
            </div>
            <p class="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
              ${escapeHtml(t(s.lie, lang))}
            </p>
          </div>

          <div class="p-4 sm:p-5 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 text-white space-y-2">
            <div class="font-mono text-xs font-extrabold text-amber-400">
              ${lang === 'zh' ? '⚖️ 宪政法理与现实铁证（彻底拆穿）：' : '⚖️ CONSTITUTIONAL & EMPIRICAL REALITY:'}
            </div>
            <p class="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
              ${escapeHtml(t(s.truth, lang))}
            </p>
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="font-mono text-xs font-extrabold uppercase text-slate-600 dark:text-slate-300">
            ${lang === 'zh' ? '硬核审计数字与官方出处：' : 'HARD AUDIT DATA & PRIMARY SOURCES:'}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${nums.map(n => `
              <div data-tts-block class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                <span aria-hidden="true" class="text-red-600 dark:text-rose-400 font-black mt-0.5 shrink-0">▸</span>
                <span>${escapeHtml(n)}</span>
              </div>
            `).join('')}
          </div>
          <div class="flex flex-wrap gap-2 pt-1.5">
            ${resolved.map(src => `
              <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer"
                 class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/80 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 font-mono text-xs font-bold transition">
                <span>🔗</span><span>${escapeHtml(src.label)}</span>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}
