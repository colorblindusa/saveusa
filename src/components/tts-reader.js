// Shared browser-native Web Speech API text-to-speech reader across ALL Save USA pages
// (hub, JSON-driven reports, standalone HTML audits, and all future pages via site-search.js).
// Supports bilingual EN/ZH voice matching, chunked queueing, selection reading, rate control,
// live paragraph highlighting, and Light/Dark theme parity.

const LANG_KEY = 'saveusa_lang';
const PREFS_KEY = 'saveusa_tts_prefs';
const RATE_OPTIONS = [0.8, 1, 1.25, 1.5, 1.75, 2];

const COPY = {
  fabIdle: { en: 'Listen', zh: '朗读' },
  fabPlaying: { en: 'Reading', zh: '朗读中' },
  fabPaused: { en: 'Paused', zh: '已暂停' },
  fabAria: { en: 'Open voice reader', zh: '打开语音朗读器' },
  panelAria: { en: 'Page voice reader', zh: '页面语音朗读器' },
  title: { en: 'Voice Reader', zh: '语音朗读器' },
  subtitlePage: { en: 'Browser speech · Read full page', zh: '浏览器内置语音 · 朗读全文' },
  subtitleSel: { en: 'Reading selected text', zh: '正在朗读选中文字' },
  play: { en: 'Play', zh: '播放' },
  pause: { en: 'Pause', zh: '暂停' },
  resume: { en: 'Resume', zh: '继续' },
  stop: { en: 'Stop', zh: '停止' },
  prev: { en: 'Previous chunk', zh: '上一句' },
  next: { en: 'Next chunk', zh: '下一句' },
  close: { en: 'Minimize player', zh: '收起面板' },
  readSelection: { en: 'Read selection', zh: '朗读选中文字' },
  readPage: { en: 'Read page', zh: '朗读全文' },
  speed: { en: 'Speed', zh: '语速' },
  voice: { en: 'Voice', zh: '语音' },
  voiceAuto: { en: 'Auto (best match)', zh: '自动选择（推荐）' },
  voiceLoading: { en: 'System default', zh: '系统默认语音' },
  ready: { en: 'Ready to read this page aloud.', zh: '点击播放，即可收听本页正文。' },
  empty: { en: 'No readable text found on this page.', zh: '未检测到可朗读的正文内容。' },
  finished: { en: 'Finished reading.', zh: '已朗读完毕。' },
  error: { en: 'Speech playback was interrupted. Try another voice or press Play.', zh: '语音播放中断，请切换语音或重新点击播放。' },
  langChanged: { en: 'Language switched — ready to read.', zh: '语言已切换，可重新开始朗读。' },
  localTip: {
    en: 'Uses your browser/OS voices locally (no audio upload).',
    zh: '使用浏览器/系统本地语音，无需上传或付费。'
  }
};

const EXCLUDE_SELECTOR = [
  'header',
  'footer',
  'nav',
  'script',
  'style',
  'noscript',
  'svg',
  'canvas',
  'iframe',
  'select',
  'input',
  'textarea',
  'button',
  '[aria-hidden="true"]',
  '.sr-only',
  '#search-root',
  '#comments-root',
  '#su-ai-fab',
  '#su-tts-fab',
  '#su-tts-panel',
  '#modal-root',
  '.su-tts-ignore'
].join(',');

const BLOCK_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, dt, dd, summary, [data-tts-block]';
const STRIP_INLINE_SELECTOR = 'svg, button, select, input, textarea, script, style, noscript, [aria-hidden="true"], .sr-only';

function t(key, lang) {
  const entry = COPY[key];
  if (!entry) return '';
  return entry[lang] ?? entry.en ?? entry.zh ?? '';
}

function detectLang() {
  const htmlLang = (document.documentElement.lang || '').toLowerCase();
  if (htmlLang.startsWith('zh')) return 'zh';
  if (htmlLang.startsWith('en')) return 'en';
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'zh' || q === 'en') return q;
    return localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { rate: 1, voices: {} };
    const parsed = JSON.parse(raw);
    const rate = RATE_OPTIONS.includes(Number(parsed?.rate)) ? Number(parsed.rate) : 1;
    const voices = parsed?.voices && typeof parsed.voices === 'object' ? parsed.voices : {};
    return { rate, voices };
  } catch {
    return { rate: 1, voices: {} };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

function isVisible(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.hidden) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
  if (el.getClientRects().length === 0) return false;
  return true;
}

