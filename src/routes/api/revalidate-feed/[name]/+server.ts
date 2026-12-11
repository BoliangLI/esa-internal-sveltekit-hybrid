import { randomUUID } from 'node:crypto';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const FEED_TAGS: Record<string, string[]> = {
  catalog: ['rev-shared', 'rev-group-a', 'rev-data'],
  pricing: ['rev-shared', 'rev-group-b', 'rev-data'],
  query: ['rev-shared', 'rev-qs', 'rev-data'],
  control: ['rev-control'],
};

export const GET: RequestHandler = ({ params, url }) => {
  const name = params.name || '';
  const tags = FEED_TAGS[name];
  if (!tags) {
    return json(
      { error: `Unknown feed: ${name}` },
      { status: 404, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }

  const query = Object.fromEntries(url.searchParams.entries());
  return json(
    {
      feed: name,
      generationId: randomUUID().slice(0, 8),
      generatedAt: new Date().toISOString(),
      query,
      tags,
    },
    {
      headers: {
        'CDN-Cache-Control': 'public, max-age=60, stale-while-revalidate=120',
        'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=120',
        'Cache-Tag': tags.join(', '),
      },
    }
  );
};
