export function readGalleryState() {
  const currentUrl = new URL(window.location.href);

  return {
    category: currentUrl.searchParams.get('category') || 'All',
    search: currentUrl.searchParams.get('q') || '',
    theme: currentUrl.searchParams.get('theme') || '',
    card: currentUrl.searchParams.get('card') || '',
    view: currentUrl.searchParams.get('view') || 'expand',
  };
}

export function writeGalleryState({ category, search, theme, card, view }) {
  const nextUrl = new URL(window.location.href);

  setOrDelete(nextUrl, 'category', category && category !== 'All' ? category : '');
  setOrDelete(nextUrl, 'q', search);
  setOrDelete(nextUrl, 'theme', theme && theme !== 'dark' ? theme : '');
  setOrDelete(nextUrl, 'card', card);
  setOrDelete(nextUrl, 'view', view && view !== 'expand' ? view : '');

  window.history.replaceState({}, '', nextUrl);
}

function setOrDelete(url, key, value) {
  if (value) {
    url.searchParams.set(key, value);
    return;
  }

  url.searchParams.delete(key);
}
