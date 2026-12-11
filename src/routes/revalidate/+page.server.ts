import { randomUUID } from 'node:crypto';
import type { PageServerLoad } from './$types';

export const config = {
  isr: {
    expiration: 60,
    swr: 120,
    tags: ['revalidate-demo', 'rev-shared', 'rev-hub'],
  },
};

export const load: PageServerLoad = ({ setHeaders }) => {
  setHeaders({
    'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
  });

  return {
    generatedAt: new Date().toISOString(),
    generationId: randomUUID().slice(0, 8),
    ttlSeconds: 60,
    swrSeconds: 120,
    tag: 'revalidate-demo, rev-shared, rev-hub',
  };
};
