import { randomUUID } from 'node:crypto';
import type { PageServerLoad } from './$types';

export const config = {
  isr: { expiration: 60, swr: 120, tags: ['revalidate-control'] },
};

export const load: PageServerLoad = ({ setHeaders }) => {
  // Apply the same policy to HTML and SvelteKit's navigation data.
  setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120' });
  return { generationId: randomUUID().slice(0, 8) };
};
