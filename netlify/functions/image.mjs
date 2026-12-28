import { getStore } from '@netlify/blobs';
import { isAdmin } from '../lib/auth.mjs';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export default async (req, context) => {
  const store = getStore({ name: 'texas-city-images', consistency: 'strong' });
  if (req.method === 'GET') {
    const hit = context.params.id && await store.getWithMetadata(context.params.id, { type: 'arrayBuffer' });
    if (!hit) return new Response('Not found', { status: 404 });
    return new Response(hit.data, { headers: { 'content-type': hit.metadata.type, 'x-content-type-options': 'nosniff', 'cache-control': 'private, max-age=86400' } });
  }
  if (!isAdmin(req)) return new Response('Admin login needed', { status: 403 });
  const type = req.headers.get('content-type');
  if (!TYPES.includes(type)) return new Response('Use a JPG, PNG or WebP picture', { status: 415 });
  const id = crypto.randomUUID();
  await store.set(id, await req.arrayBuffer(), { metadata: { type } });
  return Response.json({ url: '/api/image/' + id });
};
export const config = { path: ['/api/image', '/api/image/:id'], method: ['GET', 'POST'] };
