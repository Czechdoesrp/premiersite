import { stores, sealed } from '../lib/pages.mjs';

// Shows an approved page at /p/its-address
export default async (req, context) => {
  const { files, live } = stores(), slug = String(context.params.slug || '').replace(/\.html?$/i, '').toLowerCase();
  const now = /^[a-z0-9-]{1,60}$/.test(slug) && await live.get(slug, { type: 'json' }), html = now && await files.get(now.id, { type: 'text' });
  return html ? sealed(html) : new Response('<!DOCTYPE html><title>Page not found</title><p style="font:18px system-ui;padding:40px">This page is not on the site. <a href="/">Go to the store page</a></p>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
};
export const config = { path: '/p/:slug', method: 'GET' };
