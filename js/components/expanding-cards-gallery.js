export class ExpandingCardsGallery {
  constructor({
    container,
    activeNameElement,
    filterListElement,
    feedbackElement,
    searchInput,
    resultsCountElement,
    resetButton,
    viewButtons = [],
    dataUrl,
    fallbackData = [],
    initialState = {},
    labels = {},
    onStateChange = () => {},
  }) {
    this.container = container;
    this.activeNameElement = activeNameElement;
    this.filterListElement = filterListElement;
    this.feedbackElement = feedbackElement;
    this.searchInput = searchInput;
    this.resultsCountElement = resultsCountElement;
    this.resetButton = resetButton;
    this.viewButtons = Array.from(viewButtons);
    this.dataUrl = dataUrl;
    this.cards = fallbackData;
    this.visibleCards = fallbackData;
    this.activeIndex = 0;
    this.activeFilter = initialState.category || 'All';
    this.searchTerm = initialState.search || '';
    this.selectedSlug = initialState.card || '';
    this.viewMode = initialState.view || 'expand';
    this.onStateChange = onStateChange;
    this.labels = {
      item: labels.item || 'card',
      emptySelection: labels.emptySelection || 'No card selected',
      emptyResults: labels.emptyResults || 'No cards found for the current filter and search.',
    };
  }

  async init() {
    if (!this.container) {
      return;
    }

    this.setFeedback(`Loading ${this.labels.item}s...`);
    this.cards = await this.loadCards();

    if (this.searchInput) {
      this.searchInput.value = this.searchTerm;
    }

    this.applyViewState();
    this.attachEvents();
  }

  async loadCards() {
    try {
      const response = await fetch(this.dataUrl);

      if (!response.ok) {
        throw new Error('Could not load project data.');
      }

      const data = await response.json();
      return Array.isArray(data) && data.length ? data.map((card) => this.normalizeCard(card)) : this.cards;
    } catch (error) {
      console.error(error);
      return this.cards.map((card) => this.normalizeCard(card));
    }
  }

  normalizeCard(card) {
    const title = card.title || 'Untitled item';
    const slug = card.slug || this.createSlug(title);
    const stack = Array.isArray(card.stack) ? card.stack.filter(Boolean) : [];

    return {
      title,
      description: card.description || '',
      image: card.image || '',
      alt: card.alt || title,
      category: card.category || 'Featured',
      status: card.status || 'Case study',
      stack,
      demoUrl: card.demoUrl || '#',
      demoLabel: card.demoLabel || `Open ${title} live demo`,
      sourceUrl: card.sourceUrl || '#',
      sourceLabel: card.sourceLabel || `Open ${title} source code`,
      isActive: Boolean(card.isActive),
      slug,
      searchText: `${title} ${card.category || ''} ${card.description || ''} ${stack.join(' ')}`.toLowerCase(),
    };
  }

  createSlug(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  getCategories() {
    const uniqueCategories = new Set(this.cards.map((card) => card.category || 'Featured'));
    return ['All', ...uniqueCategories];
  }

  applyViewState() {
    this.visibleCards = this.cards.filter((card) => {
      const matchesFilter = this.activeFilter === 'All' || card.category === this.activeFilter;
      const matchesSearch = !this.searchTerm || card.searchText.includes(this.searchTerm.toLowerCase().trim());
      return matchesFilter && matchesSearch;
    });

    this.activeIndex = this.getBestActiveIndex();
    this.renderFilters();
    this.renderGallery();
    this.updateResultsCount();
    this.updateResetButton();
    this.updateViewButtons();
    this.syncState();
  }

  getBestActiveIndex() {
    if (!this.visibleCards.length) {
      return 0;
    }

    if (this.selectedSlug) {
      const selectedIndex = this.visibleCards.findIndex((card) => card.slug === this.selectedSlug);
      if (selectedIndex >= 0) {
        return selectedIndex;
      }
    }

    const defaultIndex = this.visibleCards.findIndex((card) => card.isActive);
    return defaultIndex >= 0 ? defaultIndex : 0;
  }

  setFilter(nextFilter) {
    this.activeFilter = nextFilter;
    this.selectedSlug = '';
    this.applyViewState();
  }

  setSearch(nextSearch) {
    this.searchTerm = nextSearch.trimStart();
    this.selectedSlug = '';
    this.applyViewState();
  }

  setViewMode(nextMode) {
    if (!nextMode || this.viewMode === nextMode) {
      return;
    }

    this.viewMode = nextMode;
    this.container.dataset.view = nextMode;
    this.updateViewButtons();
    this.syncState();
  }

  resetControls() {
    this.activeFilter = 'All';
    this.searchTerm = '';
    this.selectedSlug = '';

    if (this.searchInput) {
      this.searchInput.value = '';
    }

    this.applyViewState();
  }

  setActiveCard(nextIndex, shouldMoveFocus = false) {
    if (!this.visibleCards.length) {
      return;
    }

    this.activeIndex = nextIndex;
    this.selectedSlug = this.visibleCards[nextIndex]?.slug || '';
    this.renderGallery();
    this.updateResultsCount();
    this.syncState();

    if (shouldMoveFocus) {
      this.focusCard(nextIndex);
    }
  }

  setFeedback(message = '') {
    if (!this.feedbackElement) {
      return;
    }

    this.feedbackElement.textContent = message;
    this.feedbackElement.hidden = !message;
  }

  attachEvents() {
    this.container.addEventListener('click', (event) => {
      const selectedCard = event.target.closest('[data-card-index]');

      if (!selectedCard) {
        return;
      }

      this.setActiveCard(Number(selectedCard.dataset.cardIndex));
    });

    this.container.addEventListener('keydown', (event) => {
      const selectedCard = event.target.closest('[data-card-index]');

      if (!selectedCard || !this.visibleCards.length) {
        return;
      }

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.setActiveCard(Number(selectedCard.dataset.cardIndex));
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        this.moveSelection(1);
        return;
      }

      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.moveSelection(-1);
      }
    });

    this.filterListElement?.addEventListener('click', (event) => {
      const selectedFilter = event.target.closest('[data-filter-name]');

      if (!selectedFilter) {
        return;
      }

      this.setFilter(selectedFilter.dataset.filterName);
    });

    this.searchInput?.addEventListener('input', (event) => {
      this.setSearch(event.target.value);
    });

    this.resetButton?.addEventListener('click', () => {
      this.resetControls();
    });

    this.viewButtons.forEach((button) => {
      button.addEventListener('click', () => {
        this.setViewMode(button.dataset.viewMode);
      });
    });
  }

  moveSelection(direction) {
    const nextIndex = (this.activeIndex + direction + this.visibleCards.length) % this.visibleCards.length;
    this.setActiveCard(nextIndex, true);
  }

  focusCard(nextIndex) {
    const nextCard = this.container.querySelector(`[data-card-index="${nextIndex}"]`);
    nextCard?.focus();
  }

  renderFilters() {
    if (!this.filterListElement) {
      return;
    }

    this.filterListElement.innerHTML = this.getCategories()
      .map((category) => {
        const isActive = category === this.activeFilter;

        return `
          <button
            class="filter-chip ${isActive ? 'is-active' : ''}"
            type="button"
            aria-pressed="${isActive}"
            data-filter-name="${category}"
          >
            <span>${category}</span>
            <span class="filter-chip__count">${this.getCategoryCount(category)}</span>
          </button>
        `;
      })
      .join('');
  }

  getCategoryCount(category) {
    if (category === 'All') {
      return this.cards.length;
    }

    return this.cards.filter((card) => card.category === category).length;
  }

  updateResultsCount() {
    if (!this.resultsCountElement) {
      return;
    }

    const totalCards = this.cards.length;
    const visibleCards = this.visibleCards.length;
    this.resultsCountElement.textContent = `${visibleCards} of ${totalCards} ${this.labels.item}s`;
  }

  updateResetButton() {
    if (!this.resetButton) {
      return;
    }

    const hasChanges = this.activeFilter !== 'All' || Boolean(this.searchTerm.trim());
    this.resetButton.disabled = !hasChanges;
  }

  updateViewButtons() {
    this.container.dataset.view = this.viewMode;

    this.viewButtons.forEach((button) => {
      const isActive = button.dataset.viewMode === this.viewMode;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  }

  renderGallery() {
    if (!this.visibleCards.length) {
      this.container.innerHTML = '';
      this.activeNameElement.textContent = this.labels.emptySelection;
      this.setFeedback(this.labels.emptyResults);
      return;
    }

    this.setFeedback(`${this.visibleCards.length} ${this.labels.item}${this.visibleCards.length > 1 ? 's' : ''} found.`);

    this.container.innerHTML = this.visibleCards
      .map((card, index) => this.createCardMarkup(card, index))
      .join('');

    const activeCard = this.visibleCards[this.activeIndex];

    if (this.activeNameElement && activeCard) {
      this.activeNameElement.textContent = activeCard.title;
    }
  }

  createCardMarkup(card, index) {
    const isActive = index === this.activeIndex;
    const stackMarkup = card.stack
      .map((item) => `<li class="stack-badge">${item}</li>`)
      .join('');

    return `
      <article class="card-item ${isActive ? 'is-active' : ''}">
        <button
          class="card-panel"
          type="button"
          aria-pressed="${isActive}"
          aria-label="${card.alt}"
          data-card-index="${index}"
          data-card-slug="${card.slug}"
          style="--panel-image: url('${card.image}');"
        >
          <span class="card-overlay" aria-hidden="true"></span>
          <span class="card-content">
            <span class="card-topline">
              <span class="card-category">${card.category}</span>
              <span class="card-status">${card.status}</span>
            </span>
            <span class="card-title">${card.title}</span>
            <span class="card-description">${card.description}</span>
            <span class="card-stack-label">Tech stack</span>
            <ul class="card-stack" aria-label="${card.title} tech stack">${stackMarkup}</ul>
          </span>
        </button>

        <div class="card-actions" aria-label="${card.title} project links">
          <a class="card-link" href="${card.demoUrl}" aria-label="${card.demoLabel}" target="_blank" rel="noreferrer">Live Demo</a>
          <a class="card-link card-link--secondary" href="${card.sourceUrl}" aria-label="${card.sourceLabel}" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </article>
    `;
  }

  syncState() {
    const activeCard = this.visibleCards[this.activeIndex];

    this.onStateChange({
      category: this.activeFilter,
      search: this.searchTerm.trim(),
      card: activeCard?.slug || '',
      view: this.viewMode,
    });
  }
}
