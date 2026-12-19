import { $optional } from '../utilities/dom';

const STORAGE_KEY = 'ff-theme';

export function initTheme(): void {
  const toggle = $optional<HTMLButtonElement>('[data-theme-toggle]');
  if (!toggle) return;
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

  const applyLabel = () => {
    const isDark = root.dataset.theme === 'dark';
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
    toggle.setAttribute('aria-pressed', String(isDark));
    if (meta) meta.content = isDark ? '#081226' : '#f6f8fc';
  };

  applyLabel();

  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Theme still applies for this page even if storage is blocked.
    }
    applyLabel();
  });
}
