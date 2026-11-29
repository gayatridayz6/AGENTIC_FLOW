/**
 * Minimal client-side navigation to fixed internal routes only
 * (no user-supplied targets, so no open redirects).
 */
export const ROUTES = Object.freeze({ HOME: '/', CHECKOUT: '/checkout' });

const NAV_EVENT = 'kidscart:navigate';
const KNOWN_PATHS = Object.values(ROUTES);

/** Unknown paths fall back to the product list. */
export function resolveRoute(pathname) {
  return KNOWN_PATHS.includes(pathname) ? pathname : ROUTES.HOME;
}

export function navigateTo(path) {
  const target = resolveRoute(path);
  try {
    window.history.pushState({}, '', target);
  } catch (error) {
    // History API unavailable; the event below still updates the view.
  }
  window.dispatchEvent(new Event(NAV_EVENT));
}

/** Subscribe to route changes (back/forward and navigateTo). Returns unsubscribe. */
export function subscribeToRoute(listener) {
  window.addEventListener('popstate', listener);
  window.addEventListener(NAV_EVENT, listener);
  return () => {
    window.removeEventListener('popstate', listener);
    window.removeEventListener(NAV_EVENT, listener);
  };
}

export function currentRoute() {
  return resolveRoute(window.location.pathname);
}
