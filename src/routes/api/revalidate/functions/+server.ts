import { json } from '@sveltejs/kit';
import { revalidateByPath, revalidateByTag } from '@alicloud-esa/functions';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
  const body = (await request.json().catch(() => ({}))) as {
    mode?: 'tag' | 'path';
    tag?: string;
    path?: string;
  };

  const mode = body.mode ?? 'tag';
  const tag = (body.tag || 'revalidate-demo').trim();
  const targetPath = (body.path || '/revalidate').trim();

  const result =
    mode === 'path' ? await revalidateByPath(targetPath) : await revalidateByTag(tag);

  return json(
    {
      ok: true,
      method: '@alicloud-esa/functions',
      mode,
      target: mode === 'path' ? targetPath : tag,
      result,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    }
  );
};
