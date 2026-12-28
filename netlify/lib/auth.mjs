// True unless the request came from a page on another website.
export function sameSite(req) {
  const origin = req.headers.get('origin');
  try { return !origin || new URL(origin).host === new URL(req.url).host; } catch { return false; }
}
// Only the admin login may save. This is checked here as well as in lock.js.
export function isAdmin(req) {
  const pw = Netlify.env.get('ADMIN_PASSWORD');
  return !!pw && sameSite(req) && req.headers.get('authorization') === 'Basic ' + Buffer.from('admin:' + pw, 'utf8').toString('base64');
}
