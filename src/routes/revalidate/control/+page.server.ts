import { randomUUID } from 'node:crypto';
import type { PageServerLoad } from './$types';

export const config = {
  isr: {
    expiration: 60,
    swr: 120,
    tags: ['rev-control'],
  },
};

export const load: PageServerLoad = ({ setHeaders, url }) => {
  setHeaders({
    'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
  });

  const queryString = [...url.searchParams.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('&');

  return {
    slug: 'control',
    declarationMode: 'export const config = { isr }',
    generatedAt: new Date().toISOString(),
    generationId: randomUUID().slice(0, 8),
    queryString,
    tags: ['rev-control'],
  };
};
