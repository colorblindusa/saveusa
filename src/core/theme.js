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
    badge: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-800',
    btn: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white',
    pill: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200 border border-blue-200/80 dark:border-blue-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-blue-600 dark:text-white shadow-sm'
  },
  amber: {
    borderTop: 'border-t-amber-600 dark:border-t-amber-500',
    borderLeft: 'border-l-amber-600 dark:border-l-amber-500',
    badge: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-800',
    btn: 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 text-white',
    pill: 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-amber-600 dark:text-white shadow-sm'
  },
  rose: {
    borderTop: 'border-t-rose-600 dark:border-t-rose-500',
    borderLeft: 'border-l-rose-600 dark:border-l-rose-500',
    badge: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800',
    btn: 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 text-white',
    pill: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200 border border-rose-200/80 dark:border-rose-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-rose-600 dark:text-white shadow-sm'
  },
  red: {
    borderTop: 'border-t-red-600 dark:border-t-red-500',
    borderLeft: 'border-l-red-600 dark:border-l-red-500',
    badge: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/80 dark:text-red-200 dark:border-red-800',
    btn: 'bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500 text-white',
    pill: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200 border border-red-200/80 dark:border-red-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-red-600 dark:text-white shadow-sm'
  },
  emerald: {
    borderTop: 'border-t-emerald-600 dark:border-t-emerald-500',
    borderLeft: 'border-l-emerald-600 dark:border-l-emerald-500',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800',
    btn: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white',
    pill: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-emerald-600 dark:text-white shadow-sm'
  },
  purple: {
    borderTop: 'border-t-purple-600 dark:border-t-purple-500',
    borderLeft: 'border-l-purple-600 dark:border-l-purple-500',
    badge: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/80 dark:text-purple-200 dark:border-purple-800',
    btn: 'bg-purple-600 hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-500 text-white',
    pill: 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border border-purple-200/80 dark:border-purple-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-purple-600 dark:text-white shadow-sm'
  },
  cyan: {
    borderTop: 'border-t-cyan-600 dark:border-t-cyan-500',
    borderLeft: 'border-l-cyan-600 dark:border-l-cyan-500',
    badge: 'bg-cyan-50 text-cyan-900 border-cyan-200 dark:bg-cyan-950/80 dark:text-cyan-200 dark:border-cyan-800',
    btn: 'bg-cyan-700 hover:bg-cyan-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white',
    pill: 'bg-cyan-100 text-cyan-950 dark:bg-cyan-950 dark:text-cyan-200 border border-cyan-200/80 dark:border-cyan-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-cyan-600 dark:text-white shadow-sm'
  },
  indigo: {
    borderTop: 'border-t-indigo-600 dark:border-t-indigo-500',
    borderLeft: 'border-l-indigo-600 dark:border-l-indigo-500',
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-200 dark:border-indigo-800',
    btn: 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white',
    pill: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-indigo-600 dark:text-white shadow-sm'
  },
  orange: {
    borderTop: 'border-t-orange-600 dark:border-t-orange-500',
    borderLeft: 'border-l-orange-600 dark:border-l-orange-500',
    badge: 'bg-orange-50 text-orange-900 border-orange-200 dark:bg-orange-950/80 dark:text-orange-200 dark:border-orange-800',
    btn: 'bg-orange-600 hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 text-white',
    pill: 'bg-orange-100 text-orange-950 dark:bg-orange-950 dark:text-orange-200 border border-orange-200/80 dark:border-orange-800/80',
    activeTab: 'bg-slate-950 text-white dark:bg-orange-600 dark:text-white shadow-sm'
  }
};

export function getAccent(name) {
  return ACCENTS[name] || ACCENTS.blue;
}
