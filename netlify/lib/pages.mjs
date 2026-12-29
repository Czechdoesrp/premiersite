import { getStore } from '@netlify/blobs';

const open = name => getStore({ name, consistency: 'strong' });
export const stores = () => ({ info: open('texas-city-pages'), files: open('texas-city-pages-files'), live: open('texas-city-pages-live') });

// Uploaded pages run in a sealed-off box: their code cannot reach the admin panel,
// the saved applications or anything else on this site.
export function sealed(html) {
  return new Response(html, { headers: {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer',
    'content-security-policy': "sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox; frame-ancestors 'self'"
  } });
}
