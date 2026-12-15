import { revalidateByPath, revalidateByTag } from '@alicloud-esa/functions';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
  const body = await request.json().catch(() => null);
  if (body?.mode !== 'path' && body?.mode !== 'tag') {
    return Response.json({ error: 'Expected path or tag' }, { status: 400 });
  }
  const result = body.mode === 'path'
    ? await revalidateByPath('/revalidate')
    : await revalidateByTag('revalidate-demo');
  return Response.json({ ok: true, result }, { headers: { 'Cache-Control': 'private, no-store' } });
};
