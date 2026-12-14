import { useEffect, useState } from 'react';

export const ROUTES = {
  today: '/',
  learn: '/learn',
  path: '/path',
  practice: '/practice',
  decks: '/decks',
  build: '/build',
  progress: '/progress',
  reset: '/reset',
  settings: '/settings'
} as const;

export type RouteName = keyof typeof ROUTES | 'notfound';

export interface Route {
  name: RouteName;
  /** Path without the query string. */
  path: string;
  /** Hash path plus query string. Used as a change key. */
  href: string;
  deckId?: string;
  conceptIndex?: number;
  tab?: 'quiz' | 'feynman';
  /** The calm, one-sentence version of a Learn card. */
  view?: 'breath';
}

export interface RouteOptions {
  deckId?: string;
  conceptIndex?: number;
  tab?: 'quiz' | 'feynman';
  view?: 'breath';
}

const LABELS: Record<RouteName, string> = {
  today: 'Today',
  learn: 'Learn',
  path: 'Path',
  practice: 'Practice',
  decks: 'Decks',
  build: 'Build a deck',
  progress: 'Progress',
  reset: 'Reset',
  settings: 'Settings',
  notfound: 'Not found'
};

const NAMES: Record<string, RouteName> = {
  learn: 'learn',
  path: 'path',
  practice: 'practice',
  decks: 'decks',
  build: 'build',
  progress: 'progress',
  reset: 'reset',
  settings: 'settings'
};

export function routeLabel(name: RouteName) {
  return LABELS[name];
}

export function parseRoute(rawHash: string): Route {
  const raw = (rawHash || '').replace(/^#/, '') || '/';
  const [rawPath, query = ''] = raw.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const href = query ? `${path}?${query}` : path;
  const segments = path.split('/').filter(Boolean).map((segment) => decodeURIComponent(segment));
  const params = new URLSearchParams(query);
  const tabValue = params.get('tab');
  const tab = tabValue === 'quiz' || tabValue === 'feynman' ? tabValue : undefined;
  const view = params.get('view') === 'breath' ? 'breath' : undefined;

  if (!segments.length) return { name: 'today', path, href };

  const name = NAMES[segments[0]];
  if (!name) return { name: 'notfound', path, href };

  if (name === 'learn') {
    const index = Number(segments[2]);
    return {
      name,
      path,
      href,
      deckId: segments[1],
      conceptIndex: segments[2] !== undefined && Number.isInteger(index) && index >= 0 ? index : undefined,
      tab,
      view
    };
  }
  if (name === 'path' || name === 'practice') {
    return { name, path, href, deckId: segments[1], tab, view };
  }
  return { name, path, href, tab, view };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export function hrefFor(name: Exclude<RouteName, 'notfound'>, options: RouteOptions = {}): string {
  let path = ROUTES[name];
  if (name === 'learn' && options.deckId) {
    path += `/${encodeURIComponent(options.deckId)}`;
    if (typeof options.conceptIndex === 'number') path += `/${options.conceptIndex}`;
  } else if ((name === 'path' || name === 'practice') && options.deckId) {
    path += `/${encodeURIComponent(options.deckId)}`;
  }
  const params = new URLSearchParams();
  if (options.tab) params.set('tab', options.tab);
  if (options.view) params.set('view', options.view);
  const query = params.toString();
  if (query) path += `?${query}`;
  return `#${path}`;
}

export function navigate(name: Exclude<RouteName, 'notfound'>, options: RouteOptions = {}) {
  const next = hrefFor(name, options);
  if (window.location.hash === next) return;
  window.location.hash = next;
}
