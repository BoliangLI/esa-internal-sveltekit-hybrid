import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params, locals, setHeaders }) => {
  if (params.book !== 'atlas' && params.book !== 'luna') error(404, 'Unknown book');
  setHeaders({ 'cache-control': 'private, no-store' });
  return { book: params.book, visit: locals.libraryVisit };
};
