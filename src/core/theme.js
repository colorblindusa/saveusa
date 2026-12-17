const THEME_KEY = 'saveusa_theme';

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyTheme(theme, persist = false) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }
}

export const ACCENTS = {
  blue: {
    borderTop: 'border-t-blue-600 dark:border-t-blue-500',
    borderLeft: 'border-l-blue-600 dark:border-l-blue-500',
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800',
    btn: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white dark:text-slate-950',
    pill: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
  },
  amber: {
    borderTop: 'border-t-amber-600 dark:border-t-amber-500',
    borderLeft: 'border-l-amber-600 dark:border-l-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
    btn: 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950',
    pill: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
  },
  rose: {
    borderTop: 'border-t-rose-600 dark:border-t-rose-500',
    borderLeft: 'border-l-rose-600 dark:border-l-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
    btn: 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-400 text-white dark:text-slate-950',
    pill: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
  },
  red: {
    borderTop: 'border-t-red-600 dark:border-t-red-500',
    borderLeft: 'border-l-red-600 dark:border-l-red-500',
    badge: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800',
    btn: 'bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400 text-white dark:text-slate-950',
    pill: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
  },
  emerald: {
    borderTop: 'border-t-emerald-600 dark:border-t-emerald-500',
    borderLeft: 'border-l-emerald-600 dark:border-l-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    btn: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950',
    pill: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
  }
};

export function getAccent(name) {
  return ACCENTS[name] || ACCENTS.blue;
}
