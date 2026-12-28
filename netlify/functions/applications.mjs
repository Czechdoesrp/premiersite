import { getStore } from '@netlify/blobs';
import { isAdmin, sameSite } from '../lib/auth.mjs';

// Anyone who can log in to the site may send an application. Only admin may read, mark or delete them.
const NEED = ['store', 'firstName', 'lastName', 'cell', 'email', 'street', 'city', 'state', 'zip', 'renterOver18'];
const MAY = ['language', 'sex', 'birthDate', 'employer', 'employerPhone', 'jobTitle', 'takeHomePay', 'employmentLength', 'payDay', 'coFirstName', 'coLastName', 'coRenterOver18',
  ...[1, 2, 3, 4, 5, 6].flatMap(n => [`ref${n}Name`, `ref${n}Phone`, `ref${n}Relationship`])];
const none = { 'cache-control': 'no-store' };

export default async (req, context) => {
  const store = getStore({ name: 'texas-city-applications', consistency: 'strong' });
  const id = context.params.id;
  if (req.method === 'POST' && !id) {
    if (!sameSite(req)) return new Response('Not allowed', { status: 403 });
    let body; try { body = await req.json(); } catch { body = null; }
    if (!body || typeof body !== 'object') return new Response('Bad form', { status: 400 });
    const data = {};
    for (const k of [...NEED, ...MAY]) if (typeof body[k] === 'string' && body[k].trim()) data[k] = body[k].trim().slice(0, 120);
    const missing = NEED.filter(k => !data[k]);
    if (missing.length) return Response.json({ missing }, { status: 400 });
    const at = new Date().toISOString(), key = at.replace(/\D/g, '') + '-' + crypto.randomUUID();
    await store.setJSON(key, { id: key, at, read: false, data });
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
  if (req.method === 'PATCH') { await store.setJSON(id, { ...one, read: true }); return Response.json({ ok: true }); }
  if (req.method === 'DELETE') { await store.delete(id); return Response.json({ ok: true }); }
  return new Response('Not allowed', { status: 405 });
};
export const config = { path: ['/api/applications', '/api/applications/:id'], method: ['GET', 'POST', 'PATCH', 'DELETE'] };
