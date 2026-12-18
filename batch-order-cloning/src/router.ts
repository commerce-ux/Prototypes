import { useEffect, useState } from 'react';

export type Route =
  | { name: 'quotes' }
  | { name: 'quote'; id: string }
  | { name: 'batch'; id: string }
  | { name: 'orders' }
  | { name: 'order'; id: string };

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'quotes' && parts[1] && parts[2] === 'clones') return { name: 'batch', id: parts[1] };
  if (parts[0] === 'quotes' && parts[1]) return { name: 'quote', id: parts[1] };
  if (parts[0] === 'orders' && parts[1]) return { name: 'order', id: parts[1] };
  if (parts[0] === 'orders') return { name: 'orders' };
  return { name: 'quotes' };
}

export const href = {
  quotes: () => '#/quotes',
  quote: (id: string) => `#/quotes/${id}`,
  batch: (mainQuoteId: string) => `#/quotes/${mainQuoteId}/clones`,
  orders: () => '#/orders',
  order: (id: string) => `#/orders/${id}`,
};

export function navigate(to: string) {
  window.location.hash = to;
  window.scrollTo({ top: 0 });
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

/** Current route, for links that only trigger an action (keeps the page where it is). */
export const here = () => window.location.hash || href.quotes();
