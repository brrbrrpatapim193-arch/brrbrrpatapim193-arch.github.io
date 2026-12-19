import { mountAdSlots } from './components/ads';
import { initNavigation } from './components/nav';
import { initTheme } from './components/theme';

function initGlobalDropGuard(): void {
  const guard = (event: DragEvent) => {
    const target = event.target instanceof Element ? event.target.closest('[data-dropzone]') : null;
    if (target) return;
    // Prevent the browser from navigating away when a file is dropped outside a drop zone.
    event.preventDefault();
  };
  window.addEventListener('dragover', guard);
  window.addEventListener('drop', guard);
}

function initFooterYear(): void {
  const year = String(new Date().getFullYear());
  document.querySelectorAll<HTMLElement>('[data-current-year]').forEach((element) => {
    element.textContent = year;
  });
}

export function initSite(): void {
  initTheme();
  initNavigation();
  initGlobalDropGuard();
  initFooterYear();
  mountAdSlots();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSite, { once: true });
} else {
  initSite();
}
