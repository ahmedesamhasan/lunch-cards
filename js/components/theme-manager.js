export class ThemeManager {
  constructor({ toggleButton, toggleValueElement, storageKey = 'expanding-cards-theme', initialTheme = 'dark' }) {
    this.toggleButton = toggleButton;
    this.toggleValueElement = toggleValueElement;
    this.storageKey = storageKey;
    this.theme = initialTheme;
    this.onChange = null;
  }

  init(preferredTheme = '') {
    const savedTheme = window.localStorage.getItem(this.storageKey);
    const systemTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

    this.theme = preferredTheme || savedTheme || systemTheme || this.theme;
    this.applyTheme();
    this.attachEvents();
  }

  attachEvents() {
    this.toggleButton?.addEventListener('click', () => {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      this.applyTheme();

      if (typeof this.onChange === 'function') {
        this.onChange(this.theme);
      }
    });
  }

  applyTheme() {
    document.documentElement.dataset.theme = this.theme;
    document.documentElement.style.colorScheme = this.theme;
    window.localStorage.setItem(this.storageKey, this.theme);

    if (this.toggleButton) {
      this.toggleButton.setAttribute('aria-pressed', String(this.theme === 'light'));
    }

    if (this.toggleValueElement) {
      this.toggleValueElement.textContent = this.theme === 'light' ? 'Light' : 'Dark';
    }
  }
}
