import { getStore } from '@netlify/blobs';
import { isAdmin } from '../lib/auth.mjs';

export default async (req) => {
  const store = getStore({ name: 'texas-city-page', consistency: 'strong' });
  const saved = await store.get('content', { type: 'json' });
  const none = { 'cache-control': 'no-store' };
  if (req.method === 'GET') {
    if (!saved) return new Response(null, { status: 204, headers: none });
    const prizes = saved.content.game?.prizes;
    if (Array.isArray(prizes) && saved.content.game.showOdds !== 'yes' && !isAdmin(req)) prizes.forEach(p => { p.odds = ''; }); // only admin sees the chances
    return Response.json(saved.content, { headers: { ...none, 'x-rev': saved.rev } });
  }
  if (!isAdmin(req)) return new Response('Admin login needed', { status: 403 });
  if ((req.headers.get('x-rev') || '') !== (saved?.rev || '')) return new Response('Changed by someone else', { status: 409 });
  let content;
  try { content = await req.json(); } catch { return new Response('Bad content', { status: 400 }); }
  if (!content?.store || !Array.isArray(content.order)) return new Response('Bad content', { status: 400 });
  const rev = crypto.randomUUID();
  await store.setJSON('content', { rev, content });
  return Response.json({ rev });
};
export const config = { path: '/api/content', method: ['GET', 'PUT'] };