function cleanTextForSpeech(raw) {
  return String(raw || '')
    .replace(/\uFE0F/g, '')
    .replace(/[\u{1F000}-\u{1FAFF}]/gu, ' ')
    .replace(/[→←↑↓↗↘↙↖▸▾▪•·│┃├└─]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSpeakable(text) {
  if (!text || text.length < 2) return false;
  return /[\p{L}\p{N}]/u.test(text);
}

function splitIntoChunks(text, lang) {
  const maxLen = lang === 'zh' ? 110 : 190;
  if (text.length <= maxLen) return [text];

  const sentenceRe = lang === 'zh'
    ? /[^。！？；\n]+[。！？；\n]?/g
    : /[^.!?;:\n]+[.!?;:\n]?/g;
  const rawParts = text.match(sentenceRe) || [text];
  const chunks = [];
  let buf = '';

  const pushOversized = (piece) => {
    const clauseRe = lang === 'zh'
      ? /[^，、：,\n]+[，、：,\n]?/g
      : /[^,;]+[,;]?/g;
    const subParts = piece.match(clauseRe) || [piece];
    let subBuf = '';
    for (const sp of subParts) {
      const part = sp.trim();
      if (!part) continue;
      if ((subBuf + ' ' + part).trim().length <= maxLen) {
        subBuf = subBuf ? (lang === 'zh' ? subBuf + part : `${subBuf} ${part}`) : part;
      } else {
        if (subBuf) chunks.push(subBuf.trim());
        if (part.length <= maxLen) {
          subBuf = part;
        } else {
          // Last-resort hard wrap at word boundary (EN) or char boundary (ZH)
          let rest = part;
          while (rest.length > maxLen) {
            let cut = maxLen;
            if (lang !== 'zh') {
              const spaceIdx = rest.lastIndexOf(' ', maxLen);
              if (spaceIdx > maxLen * 0.5) cut = spaceIdx;
            }
            chunks.push(rest.slice(0, cut).trim());
            rest = rest.slice(cut).trim();
          }
          subBuf = rest;
        }
      }
    }
    if (subBuf.trim()) chunks.push(subBuf.trim());
  };

  for (const partRaw of rawParts) {
    const part = partRaw.trim();
    if (!part) continue;
    if (part.length > maxLen) {
      if (buf.trim()) {
        chunks.push(buf.trim());
        buf = '';
      }
      pushOversized(part);
      continue;
    }
    const next = buf ? (lang === 'zh' ? buf + part : `${buf} ${part}`) : part;
    if (next.length > maxLen && buf.trim()) {
      chunks.push(buf.trim());
      buf = part;
    } else {
      buf = next;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks.filter(isSpeakable);
}

function getElementReadableText(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll(STRIP_INLINE_SELECTOR).forEach((node) => node.remove());
  return cleanTextForSpeech(clone.textContent || '');
}

function buildPageQueue(lang) {
  const root = document.querySelector('main') || document.querySelector('#app') || document.body;
  if (!root) return [];

  const blocks = Array.from(root.querySelectorAll(BLOCK_SELECTOR));
  const queue = [];

  for (const el of blocks) {
    if (el.closest(EXCLUDE_SELECTOR)) continue;
    if (!isVisible(el)) continue;
    // Skip container blocks that hold nested block elements to avoid reading text twice.
    if (el.querySelector(BLOCK_SELECTOR)) continue;

    const text = getElementReadableText(el);
    if (!isSpeakable(text)) continue;

    const chunks = splitIntoChunks(text, lang);
    for (const chunk of chunks) {
      queue.push({ text: chunk, el });
    }
  }

  return queue;
}

function buildSelectionQueue(rawText, lang) {
  const cleaned = cleanTextForSpeech(rawText);
  if (!isSpeakable(cleaned)) return [];
  return splitIntoChunks(cleaned, lang).map((text) => ({ text, el: null }));
}

function getVoiceScore(voice, lang) {
  const vLang = (voice.lang || '').toLowerCase();
  const vName = (voice.name || '').toLowerCase();
  let score = 0;

  if (lang === 'zh') {
    if (vLang === 'zh-cn' || vLang === 'zh_cn') score += 60;
    else if (vLang.startsWith('zh-hans') || vLang === 'cmn-hans-cn') score += 55;
    else if (vLang.startsWith('zh-tw') || vLang.startsWith('zh-hk')) score += 35;
    else if (vLang.startsWith('zh')) score += 25;
    else return -1;

    if (/xiaoxiao|yunxi|yunjian|xiaoyi|natural|neural|online/i.test(vName)) score += 30;
    else if (/tingting|sinji|meijia|siri|google/i.test(vName)) score += 18;
  } else {
    if (vLang === 'en-us' || vLang === 'en_us') score += 60;
    else if (vLang.startsWith('en-gb') || vLang.startsWith('en-ca') || vLang.startsWith('en-au')) score += 45;
    else if (vLang.startsWith('en')) score += 30;
    else return -1;

    if (/natural|neural|online|aria|jenny|guy|ava|andrew/i.test(vName)) score += 30;
    else if (/samantha|alex|daniel|karen|siri|google/i.test(vName)) score += 18;
  }

  if (voice.default) score += 4;
  return score;
}

function getVoicesForLang(synth, lang) {
  const all = synth.getVoices() || [];
  return all
    .map((voice) => ({ voice, score: getVoiceScore(voice, lang) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name))
    .map((item) => item.voice);
}

function mountGlobalTTSReader() {
  if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') return;
  if (document.getElementById('su-tts-fab')) return;

  const synth = window.speechSynthesis;
  const prefs = loadPrefs();

  let lang = detectLang();
  let isOpen = false;
  let status = 'idle'; // 'idle' | 'playing' | 'paused' | 'finished' | 'empty' | 'error'
  let mode = 'page'; // 'page' | 'selection'
  let queue = [];
  let currentIndex = 0;
  let sessionId = 0;
  let highlightedEl = null;
  let statusNote = '';
  let lastSelection = '';

  const fabWrap = document.createElement('div');
  fabWrap.id = 'su-tts-fab';
  fabWrap.className = 'su-tts-ignore fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-40 transition-opacity duration-200';
  fabWrap.innerHTML = `
    <button type="button" data-tts-toggle
            class="group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white/95 dark:bg-slate-900/95 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-lg backdrop-blur-md text-xs sm:text-sm font-extrabold transition cursor-pointer">
      <span data-tts-fab-icon aria-hidden="true" class="text-base leading-none">🎧</span>
      <span data-tts-fab-label class="tracking-tight whitespace-nowrap"></span>
      <span data-tts-fab-dot class="hidden w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
    </button>
  `;

  const panel = document.createElement('section');
  panel.id = 'su-tts-panel';
  panel.setAttribute('role', 'region');
  panel.className = 'su-tts-ignore hidden fixed bottom-16 left-4 sm:bottom-[4.5rem] sm:left-5 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100';
  panel.innerHTML = `
    <div class="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span aria-hidden="true" class="text-sm">🎧</span>
          <h2 data-tts-title class="text-sm font-black tracking-tight truncate"></h2>
        </div>
        <p data-tts-subtitle class="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate"></p>
      </div>
      <button type="button" data-tts-close
              class="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        ✕
      </button>
    </div>

    <div class="p-4 space-y-3">
      <div class="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-2.5 space-y-2">
        <div class="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span data-tts-progress>0 / 0</span>
          <span data-tts-mode-badge class="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"></span>
        </div>
        <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div data-tts-bar class="h-full bg-blue-600 dark:bg-amber-400 transition-all duration-200" style="width: 0%"></div>
        </div>
        <p data-tts-preview class="text-xs leading-relaxed text-slate-700 dark:text-slate-300 line-clamp-2 min-h-[2.4em]"></p>
      </div>

      <div class="flex items-center justify-between gap-1.5">
        <button type="button" data-tts-prev
                class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
          ⏮
        </button>
        <button type="button" data-tts-play-pause
                class="flex-1 h-9 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer">
          <span data-tts-pp-icon aria-hidden="true">▶</span>
          <span data-tts-pp-label></span>
        </button>
        <button type="button" data-tts-next
                class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
          ⏭
        </button>
        <button type="button" data-tts-stop
                class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-rose-100 dark:bg-slate-900 dark:hover:bg-rose-950/60 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 flex items-center justify-center text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
          ■
        </button>
      </div>

      <button type="button" data-tts-selection-btn
              class="hidden w-full py-1.5 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs font-bold transition cursor-pointer">
      </button>

      <div class="grid grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-2 pt-1 border-t border-slate-200/70 dark:border-slate-800 text-xs">
        <label data-tts-speed-label for="su-tts-rate" class="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap"></label>
        <select id="su-tts-rate" data-tts-rate
                class="w-full px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-mono text-xs font-bold cursor-pointer"></select>

        <label data-tts-voice-label for="su-tts-voice" class="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap"></label>
        <select id="su-tts-voice" data-tts-voice
                class="w-full px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium truncate cursor-pointer"></select>
      </div>

      <p data-tts-tip class="text-[10px] font-mono text-slate-400 dark:text-slate-500 leading-snug"></p>
    </div>
  `;

  document.body.appendChild(fabWrap);
  document.body.appendChild(panel);

  const toggleBtn = fabWrap.querySelector('[data-tts-toggle]');
  const fabIcon = fabWrap.querySelector('[data-tts-fab-icon]');
  const fabLabel = fabWrap.querySelector('[data-tts-fab-label]');
  const fabDot = fabWrap.querySelector('[data-tts-fab-dot]');

  const closeBtn = panel.querySelector('[data-tts-close]');
  const titleEl = panel.querySelector('[data-tts-title]');
  const subtitleEl = panel.querySelector('[data-tts-subtitle]');
  const progressEl = panel.querySelector('[data-tts-progress]');
  const modeBadgeEl = panel.querySelector('[data-tts-mode-badge]');
  const barEl = panel.querySelector('[data-tts-bar]');
  const previewEl = panel.querySelector('[data-tts-preview]');
  const prevBtn = panel.querySelector('[data-tts-prev]');
  const ppBtn = panel.querySelector('[data-tts-play-pause]');
  const ppIcon = panel.querySelector('[data-tts-pp-icon]');
  const ppLabel = panel.querySelector('[data-tts-pp-label]');
  const nextBtn = panel.querySelector('[data-tts-next]');
  const stopBtn = panel.querySelector('[data-tts-stop]');
  const selectionBtn = panel.querySelector('[data-tts-selection-btn]');
  const speedLabel = panel.querySelector('[data-tts-speed-label]');
  const rateSelect = panel.querySelector('[data-tts-rate]');
  const voiceLabel = panel.querySelector('[data-tts-voice-label]');
  const voiceSelect = panel.querySelector('[data-tts-voice]');
  const tipEl = panel.querySelector('[data-tts-tip]');

  function clearHighlight() {
    if (highlightedEl) {
      highlightedEl.classList.remove('su-tts-reading');
      highlightedEl = null;
    }
  }

  function applyHighlight(el) {
    if (highlightedEl === el) return;
    clearHighlight();
    if (!el || !document.body.contains(el)) return;
    highlightedEl = el;
    el.classList.add('su-tts-reading');
    const rect = el.getBoundingClientRect();
    if (rect.top < 96 || rect.bottom > window.innerHeight - 150) {
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch {
        el.scrollIntoView();
      }
    }
  }

  function resolveVoice() {
    const matched = getVoicesForLang(synth, lang);
    const savedUri = prefs.voices?.[lang];
    if (savedUri) {
      const exact = matched.find((v) => v.voiceURI === savedUri);
      if (exact) return exact;
    }
    return matched[0] || null;
  }

  function populateRates() {
    rateSelect.innerHTML = RATE_OPTIONS
      .map((r) => `<option value="${r}" ${r === prefs.rate ? 'selected' : ''}>${r}x</option>`)
      .join('');
  }

  function populateVoices() {
    const matched = getVoicesForLang(synth, lang);
    const savedUri = prefs.voices?.[lang] || '';
    const options = [];
    if (matched.length === 0) {
      options.push(`<option value="">${t('voiceLoading', lang)}</option>`);
    } else {
      options.push(`<option value="" ${!savedUri ? 'selected' : ''}>${t('voiceAuto', lang)}</option>`);
      for (const v of matched) {
        const selected = savedUri && savedUri === v.voiceURI ? 'selected' : '';
        const cleanName = v.name.replace(/Microsoft |Google |Apple /g, '').trim();
        const label = `${cleanName} (${v.lang})`.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const uri = v.voiceURI.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        options.push(`<option value="${uri}" ${selected}>${label}</option>`);
      }
    }
    voiceSelect.innerHTML = options.join('');
  }

  function renderUI() {
    const total = queue.length;
    const isActive = status === 'playing' || status === 'paused';
    const currentItem = isActive && queue[currentIndex] ? queue[currentIndex] : null;

    toggleBtn.setAttribute('aria-label', t('fabAria', lang));
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    panel.setAttribute('aria-label', t('panelAria', lang));

    if (status === 'playing') {
      fabIcon.textContent = '🔊';
      fabLabel.textContent = `${t('fabPlaying', lang)} ${total ? `${currentIndex + 1}/${total}` : ''}`.trim();
      fabDot.classList.remove('hidden');
    } else if (status === 'paused') {
      fabIcon.textContent = '⏸';
      fabLabel.textContent = `${t('fabPaused', lang)} ${total ? `${currentIndex + 1}/${total}` : ''}`.trim();
      fabDot.classList.add('hidden');
    } else {
      fabIcon.textContent = '🎧';
      fabLabel.textContent = t('fabIdle', lang);
      fabDot.classList.add('hidden');
    }

    titleEl.textContent = t('title', lang);
    subtitleEl.textContent = mode === 'selection' && isActive ? t('subtitleSel', lang) : t('subtitlePage', lang);
    closeBtn.setAttribute('aria-label', t('close', lang));
    prevBtn.setAttribute('aria-label', t('prev', lang));
    nextBtn.setAttribute('aria-label', t('next', lang));
    stopBtn.setAttribute('aria-label', t('stop', lang));
    speedLabel.textContent = t('speed', lang);
    voiceLabel.textContent = t('voice', lang);
    tipEl.textContent = t('localTip', lang);

    if (isActive && total > 0) {
      progressEl.textContent = `${currentIndex + 1} / ${total}`;
      barEl.style.width = `${Math.min(100, Math.round(((currentIndex + 1) / total) * 100))}%`;
    } else if (status === 'finished' && total > 0) {
      progressEl.textContent = `${total} / ${total}`;
      barEl.style.width = '100%';
    } else {
      progressEl.textContent = '0 / 0';
      barEl.style.width = '0%';
    }

    modeBadgeEl.textContent = mode === 'selection' && isActive ? (lang === 'zh' ? '选区' : 'SEL') : lang.toUpperCase();

    if (currentItem) {
      previewEl.textContent = currentItem.text;
    } else if (statusNote) {
      previewEl.textContent = statusNote;
    } else if (status === 'finished') {
      previewEl.textContent = t('finished', lang);
    } else if (status === 'empty') {
      previewEl.textContent = t('empty', lang);
    } else if (status === 'error') {
      previewEl.textContent = t('error', lang);
    } else {
      previewEl.textContent = t('ready', lang);
    }

    if (status === 'playing') {
      ppIcon.textContent = '⏸';
      ppLabel.textContent = t('pause', lang);
    } else if (status === 'paused') {
      ppIcon.textContent = '▶';
      ppLabel.textContent = t('resume', lang);
    } else {
      ppIcon.textContent = '▶';
      ppLabel.textContent = t('play', lang);
    }

    prevBtn.disabled = !isActive || currentIndex <= 0;
    nextBtn.disabled = !isActive || currentIndex >= total - 1;
    stopBtn.disabled = !isActive;

    const sel = (lastSelection || window.getSelection()?.toString() || '').trim();
    if (sel.length >= 4) {
      selectionBtn.classList.remove('hidden');
      selectionBtn.textContent = `${t('readSelection', lang)} (${sel.length})`;
    } else {
      selectionBtn.classList.add('hidden');
    }

    panel.classList.toggle('hidden', !isOpen);
  }

  function cancelSpeech() {
    sessionId += 1;
    try {
      synth.cancel();
    } catch {
      // ignore synth cancel errors
    }
  }

  function speakCurrentChunk() {
    if (currentIndex < 0 || currentIndex >= queue.length) {
      cancelSpeech();
      clearHighlight();
      status = 'finished';
      statusNote = '';
      renderUI();
      return;
    }

    const item = queue[currentIndex];
    const mySession = ++sessionId;
    try {
      synth.cancel();
    } catch {
      // ignore
    }

    const utter = new SpeechSynthesisUtterance(item.text);
    const chosenVoice = resolveVoice();
    if (chosenVoice) {
      utter.voice = chosenVoice;
      utter.lang = chosenVoice.lang;
    } else {
      utter.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    }
    utter.rate = prefs.rate;

    utter.onstart = () => {
      if (mySession !== sessionId) return;
      status = 'playing';
      statusNote = '';
      applyHighlight(item.el);
      renderUI();
    };

    utter.onend = () => {
      if (mySession !== sessionId) return;
      if (currentIndex + 1 < queue.length) {
        currentIndex += 1;
        speakCurrentChunk();
      } else {
        clearHighlight();
        status = 'finished';
        statusNote = '';
        renderUI();
      }
    };

    utter.onerror = (ev) => {
      if (mySession !== sessionId) return;
      const errType = ev?.error || '';
      if (errType === 'canceled' || errType === 'interrupted') return;
      clearHighlight();
      status = 'error';
      statusNote = '';
      renderUI();
    };

    status = 'playing';
    statusNote = '';
    applyHighlight(item.el);
    renderUI();

    try {
      synth.speak(utter);
    } catch {
      clearHighlight();
      status = 'error';
      renderUI();
    }
  }

  function startReading(targetMode = 'page', selectionText = '') {
    mode = targetMode;
    statusNote = '';
    queue = targetMode === 'selection'
      ? buildSelectionQueue(selectionText, lang)
      : buildPageQueue(lang);

    if (queue.length === 0) {
      cancelSpeech();
      clearHighlight();
      status = 'empty';
      renderUI();
      return;
    }

    currentIndex = 0;
    speakCurrentChunk();
  }

  function pauseReading() {
    if (status !== 'playing') return;
    try {
      synth.pause();
      status = 'paused';
    } catch {
      cancelSpeech();
      status = 'paused';
    }
    renderUI();
  }

  function resumeReading() {
    if (status !== 'paused') return;
    try {
      if (synth.paused) {
        synth.resume();
        status = 'playing';
        renderUI();
        return;
      }
    } catch {
      // fall through to re-speaking current chunk
    }
    speakCurrentChunk();
  }

  function stopReading(note = '') {
    cancelSpeech();
    clearHighlight();
    status = 'idle';
    mode = 'page';
    queue = [];
    currentIndex = 0;
    statusNote = note;
    renderUI();
  }

  function jump(delta) {
    if (status !== 'playing' && status !== 'paused') return;
    const nextIdx = Math.max(0, Math.min(queue.length - 1, currentIndex + delta));
    if (nextIdx === currentIndex && status === 'playing') return;
    currentIndex = nextIdx;
    speakCurrentChunk();
  }

  function openPanel() {
    isOpen = true;
    const sel = (window.getSelection()?.toString() || '').trim();
    if (sel.length >= 4) lastSelection = sel;
    populateVoices();
    renderUI();
  }

  function closePanel() {
    isOpen = false;
    renderUI();
  }

  // Snapshot selection before button clicks can clear it
  toggleBtn.addEventListener('pointerdown', () => {
    const sel = (window.getSelection()?.toString() || '').trim();
    if (sel.length >= 4) lastSelection = sel;
  });

  toggleBtn.addEventListener('click', () => {
    if (isOpen) {
      closePanel();
    } else {
      openPanel();
    }
  });

  closeBtn.addEventListener('click', closePanel);

  ppBtn.addEventListener('click', () => {
    if (status === 'playing') {
      pauseReading();
    } else if (status === 'paused') {
      resumeReading();
    } else {
      startReading('page');
    }
  });

  prevBtn.addEventListener('click', () => jump(-1));
  nextBtn.addEventListener('click', () => jump(1));
  stopBtn.addEventListener('click', () => stopReading());

  selectionBtn.addEventListener('pointerdown', () => {
    const sel = (window.getSelection()?.toString() || '').trim();
    if (sel.length >= 4) lastSelection = sel;
  });

  selectionBtn.addEventListener('click', () => {
    const sel = (lastSelection || window.getSelection()?.toString() || '').trim();
    if (sel.length >= 4) {
      startReading('selection', sel);
    }
  });

  rateSelect.addEventListener('change', () => {
    const nextRate = Number(rateSelect.value);
    if (!RATE_OPTIONS.includes(nextRate)) return;
    prefs.rate = nextRate;
    savePrefs(prefs);
    if (status === 'playing') speakCurrentChunk();
  });

  voiceSelect.addEventListener('change', () => {
    prefs.voices = prefs.voices || {};
    if (voiceSelect.value) {
      prefs.voices[lang] = voiceSelect.value;
    } else {
      delete prefs.voices[lang];
    }
    savePrefs(prefs);
    if (status === 'playing') speakCurrentChunk();
  });

  document.addEventListener('selectionchange', () => {
    const sel = (window.getSelection()?.toString() || '').trim();
    if (sel.length >= 4) {
      lastSelection = sel;
      if (isOpen) {
        selectionBtn.classList.remove('hidden');
        selectionBtn.textContent = `${t('readSelection', lang)} (${sel.length})`;
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closePanel();
    }
  });

  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', () => {
      populateVoices();
    });
  } else {
    synth.onvoiceschanged = () => populateVoices();
  }

  // Sync automatically whenever any page toggles <html lang="...">
  const langObserver = new MutationObserver(() => {
    const next = detectLang();
    if (next !== lang) {
      lang = next;
      populateRates();
      populateVoices();
      if (status === 'playing' || status === 'paused') {
        stopReading(t('langChanged', lang));
      } else {
        statusNote = '';
        renderUI();
      }
    }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // Softly fade near the bottom footer when collapsed & idle so it never fights footer links
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const scrolled = window.scrollY + window.innerHeight;
      const total = document.documentElement.scrollHeight;
      const nearBottom = total > 900 && scrolled / total > 0.96;
      const shouldFade = nearBottom && !isOpen && status !== 'playing' && status !== 'paused';
      fabWrap.classList.toggle('opacity-40', shouldFade);
      ticking = false;
    });
  }, { passive: true });

  // Prevent background speech lingering across navigation
  window.addEventListener('pagehide', () => cancelSpeech());
  window.addEventListener('beforeunload', () => cancelSpeech());

  populateRates();
  populateVoices();
  renderUI();

  window.saveusaTTS = {
    play: () => startReading('page'),
    playSelection: (text) => startReading('selection', text || window.getSelection()?.toString() || ''),
    pause: pauseReading,
    resume: resumeReading,
    stop: () => stopReading(),
    toggle: () => {
      if (status === 'playing') pauseReading();
      else if (status === 'paused') resumeReading();
      else startReading('page');
    },
    open: openPanel,
    close: closePanel,
    getState: () => ({ status, mode, lang, index: currentIndex, total: queue.length, rate: prefs.rate })
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountGlobalTTSReader);
} else {
  mountGlobalTTSReader();
}
