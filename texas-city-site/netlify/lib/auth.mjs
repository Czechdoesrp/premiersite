// Only the admin login may save. This is checked here as well as in lock.js.
export function isAdmin(req) {
  const pw = Netlify.env.get('ADMIN_PASSWORD');
  const origin = req.headers.get('origin');
  if (!pw || (origin && new URL(origin).host !== new URL(req.url).host)) return false;
  return req.headers.get('authorization') === 'Basic ' + Buffer.from('admin:' + pw, 'utf8').toString('base64');
}
