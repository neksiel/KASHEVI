const THEME_STORAGE_KEY = 'kashevi_theme';

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = normalized;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignora bloqueo de almacenamiento en modo privado estricto
  }

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    const isLight = normalized === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute(
      'aria-label',
      isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
    );
    const iconSpan = btn.querySelector('.theme-toggle__icon');
    const textSpan = btn.querySelector('.theme-toggle__text');
    if (iconSpan) iconSpan.textContent = isLight ? '🌙' : '☀';
    if (textSpan) textSpan.textContent = isLight ? 'Oscuro' : 'Claro';
  });
}

export function initThemeToggle() {
  applyTheme(getSavedTheme());

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next =
        document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  });
}

document.addEventListener('DOMContentLoaded', initThemeToggle);
