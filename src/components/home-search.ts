import { $optional } from '../utilities/dom';

export function initHomeSearch(): void {
  const searchInput = $optional<HTMLInputElement>('[data-tool-search]');
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-tool-card]'));
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter-chip]'));
  const suggestions = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-search-suggestion]'));
  const countLabel = $optional<HTMLElement>('[data-tool-count]');
  const emptyState = $optional<HTMLElement>('[data-search-empty]');
  const clearButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-search-clear]'));
  if (!searchInput || cards.length === 0) return;

  let activeCategory = 'all';

  const applyFilters = () => {
    const query = searchInput.value.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let visibleCount = 0;

    for (const card of cards) {
      const category = card.dataset.category || '';
      const haystack = (card.dataset.search || '').toLowerCase();
      const categoryMatch = activeCategory === 'all' || category === activeCategory;
      const queryMatch = terms.every((term) => haystack.includes(term));
      const visible = categoryMatch && queryMatch;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    if (countLabel) {
      countLabel.textContent = `Showing ${visibleCount} of ${cards.length} tools${query ? ` for “${searchInput.value.trim()}”` : ''}`;
    }
    if (emptyState) emptyState.hidden = visibleCount !== 0;

    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(chip.dataset.filterChip === activeCategory));
    }
  };

  const resetFilters = () => {
    searchInput.value = '';
    activeCategory = 'all';
    applyFilters();
  };

  searchInput.addEventListener('input', applyFilters);
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      applyFilters();
    }
  });

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      activeCategory = chip.dataset.filterChip || 'all';
      applyFilters();
    });
  }

  for (const suggestion of suggestions) {
    suggestion.addEventListener('click', () => {
      searchInput.value = suggestion.dataset.searchSuggestion || '';
      activeCategory = 'all';
      applyFilters();
      searchInput.focus();
      document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  for (const button of clearButtons) {
    button.addEventListener('click', () => {
      resetFilters();
      searchInput.focus();
    });
  }

  applyFilters();
}
