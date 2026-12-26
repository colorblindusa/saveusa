// Shared Social Media Share button & dropdown across ALL Save USA pages
// (hub, 12 JSON reports, 7 standalone HTML audits, and all future pages via site-search.js).
// Supports WeChat (QR code + auto-copy link), X/Twitter, Facebook, Reddit, LinkedIn,
// WhatsApp, Telegram, Weibo, Email, native Web Share API, and one-click Copy Link.

const SITE_URL = 'https://saveusa.date/';
const REPO_ROOT_URL = new URL('../../', import.meta.url);
const LANG_KEY = 'saveusa_lang';
const TOAST_MS = 2800;
const QR_API_BASE = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=';

const COPY = {
  btn: { en: 'Share', zh: '分享' },
  btnAria: { en: 'Share this page on social media', zh: '分享本页到社交媒体' },
  menuTitle: { en: 'Share this page', zh: '分享本页' },
  nativeShare: { en: 'More apps (System Share)…', zh: '更多应用（系统分享）…' },
  wechatBtn: { en: 'WeChat / Moments (QR)', zh: '微信 / 朋友圈（扫码 + 复制）' },
  wechatTitle: { en: 'Share to WeChat', zh: '分享到微信 / 朋友圈' },
  wechatCopiedBadge: {
    en: '✓ Link copied to clipboard',
    zh: '✓ 链接已自动复制'
  },
  wechatSteps: {
    en: 'Desktop: scan the QR code with WeChat to open and forward. Mobile: paste the copied link directly into a chat or Moments.',
    zh: '电脑端：打开微信“扫一扫”二维码后转发给好友或朋友圈。手机端：直接粘贴已复制链接即可发送。'
  },
  wechatQrFallback: {
    en: 'QR preview unavailable right now — use the copied link below:',
    zh: '二维码暂时无法加载，请直接使用下方已复制链接：'
  },
  copyLink: { en: 'Copy link', zh: '复制链接' },
  copiedWechat: {
    en: 'Link copied — paste anywhere to share!',
    zh: '链接已复制 — 可直接粘贴至微信/朋友圈/聊天！'
  },
  copyFail: { en: 'Copy failed — please copy the address bar URL.', zh: '复制失败，请手动复制地址栏链接。' },
  wechatHint: {
    en: 'SMS / other apps: click “Copy link” and paste directly.',
    zh: '短信 / 其他应用：点击“复制链接”后直接粘贴。'
  },
  emailSubjectPrefix: { en: '[Save USA] ', zh: '[Save USA] ' },
  emailBodyTail: { en: 'Read the full bilingual report & sources:', zh: '查看完整双语报告与官方数据来源：' },
  shareTextTail: { en: '— Save USA', zh: '— Save USA' },
  close: { en: 'Close', zh: '关闭' }
};

function t(key, lang) {
  const entry = COPY[key];
  if (!entry) return '';
  return entry[lang] ?? entry.en ?? entry.zh ?? '';
}

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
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

function getRepoRelativePath() {
  const rootPath = REPO_ROOT_URL.pathname.replace(/\/+$/, '');
  let cur = decodeURIComponent(window.location.pathname || '/');
  if (rootPath && cur.startsWith(rootPath)) {
    cur = cur.slice(rootPath.length);
  }
  return cur.replace(/^\/+/, '');
}

function getSharePayload(lang) {
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  let url = window.location.href;
  const rel = getRepoRelativePath();

  if (canonicalEl?.href && /^https?:\/\//i.test(canonicalEl.href)) {
    url = canonicalEl.href;
  } else if (/^report\.html$/i.test(rel)) {
    const id = new URLSearchParams(window.location.search).get('id');
    if (id && /^[a-z0-9-]+$/i.test(id)) {
      url = `${SITE_URL}${id}/`;
    }
  }

  // Keep share link clean & canonical when sharing a specific language variant
  const h1 = document.querySelector('main h1') || document.querySelector('h1');
  const rawTitle = (h1?.textContent || document.title || 'Save USA').trim().replace(/\s+/g, ' ');
  const metaDesc = (document.querySelector('meta[name="description"]')?.content || '').trim().replace(/\s+/g, ' ');
  const shortTitle = rawTitle.length > 140 ? rawTitle.slice(0, 137) + '…' : rawTitle;
  const shareText = `${shortTitle} ${t('shareTextTail', lang)}`;

  return {
    url,
    title: shortTitle,
    text: shareText,
    description: metaDesc.length > 220 ? metaDesc.slice(0, 217) + '…' : metaDesc
  };
}

