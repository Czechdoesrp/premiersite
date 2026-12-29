import { isAdmin, sameSite } from '../lib/auth.mjs';
import { stores, sealed } from '../lib/pages.mjs';

// Anyone who can log in may send a page and see its status. Only admin may publish, turn down or delete.
const MAX = 4_000_000, SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const no = (text, status) => new Response(text, { status, headers: { 'cache-control': 'no-store' } });
const word = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';

export default async (req, context) => {
  const { info, files, live } = stores(), { id, part } = context.params;
  if (req.method === 'GET' && !id) {
    const { blobs } = await info.list();
    const all = (await Promise.all(blobs.map(b => info.get(b.key, { type: 'json' })))).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
    return Response.json({ admin: isAdmin(req), pages: all }, { headers: { 'cache-control': 'no-store' } });
  }
  if (req.method === 'POST' && !id) {
    if (!sameSite(req)) return no('Not allowed', 403);
    const b = await req.json().catch(() => null);
    const page = { title: word(b?.title, 80), slug: word(b?.slug, 60), from: word(b?.from, 80), note: word(b?.note, 500) }, html = typeof b?.html === 'string' ? b.html : '';
    if (!page.title || !page.from || !SLUG.test(page.slug) || !/<[a-z!]/i.test(html)) return no('Something is missing', 400);
    if (Buffer.byteLength(html) > MAX) return no('Too large', 413);
    const at = new Date().toISOString(), key = at.replace(/\D/g, '') + '-' + crypto.randomUUID();
    await files.set(key, html);
    await info.setJSON(key, { id: key, at, status: 'Waiting', size: Buffer.byteLength(html), ...page });
    return Response.json({ ok: true }, { status: 201 });
  }
  const page = id && await info.get(id, { type: 'json' });
  if (!page) return no('Not found', 404);
  if (req.method === 'GET' && part === 'html') { const html = await files.get(id, { type: 'text' }); return html == null ? no('Not found', 404) : sealed(html); }
  if (part || !isAdmin(req)) return no('Admin login needed', 403);

  const current = await live.get(page.slug, { type: 'json' });
  if (req.method === 'PATCH') {
    const b = await req.json().catch(() => ({})), decided = new Date().toISOString();
    if (b.action === 'publish') {
      if (current && current.id !== id) { const old = await info.get(current.id, { type: 'json' }); if (old) await info.setJSON(old.id, { ...old, status: 'Replaced', decided }); }
      await live.setJSON(page.slug, { id });
      await info.setJSON(id, { ...page, status: 'Published', reason: '', decided });
    } else if (b.action === 'reject' || b.action === 'unpublish') {
      if (current?.id === id) await live.delete(page.slug);
      await info.setJSON(id, { ...page, status: b.action === 'reject' ? 'Not approved' : 'Taken down', reason: word(b.reason, 500), decided });
    } else return no('Bad request', 400);
    return Response.json({ ok: true });
  }
  if (req.method === 'DELETE') {
    if (current?.id === id) await live.delete(page.slug);
    await info.delete(id); await files.delete(id);
    return Response.json({ ok: true });
  }
  return no('Not allowed', 405);
};
export const config = { path: ['/api/pages', '/api/pages/:id', '/api/pages/:id/:part'], method: ['GET', 'POST', 'PATCH', 'DELETE'] };
