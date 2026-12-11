import { randomUUID } from 'node:crypto';
import type { PageServerLoad } from './$types';

// Intentionally no `export const config = { isr }`:
// Caching for `/revalidate/beta` is declared in `vite.config.ts` via `adapter: esa({ isr.routes })`.
export const load: PageServerLoad = ({ setHeaders, url }) => {
  setHeaders({
    'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
  });

  const queryString = [...url.searchParams.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('&');

  return {
    slug: 'beta',
    declarationMode: 'esa({ isr.routes })',
    generatedAt: new Date().toISOString(),
    generationId: randomUUID().slice(0, 8),
    queryString,
    tags: ['rev-shared', 'rev-group-b', 'rev-item-beta'],
  };
};