function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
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

const PLATFORMS = [
  {
    id: 'x',
    label: { en: 'X (Twitter)', zh: 'X (Twitter)' },
    cls: 'hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    url: (p) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(p.text)}&url=${encodeURIComponent(p.url)}`
  },
  {
    id: 'facebook',
    label: { en: 'Facebook', zh: 'Facebook' },
    cls: 'hover:bg-[#1877F2] hover:text-white',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/></svg>`,
    url: (p) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(p.url)}`
  },
  {
    id: 'reddit',
    label: { en: 'Reddit', zh: 'Reddit' },
    cls: 'hover:bg-[#FF4500] hover:text-white',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.92 10.6c.05.23.08.47.08.71 0 2.8-3.13 5.07-7 5.07s-7-2.27-7-5.07c0-.24.03-.48.08-.71a1.5 1.5 0 0 1 1.88-2.2c1.14-.79 2.68-1.3 4.38-1.36l.83-3.89a.45.45 0 0 1 .54-.34l2.74.59a1.05 1.05 0 1 1-.18.85l-2.4-.52-.74 3.45c1.68.07 3.2.58 4.32 1.36a1.5 1.5 0 0 1 1.47 2.06zM9.2 13.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm5.6 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm-5.22 3.32a.45.45 0 0 0-.02.63c.7.72 1.72.97 2.44.97s1.74-.25 2.44-.97a.45.45 0 1 0-.64-.62c-.47.49-1.2.7-1.8.7s-1.33-.21-1.8-.7a.45.45 0 0 0-.62-.01z"/></svg>`,
    url: (p) => `https://www.reddit.com/submit?url=${encodeURIComponent(p.url)}&title=${encodeURIComponent(p.title)}`
  },
  {
    id: 'linkedin',
    label: { en: 'LinkedIn', zh: 'LinkedIn' },
    cls: 'hover:bg-[#0A66C2] hover:text-white',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`,
    url: (p) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(p.url)}`
  },
  {
    id: 'whatsapp',
    label: { en: 'WhatsApp', zh: 'WhatsApp' },
    cls: 'hover:bg-[#25D366] hover:text-slate-950',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.19-4.96-4.38-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.09.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.75 1.24 1.61 2 1.11.99 2.04 1.29 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.08.13.08.73-.16 1.41z"/></svg>`,
    url: (p) => `https://wa.me/?text=${encodeURIComponent(`${p.text}\n${p.url}`)}`
  },
  {
    id: 'telegram',
    label: { en: 'Telegram', zh: 'Telegram' },
    cls: 'hover:bg-[#229ED9] hover:text-white',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>`,
    url: (p) => `https://t.me/share/url?url=${encodeURIComponent(p.url)}&text=${encodeURIComponent(p.text)}`
  },
  {
    id: 'weibo',
    label: { en: 'Weibo', zh: '新浪微博' },
    cls: 'hover:bg-[#E6162D] hover:text-white',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.9 14.2c-.25.55-.86.88-1.45.73-.56-.14-.85-.7-.62-1.24.25-.53.83-.83 1.4-.7.59.13.91.68.67 1.21zm1.31-1.39c-.1.2-.31.3-.51.23-.2-.07-.29-.27-.2-.46.1-.2.3-.29.5-.23.21.06.31.26.21.46zm.58-1.69c-1.57-.41-3.36.37-4.05 1.75-.71 1.42-.03 2.98 1.56 3.51 1.65.54 3.61-.29 4.3-1.82.68-1.5-.15-3.03-1.81-3.44zM16.1 11.4c-.34-.1-.57-.17-.39-.62.38-.97.42-1.8.01-2.4-.77-1.13-2.88-1.07-5.3-.03 0 0-.76.33-.56-.27.37-1.2.31-2.2-.26-2.78-1.31-1.31-4.79.05-7.77 3.04C-.44 10.61-1.16 12.9-.53 14.7c.77 2.2 3.89 3.63 8.02 3.63 5.26 0 8.75-3.05 8.75-5.48 0-1.46-1.24-2.29-2.14-1.45z" transform="translate(2.2 1.2) scale(.86)"/></svg>`,
    url: (p) => `https://service.weibo.com/share/share.php?url=${encodeURIComponent(p.url)}&title=${encodeURIComponent(p.text)}`
  },
  {
    id: 'email',
    label: { en: 'Email', zh: '邮件转发' },
    cls: 'hover:bg-slate-200 dark:hover:bg-slate-700',
    icon: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    url: (p, lang) =>
      `mailto:?subject=${encodeURIComponent(`${t('emailSubjectPrefix', lang)}${p.title}`)}&body=${encodeURIComponent(`${p.title}${p.description ? `\n\n${p.description}` : ''}\n\n${t('emailBodyTail', lang)}\n${p.url}`)}`,
    sameTab: true
  }
];

