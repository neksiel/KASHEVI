const THEME_STORAGE_KEY = 'kashevi_mono_theme';

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  if (normalized === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  } else {
    delete document.documentElement.dataset.theme;
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignora bloqueo de almacenamiento en modo privado estricto
  }

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    const isDark = normalized === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute(
      'aria-label',
      isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
    );
    const iconSpan = btn.querySelector('.theme-toggle__icon');
    const textSpan = btn.querySelector('.theme-toggle__text');
    if (iconSpan) iconSpan.textContent = isDark ? '☀' : '☾';
    if (textSpan) textSpan.textContent = isDark ? 'Claro' : 'Oscuro';
  });
}

export function initThemeToggle() {
  applyTheme(getSavedTheme());

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next =
        document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  });
}

document.addEventListener('DOMContentLoaded', initThemeToggle);
