import { getStore } from '@netlify/blobs';
import { isAdmin, sameSite } from './auth.mjs';

// Saves a form for the admin panel. Anyone who can log in to the site may send one.
// Only admin may read, update or delete them.
const none = { 'cache-control': 'no-store' };
const PHOTO = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/;

export function inbox({ name, need, may, long = {}, photos = 0, statuses = [] }) {
  return async (req, context) => {
    const store = getStore({ name, consistency: 'strong' }), pics = photos ? getStore({ name: name + '-photos', consistency: 'strong' }) : null;
    const { id, n } = context.params;
    if (req.method === 'POST' && !id) {
      if (!sameSite(req)) return new Response('Not allowed', { status: 403 });
      let body; try { body = await req.json(); } catch { body = null; }
      if (!body || typeof body !== 'object') return new Response('Bad form', { status: 400 });
      const data = {};
      for (const k of [...need, ...may]) if (typeof body[k] === 'string' && body[k].trim()) data[k] = body[k].trim().slice(0, long[k] || 120);
      const missing = need.filter(k => !data[k]);
      if (missing.length) return Response.json({ missing }, { status: 400 });
      const files = [];
      for (const p of photos && Array.isArray(body.photos) ? body.photos : []) {
        const m = typeof p === 'string' && p.length < 2_500_000 && PHOTO.exec(p), b = m && Buffer.from(m[1], 'base64');
        if (!b || b[0] !== 0xff || b[1] !== 0xd8 || files.length >= photos) return new Response('Bad photo', { status: 400 });
        files.push(b);
      }
      const at = new Date().toISOString(), key = at.replace(/\D/g, '') + '-' + crypto.randomUUID();
      for (const [i, b] of files.entries()) await pics.set(`${key}-${i}`, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
      await store.setJSON(key, { id: key, at, read: false, status: statuses[0], photos: files.length, data });
      return Response.json({ ok: true }, { status: 201 });
    }
    if (!isAdmin(req)) return new Response('Admin login needed', { status: 403, headers: none });
    if (!id && req.method === 'GET') {
      const { blobs } = await store.list();
      const all = await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' })));
      return Response.json(all.filter(Boolean).sort((a, b) => b.at.localeCompare(a.at)), { headers: none });
    }
    const one = id && await store.get(id, { type: 'json' });
    if (!one) return new Response('Not found', { status: 404 });
    if (req.method === 'GET' && n !== undefined && pics) {
      const b = /^\d$/.test(n) && await pics.get(`${id}-${n}`, { type: 'arrayBuffer' });
      return b ? new Response(b, { headers: { ...none, 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff' } }) : new Response('Not found', { status: 404 });
    }
    if (req.method === 'PATCH') {
      const { status } = await req.json().catch(() => ({}));
      if (status !== undefined && !statuses.includes(status)) return new Response('Bad status', { status: 400 });
      await store.setJSON(id, { ...one, read: true, status: status ?? one.status });
      return Response.json({ ok: true });
    }
    if (req.method === 'DELETE') {
      for (let i = 0; i < (one.photos || 0); i++) await pics.delete(`${id}-${i}`);
      await store.delete(id);
      return Response.json({ ok: true });
    }
    return new Response('Not allowed', { status: 405 });
  };
}
