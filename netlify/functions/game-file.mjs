import { randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { isAdmin } from '../lib/auth.mjs';
import { sealed } from '../lib/pages.mjs';

// Holds a game file the admin uploaded. It runs sealed off from the rest of the site.
export default async (req, context) => {
  const store = getStore({ name: 'texas-city-game-files', consistency: 'strong' }), { id } = context.params;
  if (req.method === 'GET') { const html = id && await store.get(id, { type: 'text' }); return html ? sealed(html) : new Response('Not found', { status: 404 }); }
  if (id || !isAdmin(req)) return new Response('Admin login needed', { status: 403 });
  const html = await req.text();
  if (Buffer.byteLength(html) > 4_000_000) return new Response('Too large', { status: 413 });
  if (!/<[a-z!]/i.test(html)) return new Response('Not a web page', { status: 400 });
  const key = randomUUID(); await store.set(key, html);
  return Response.json({ url: '/api/game-file/' + key });
};
export const config = { path: ['/api/game-file', '/api/game-file/:id'], method: ['GET', 'POST'] };