let toastEl = null;
let toastTimer = null;

function showToast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'su-share-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.className = 'su-tts-ignore hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-full bg-slate-950 dark:bg-slate-100 text-white dark:text-slate-950 font-mono text-xs font-extrabold shadow-2xl border border-slate-700 dark:border-slate-300 whitespace-nowrap';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, TOAST_MS);
}

export function mountSocialShare(containerEl, options = {}) {
  if (!containerEl || containerEl.dataset.shareMounted) return null;
  containerEl.dataset.shareMounted = '1';

  let lang = options.lang || detectLang();
  let isOpen = false;
  const menuId = `su-share-menu-${Math.random().toString(36).slice(2, 8)}`;

  const wrap = document.createElement('div');
  wrap.id = 'su-share-root';
  wrap.className = 'su-tts-ignore relative shrink-0';
  wrap.innerHTML = `
    <button type="button"
            data-share-trigger
            aria-haspopup="menu"
            aria-expanded="false"
            aria-controls="${menuId}"
            class="h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 border border-slate-800 dark:border-slate-300 font-mono text-xs font-extrabold shadow-sm transition cursor-pointer whitespace-nowrap">
      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="3"></circle>
        <circle cx="6" cy="12" r="3"></circle>
        <circle cx="18" cy="19" r="3"></circle>
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
      </svg>
      <span class="hidden sm:inline" data-share-lbl></span>
    </button>

    <div id="${menuId}"
         data-share-menu
         hidden
         role="menu"
         class="absolute right-0 top-[calc(100%+6px)] z-[60] w-64 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl p-2 space-y-1">
      <div class="px-2.5 py-1 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
        <span class="font-mono text-[10px] font-black tracking-wider uppercase text-slate-500 dark:text-slate-400" data-share-heading></span>
        <button type="button" data-share-close class="w-5 h-5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-xs font-bold cursor-pointer">×</button>
      </div>
      <div data-share-native-wrap hidden>
        <button type="button" role="menuitem" data-share-native
                class="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/70 text-blue-900 dark:text-blue-200 text-xs font-extrabold transition cursor-pointer">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
            <polyline points="16 6 12 2 8 6"/>
            <line x1="12" y1="2" x2="12" y2="15"/>
          </svg>
          <span data-share-native-lbl></span>
        </button>
      </div>
      <button type="button" role="menuitem" data-share-wechat
              class="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-xl bg-[#07C160] hover:bg-[#06ad56] text-white text-xs font-extrabold transition cursor-pointer shadow-sm">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/>
        </svg>
        <span data-share-wechat-lbl></span>
      </button>
      <div class="grid grid-cols-2 gap-1" data-share-grid></div>
      <div class="pt-1 border-t border-slate-100 dark:border-slate-800 space-y-1">
        <button type="button" role="menuitem" data-share-copy
                class="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-mono text-xs font-extrabold transition cursor-pointer">
          <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          <span data-share-copy-lbl></span>
        </button>
        <p class="px-2 pb-0.5 text-[10px] leading-snug text-slate-500 dark:text-slate-400" data-share-hint></p>
      </div>
    </div>
  `;

  containerEl.appendChild(wrap);

  let wxModal = document.getElementById('su-wechat-modal');
  if (!wxModal) {
    wxModal = document.createElement('div');
    wxModal.id = 'su-wechat-modal';
    wxModal.className = 'su-tts-ignore hidden fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4';
    wxModal.innerHTML = `
      <div class="w-[min(92vw,340px)] rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-3 text-center">
        <div class="flex items-center justify-between gap-2">
          <div class="inline-flex items-center gap-2 font-black text-sm text-[#07C160]">
            <span class="w-2.5 h-2.5 rounded-full bg-[#07C160]"></span>
            <span data-wx-title></span>
          </div>
          <button type="button" data-wx-close class="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center cursor-pointer">×</button>
        </div>

        <div data-wx-status class="hidden inline-block px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-mono text-[11px] font-bold"></div>

        <div class="mx-auto w-[216px] h-[216px] rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center shadow-inner">
          <img data-wx-qr width="200" height="200" alt="WeChat QR Code" class="w-[200px] h-[200px] rounded-lg" />
          <div data-wx-fallback hidden class="text-xs text-slate-600 px-2 leading-relaxed"></div>
        </div>

        <div class="font-mono text-[10px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 break-all select-all" data-wx-url></div>

        <p class="text-xs leading-relaxed text-slate-700 dark:text-slate-300" data-wx-steps></p>

        <div class="flex gap-2 pt-1">
          <button type="button" data-wx-copy class="flex-1 py-2 rounded-xl bg-[#07C160] hover:bg-[#06ad56] text-white font-mono text-xs font-extrabold transition cursor-pointer"></button>
          <button type="button" data-wx-done class="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-mono text-xs font-extrabold transition cursor-pointer"></button>
        </div>
      </div>
    `;
    document.body.appendChild(wxModal);
  }

  const triggerBtn = wrap.querySelector('[data-share-trigger]');
  const menuEl = wrap.querySelector('[data-share-menu]');
  const gridEl = wrap.querySelector('[data-share-grid]');
  const nativeWrap = wrap.querySelector('[data-share-native-wrap]');
  const nativeBtn = wrap.querySelector('[data-share-native]');
  const wechatBtn = wrap.querySelector('[data-share-wechat]');
  const copyBtn = wrap.querySelector('[data-share-copy]');

  const wxQrEl = wxModal.querySelector('[data-wx-qr]');
  const wxFallbackEl = wxModal.querySelector('[data-wx-fallback]');
  const wxStatusEl = wxModal.querySelector('[data-wx-status]');
  const wxUrlEl = wxModal.querySelector('[data-wx-url]');

  function syncLabels() {
    triggerBtn.setAttribute('aria-label', t('btnAria', lang));
    triggerBtn.title = t('btnAria', lang);
    wrap.querySelector('[data-share-lbl]').textContent = t('btn', lang);
    wrap.querySelector('[data-share-heading]').textContent = t('menuTitle', lang);
    wrap.querySelector('[data-share-native-lbl]').textContent = t('nativeShare', lang);
    wrap.querySelector('[data-share-wechat-lbl]').textContent = t('wechatBtn', lang);
    wrap.querySelector('[data-share-copy-lbl]').textContent = t('copyLink', lang);
    wrap.querySelector('[data-share-hint]').textContent = t('wechatHint', lang);
    wxModal.querySelector('[data-wx-title]').textContent = t('wechatTitle', lang);
    wxModal.querySelector('[data-wx-steps]').textContent = t('wechatSteps', lang);
    wxModal.querySelector('[data-wx-fallback]').textContent = t('wechatQrFallback', lang);
    wxModal.querySelector('[data-wx-copy]').textContent = t('copyLink', lang);
    wxModal.querySelector('[data-wx-done]').textContent = t('close', lang);
    wxStatusEl.textContent = t('wechatCopiedBadge', lang);
  }

  function renderLinks() {
    const payload = getSharePayload(lang);
    const hasNative = typeof navigator.share === 'function';
    nativeWrap.hidden = !hasNative;

    gridEl.innerHTML = PLATFORMS.map((pl) => {
      const href = pl.url(payload, lang);
      const targetAttrs = pl.sameTab ? '' : 'target="_blank" rel="noopener noreferrer"';
      return `
        <a href="${esc(href)}"
           role="menuitem"
           ${targetAttrs}
           data-share-platform="${esc(pl.id)}"
           class="flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-bold text-slate-800 dark:text-slate-200 bg-slate-50/80 dark:bg-slate-800/60 transition no-underline ${pl.cls}">
          ${pl.icon}
          <span class="truncate">${esc(pl.label[lang] || pl.label.en)}</span>
        </a>
      `;
    }).join('');
  }

  function setOpen(open) {
    isOpen = open;
    if (open) renderLinks();
    menuEl.hidden = !open;
    triggerBtn.setAttribute('aria-expanded', String(open));
  }

  function closeWechatModal() {
    wxModal.classList.add('hidden');
  }

  async function openWechatModal() {
    const payload = getSharePayload(lang);
    setOpen(false);
    syncLabels();
    wxUrlEl.textContent = payload.url;
    wxQrEl.hidden = false;
    wxFallbackEl.hidden = true;
    wxQrEl.onerror = () => {
      wxQrEl.hidden = true;
      wxFallbackEl.hidden = false;
    };
    wxQrEl.src = `${QR_API_BASE}${encodeURIComponent(payload.url)}`;
    wxModal.classList.remove('hidden');

    const ok = await copyText(payload.url);
    if (ok) {
      wxStatusEl.classList.remove('hidden');
    } else {
      wxStatusEl.classList.add('hidden');
    }
  }

  triggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!isOpen);
  });

  wrap.querySelector('[data-share-close]').addEventListener('click', () => setOpen(false));

  wechatBtn.addEventListener('click', () => openWechatModal());

  wxModal.querySelector('[data-wx-close]').addEventListener('click', closeWechatModal);
  wxModal.querySelector('[data-wx-done]').addEventListener('click', closeWechatModal);
  wxModal.addEventListener('click', (e) => {
    if (e.target === wxModal) closeWechatModal();
  });
  wxModal.querySelector('[data-wx-copy]').addEventListener('click', async () => {
    const payload = getSharePayload(lang);
    const ok = await copyText(payload.url);
    if (ok) wxStatusEl.classList.remove('hidden');
    showToast(ok ? t('copiedWechat', lang) : t('copyFail', lang));
  });

  gridEl.addEventListener('click', (e) => {
    if (e.target.closest('a[data-share-platform]')) {
      setTimeout(() => setOpen(false), 120);
    }
  });

  nativeBtn.addEventListener('click', async () => {
    const payload = getSharePayload(lang);
    try {
      await navigator.share({ title: payload.title, text: payload.text, url: payload.url });
      setOpen(false);
    } catch {
      // user canceled native share sheet
    }
  });

  copyBtn.addEventListener('click', async () => {
    const payload = getSharePayload(lang);
    const ok = await copyText(payload.url);
    showToast(ok ? t('copiedWechat', lang) : t('copyFail', lang));
    if (ok) setOpen(false);
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !wrap.contains(e.target)) setOpen(false);
  });

  document.addEventListener('focusin', (e) => {
    if (isOpen && !wrap.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!wxModal.classList.contains('hidden')) closeWechatModal();
      else if (isOpen) setOpen(false);
    }
  });

  const langObserver = new MutationObserver(() => {
    const next = detectLang();
    if (next !== lang) {
      lang = next;
      syncLabels();
      if (isOpen) renderLinks();
    }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  syncLabels();

  return {
    update(nextLang) {
      if (nextLang && nextLang !== lang) {
        lang = nextLang;
        syncLabels();
        if (isOpen) renderLinks();
      }
    }
  };
}
