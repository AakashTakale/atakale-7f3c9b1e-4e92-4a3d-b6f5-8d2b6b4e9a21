const KEY = 'tv_theme';

export function initTheme() {
  const saved = localStorage.getItem(KEY);
  const isDark = saved === 'dark';
  document.documentElement.classList.toggle('my-app-dark', isDark);
}

export function toggleTheme() {
  const nowDark = !document.documentElement.classList.contains('my-app-dark');
  document.documentElement.classList.toggle('my-app-dark', nowDark);
  localStorage.setItem(KEY, nowDark ? 'dark' : 'light');
  return nowDark;
}

export function isDarkMode() {
  return document.documentElement.classList.contains('my-app-dark');
}
