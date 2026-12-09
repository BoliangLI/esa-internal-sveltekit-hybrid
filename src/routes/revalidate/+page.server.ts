import { randomUUID } from 'node:crypto';
import type { PageServerLoad } from './$types';

export const config = {
  isr: {
    expiration: 60,
    swr: 120,
    tags: ['revalidate-demo'],
  },
};

export const load: PageServerLoad = ({ setHeaders }) => {
  // Override SvelteKit's default `private, no-store` on `/__data.json` so both
  // `/revalidate` HTML and `/revalidate/__data.json` are co-cached and co-invalidated in PCG L2.
  setHeaders({
    'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
  });

  return {
    generatedAt: new Date().toISOString(),
    generationId: randomUUID().slice(0, 8),
    ttlSeconds: 60,
    swrSeconds: 120,
    tag: 'revalidate-demo',
  };
};
