// Asks for a username and password before showing anything on this site.
export default async (req, context) => {
  const ok = [['admin', Netlify.env.get('ADMIN_PASSWORD')], ['viewer', Netlify.env.get('VIEWER_PASSWORD')]]
    .filter(([, p]) => p).map(([n, p]) => n + ':' + p);
  if (!ok.length) return new Response('Set ADMIN_PASSWORD in Netlify, then redeploy.', { status: 503 });
  let given = '';
  try {
    const [type, value] = (req.headers.get('authorization') || '').split(' ');
    if (type.toLowerCase() === 'basic') given = new TextDecoder().decode(Uint8Array.from(atob(value), c => c.charCodeAt(0)));
  } catch { /* unreadable login: treated as wrong */ }
  if (ok.includes(given)) return context.next();
  return new Response('Login required', { status: 401, headers: { 'www-authenticate': 'Basic realm="Texas City draft", charset="UTF-8"', 'cache-control': 'no-store' } });
};
export const config = { path: '/*' };
