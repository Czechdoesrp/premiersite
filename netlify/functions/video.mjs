import { getStore } from '@netlify/blobs';
import { isAdmin } from '../lib/auth.mjs';

// Videos are stored in pieces, because Netlify limits the size of a single upload or reply.
const TYPES = ['video/mp4', 'video/webm', 'video/quicktime'], MAX = 200 * 1024 * 1024, PART = 3 * 1024 * 1024;

export default async (req, context) => {
  const store = getStore({ name: 'texas-city-videos', consistency: 'strong' });
  const { id, n } = context.params;
  if (req.method !== 'GET' && !isAdmin(req)) return new Response('Admin login needed', { status: 403 });
  if (req.method === 'POST' && !id) {
    const { type, size, part } = await req.json().catch(() => ({}));
    if (!TYPES.includes(type) || !Number.isInteger(size) || size < 1 || size > MAX || part !== PART) return new Response('Use an MP4, WebM or MOV up to 200 MB', { status: 415 });
    const key = crypto.randomUUID();
    await store.setJSON(key + '/info', { type, size });
    return Response.json({ id: key });
  }
  const info = id && await store.get(id + '/info', { type: 'json' });
  if (!info) return new Response('Not found', { status: 404 });
  const count = Math.ceil(info.size / PART);
  if (req.method === 'PUT') {
    const i = Number(n), bytes = await req.arrayBuffer();
    if (!Number.isInteger(i) || i < 0 || i >= count || bytes.byteLength !== Math.min(PART, info.size - i * PART)) return new Response('Bad piece', { status: 400 });
    await store.set(`${id}/${i}`, bytes);
    return Response.json({ ok: true });
  }
  if (req.method !== 'GET' || n) return new Response('Not allowed', { status: 405 });
  const headers = { 'content-type': info.type, 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' };
  const piece = i => store.get(`${id}/${i}`, { type: 'arrayBuffer' });
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) {
    let i = 0;
    return new Response(new ReadableStream({ async pull(c) { if (i >= count) return c.close(); const b = await piece(i++); if (!b) return c.error(new Error('Missing piece')); c.enqueue(new Uint8Array(b)); } }), { headers });
  }
  const from = m[1] ? +m[1] : Math.max(0, info.size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], info.size - 1) : info.size - 1;
  if (from > to || from >= info.size) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${info.size}` } });
  const i = Math.floor(from / PART), bytes = await piece(i);
  if (!bytes) return new Response('Not found', { status: 404 });
  const end = Math.min(to, (i + 1) * PART - 1); // the browser asks again for the next piece
  return new Response(bytes.slice(from - i * PART, end - i * PART + 1), { status: 206, headers: { ...headers, 'content-range': `bytes ${from}-${end}/${info.size}` } });
};
export const config = { path: ['/api/video', '/api/video/:id', '/api/video/:id/:n'], method: ['GET', 'POST', 'PUT'] };
