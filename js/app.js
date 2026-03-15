import { SiteNavigation } from '/js/components/site-navigation.js';
import { ExpandingCardsGallery } from '/js/components/expanding-cards-gallery.js';
import { ThemeManager } from '/js/components/theme-manager.js';
import { readGalleryState, writeGalleryState } from '/js/utils/url-state.js';

const galleryElement = document.querySelector('#expandingCards');
const activeCardNameElement = document.querySelector('#activeCardName');
const filterListElement = document.querySelector('#filterList');
const galleryFeedbackElement = document.querySelector('#galleryFeedback');
const searchInputElement = document.querySelector('#cardsSearch');
const themeToggleElement = document.querySelector('#themeToggle');
const themeToggleValueElement = document.querySelector('#themeToggleValue');
const resultsCountElement = document.querySelector('#resultsCount');
const resetControlsButton = document.querySelector('#resetControls');
const viewModeButtons = document.querySelectorAll('[data-view-mode]');

const fallbackProjects = [
  {
    "title": "Online Bookstore",
    "slug": "online-bookstore",
    "description": "Full-stack e-commerce platform with JWT auth, RBAC, cart, orders, reviews, and clean admin flows.",
    "image": "/assets/images/online-bookstore.svg",
    "alt": "Project cover for Online Bookstore application.",
    "category": "Full Stack",
    "stack": [
      "Angular",
      "Node.js",
      "Express",
      "MongoDB",
      "JWT"
    ],
    "status": "Production-ready demo",
    "demoUrl": "https://demo.example.com/bookstore",
    "demoLabel": "Open Online Bookstore live demo",
    "sourceUrl": "https://github.com/ahmedesamhasan/online-bookstore",
    "sourceLabel": "Open Online Bookstore source code on GitHub",
    "isActive": true
  },
  {
    "title": "Support Knowledge Base",
    "slug": "support-knowledge-base",
    "description": "Searchable FAQ and response template system built to help support teams answer faster with consistent wording.",
    "image": "/assets/images/support-knowledge-base.svg",
    "alt": "Project cover for Support Knowledge Base dashboard.",
    "category": "Productivity",
    "stack": [
      "JavaScript",
      "HTML",
      "CSS",
      "Search UI"
    ],
    "status": "Internal tool concept",
    "demoUrl": "https://demo.example.com/knowledge-base",
    "demoLabel": "Open Support Knowledge Base demo",
    "sourceUrl": "https://github.com/ahmedesamhasan/support-knowledge-base",
    "sourceLabel": "Open Support Knowledge Base source code on GitHub"
  },
  {
    "title": "Realtime Team Chat",
    "slug": "realtime-team-chat",
    "description": "Realtime messaging workspace with channels, online presence, and event-driven notifications.",
    "image": "/assets/images/realtime-team-chat.svg",
    "alt": "Project cover for Realtime Team Chat app.",
    "category": "Realtime",
    "stack": [
      "Socket.IO",
      "Node.js",
      "Redis",
      "Express"
    ],
    "status": "Scalable messaging demo",
    "demoUrl": "https://demo.example.com/realtime-chat",
    "demoLabel": "Open Realtime Team Chat demo",
    "sourceUrl": "https://github.com/ahmedesamhasan/realtime-team-chat",
    "sourceLabel": "Open Realtime Team Chat source code on GitHub"
  },
  {
    "title": "Analytics Admin Panel",
    "slug": "analytics-admin-panel",
    "description": "Operations dashboard for business metrics, quick filters, KPI cards, and conversion tracking.",
    "image": "/assets/images/analytics-admin-panel.svg",
    "alt": "Project cover for Analytics Admin Panel.",
    "category": "Dashboard",
    "stack": [
      "Bootstrap",
      "Chart UI",
      "REST API",
      "Accessibility"
    ],
    "status": "Frontend-first showcase",
    "demoUrl": "https://demo.example.com/analytics-panel",
    "demoLabel": "Open Analytics Admin Panel demo",
    "sourceUrl": "https://github.com/ahmedesamhasan/analytics-admin-panel",
    "sourceLabel": "Open Analytics Admin Panel source code on GitHub"
  },
  {
    "title": "Task Flow API",
    "slug": "task-flow-api",
    "description": "REST API for sprint planning, task ownership, status history, and permission-aware workflow actions.",
    "image": "/assets/images/task-flow-api.svg",
    "alt": "Project cover for Task Flow API service.",
    "category": "Backend",
    "stack": [
      "Node.js",
      "Express",
      "MongoDB",
      "Swagger"
    ],
    "status": "API architecture sample",
    "demoUrl": "https://demo.example.com/task-flow-api",
    "demoLabel": "Open Task Flow API docs",
    "sourceUrl": "https://github.com/ahmedesamhasan/task-flow-api",
    "sourceLabel": "Open Task Flow API source code on GitHub"
  },
  {
    "title": "AI Content Planner",
    "slug": "ai-content-planner",
    "description": "Content planning workspace for monthly calendars, campaign ideas, and draft generation across channels.",
    "image": "/assets/images/ai-content-planner.svg",
    "alt": "Project cover for AI Content Planner app.",
    "category": "AI Tooling",
    "stack": [
      "JavaScript",
      "Prompt Design",
      "Dashboard UI"
    ],
    "status": "Workflow prototype",
    "demoUrl": "https://demo.example.com/ai-content-planner",
    "demoLabel": "Open AI Content Planner demo",
    "sourceUrl": "https://github.com/ahmedesamhasan/ai-content-planner",
    "sourceLabel": "Open AI Content Planner source code on GitHub"
  }
];

const savedState = readGalleryState();

const themeManager = new ThemeManager({
  toggleButton: themeToggleElement,
  toggleValueElement: themeToggleValueElement,
  initialTheme: 'dark',
});

themeManager.onChange = (theme) => {
  writeGalleryState({
    ...readGalleryState(),
    theme,
  });
};

themeManager.init(savedState.theme);

const projectsGallery = new ExpandingCardsGallery({
  container: galleryElement,
  activeNameElement: activeCardNameElement,
  filterListElement,
  feedbackElement: galleryFeedbackElement,
  searchInput: searchInputElement,
  resultsCountElement,
  resetButton: resetControlsButton,
  viewButtons: viewModeButtons,
  dataUrl: '/data/cards.json',
  fallbackData: fallbackProjects,
  initialState: savedState,
  labels: {
    item: 'project',
    emptySelection: 'No project selected',
    emptyResults: 'No projects found for the current filter and search.',
  },
  onStateChange: ({ category, search, card, view }) => {
    writeGalleryState({
      category,
      search,
      card,
      view,
      theme: themeManager.theme,
    });
  },
});

projectsGallery.init();


const navToggleElement = document.querySelector('#navToggle');
const siteNavElement = document.querySelector('#siteNav');
const navActionsElement = document.querySelector('.nav-actions');
const navLinks = document.querySelectorAll('.site-nav a');

const siteNavigation = new SiteNavigation({
  toggleButton: navToggleElement,
  navElement: siteNavElement,
  actionsElement: navActionsElement,
  navLinks,
});

siteNavigation.init();
