import { t, escapeHtml } from '../core/i18n.js';

export function buildSharePlainText(report, lang) {
  const sc = report.shareCard;
  const lines = [`[${t(sc.title, lang)}]`];
  sc.bullets.forEach(b => {
    lines.push(`• ${t(b.label, lang)}: ${t(b.text, lang)}`);
  });
  lines.push(`— https://colorblindusa.github.io/saveusa/${report.id}/`);
  return lines.join('\n');
}

export function buildLlmRefreshPrompt(report) {
  return [
    `SKILL: update_saveusa_report_data`,
    `TARGET: data/reports/${report.id}.json (and data/shared/sources.json if adding new citations)`,
    `GOAL: Refresh verified official statistics while strictly preserving the { "en": "...", "zh": "..." } bilingual schema and canonical sourceIds.`,
    `SOURCES: ${report.meta?.llmSources || 'Official federal, state, and municipal primary data reports.'}`,
    `VALIDATION: Run \`node scripts/validate-data.mjs\` before committing so schema, sourceIds, and EN/ZH parity pass 100%.`
  ].join('\n');
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  return true;
}

export function renderModals(ctx) {
  const { lang, ui, report, modal } = ctx;
  if (!report || !modal) return '';

  if (modal === 'share') {
    const sc = report.shareCard;
    return `
      <div data-action="close-modal-backdrop" class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
          <div class="px-5 py-3.5 bg-slate-950 text-white flex items-center justify-between">
            <span class="font-mono text-xs font-bold text-amber-400">${escapeHtml(t(ui.shareModalHeader, lang))}</span>
            <button data-action="close-modal" class="text-slate-300 hover:text-white text-xl font-bold leading-none px-1">&times;</button>
          </div>
          <div class="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950 space-y-4 max-h-[82vh] overflow-y-auto">
            <div class="bg-white dark:bg-slate-900 border-2 border-slate-950 dark:border-slate-600 rounded-xl p-5 space-y-3 shadow-sm">
              <h4 class="text-base sm:text-lg font-black text-slate-950 dark:text-white border-b-2 border-dashed border-slate-300 dark:border-slate-700 pb-2">
                ${escapeHtml(t(sc.title, lang))}
              </h4>
              <div class="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed space-y-2.5">
                ${sc.bullets.map(b => `
                  <p><strong class="text-slate-950 dark:text-white">${escapeHtml(t(b.label, lang))}:</strong> ${escapeHtml(t(b.text, lang))}</p>
                `).join('')}
              </div>
            </div>
            <div class="flex items-center justify-between gap-3">
              <span id="modal-toast" class="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 opacity-0 transition-opacity">
                ${escapeHtml(t(ui.toastCopied, lang))}
              </span>
              <button data-action="copy-share" class="ml-auto px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-extrabold transition">
                ${escapeHtml(t(ui.btnCopyShare, lang))}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (modal === 'data') {
    const promptText = buildLlmRefreshPrompt(report);
    return `
      <div data-action="close-modal-backdrop" class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
          <div class="px-5 py-3.5 bg-slate-950 text-white flex items-center justify-between">
            <span class="font-mono text-xs font-bold text-cyan-400">${escapeHtml(t(ui.dataModalHeader, lang))}</span>
            <button data-action="close-modal" class="text-slate-300 hover:text-white text-xl font-bold leading-none px-1">&times;</button>
          </div>
          <div class="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950 space-y-4 max-h-[82vh] overflow-y-auto">
            <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              ${escapeHtml(t(ui.dataModalDesc, lang))}
            </p>
            <div class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-300 whitespace-pre-wrap leading-relaxed overflow-x-auto">${escapeHtml(promptText)}</div>
            <div class="flex flex-wrap items-center justify-between gap-2.5">
              <span id="modal-toast" class="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 opacity-0 transition-opacity">
                ${escapeHtml(t(ui.toastCopied, lang))}
              </span>
              <div class="flex flex-wrap gap-2 ml-auto">
                <button data-action="download-json" class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-950 dark:text-white text-xs font-extrabold transition">
                  ${escapeHtml(t(ui.btnDownloadJson, lang))}
                </button>
                <button data-action="copy-llm" class="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-extrabold transition">
                  ${escapeHtml(t(ui.btnCopyLlmPrompt, lang))}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return '';
}
