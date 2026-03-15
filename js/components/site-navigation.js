export class SiteNavigation {
  constructor({ toggleButton, navElement, actionsElement, navLinks = [] }) {
    this.toggleButton = toggleButton;
    this.navElement = navElement;
    this.actionsElement = actionsElement;
    this.navLinks = Array.from(navLinks);
    this.sectionElements = [];
  }

  init() {
    if (!this.navElement) {
      return;
    }

    this.sectionElements = this.navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    this.attachEvents();
    this.updateCurrentLink();
  }

  attachEvents() {
    this.toggleButton?.addEventListener('click', () => {
      const nextExpanded = this.toggleButton.getAttribute('aria-expanded') !== 'true';
      this.toggleButton.setAttribute('aria-expanded', String(nextExpanded));
      this.navElement.classList.toggle('is-open', nextExpanded);
      this.actionsElement?.classList.toggle('is-open', nextExpanded);
    });

    this.navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        this.closeMenu();
      });
    });

    window.addEventListener('scroll', () => {
      this.updateCurrentLink();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) {
        this.closeMenu();
      }
    });
  }

  closeMenu() {
    this.toggleButton?.setAttribute('aria-expanded', 'false');
    this.navElement?.classList.remove('is-open');
    this.actionsElement?.classList.remove('is-open');
  }

  updateCurrentLink() {
    if (!this.sectionElements.length) {
      return;
    }

    const currentSection = this.sectionElements.findLast((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= 180;
    }) || this.sectionElements[0];

    const currentId = currentSection?.id;

    this.navLinks.forEach((link) => {
      const isCurrent = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-current', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }
}
