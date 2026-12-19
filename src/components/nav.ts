import { $optional } from '../utilities/dom';

export function initNavigation(): void {
  const header = $optional<HTMLElement>('[data-site-header]');
  const nav = $optional<HTMLElement>('[data-site-nav]');
  const toggle = $optional<HTMLButtonElement>('[data-nav-toggle]');
  if (!header || !nav || !toggle) return;

  const dropdowns = Array.from(nav.querySelectorAll<HTMLElement>('.has-dropdown'));

  const closeDropdowns = (except?: HTMLElement) => {
    for (const item of dropdowns) {
      if (item === except) continue;
      item.classList.remove('is-open');
      item.querySelector<HTMLButtonElement>('.nav-dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    }
  };

  const setNavOpen = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('nav-open', open);
    if (!open) closeDropdowns();
  };

  toggle.addEventListener('click', () => {
    setNavOpen(!nav.classList.contains('is-open'));
  });

  for (const item of dropdowns) {
    const button = item.querySelector<HTMLButtonElement>('.nav-dropdown-toggle');
    if (!button) continue;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !item.classList.contains('is-open');
      closeDropdowns(item);
      item.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', String(willOpen));
    });
  }

  nav.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    if (target?.closest('a')) setNavOpen(false);
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (!target) return;
    // Clicks inside the header (including the menu toggle) are handled above.
    if (header.contains(target)) return;
    closeDropdowns();
    if (nav.classList.contains('is-open')) setNavOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openDropdown = nav.querySelector<HTMLElement>('.has-dropdown.is-open');
    if (openDropdown) {
      openDropdown.classList.remove('is-open');
      const button = openDropdown.querySelector<HTMLButtonElement>('.nav-dropdown-toggle');
      button?.setAttribute('aria-expanded', 'false');
      button?.focus();
      return;
    }
    if (nav.classList.contains('is-open')) {
      setNavOpen(false);
      toggle.focus();
    }
  });

  const desktopQuery = window.matchMedia('(min-width: 981px)');
  const handleDesktopChange = (event: MediaQueryListEvent) => {
    if (event.matches) setNavOpen(false);
  };
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', handleDesktopChange);
  }
}
