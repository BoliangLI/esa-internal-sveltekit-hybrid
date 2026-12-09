import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
  if (!event.url.pathname.startsWith('/library/')) return resolve(event);
  const visit = crypto.randomUUID();
  event.locals.libraryVisit = visit;
  const response = await resolve(event);
  response.headers.set('x-sveltekit-visit', visit);
  return response;
};
