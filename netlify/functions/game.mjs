import { createHash, randomInt, randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { isAdmin, sameSite } from '../lib/auth.mjs';
import { inbox } from '../lib/inbox.mjs';
import { PRIZES, draw, currentPromo } from '../lib/prizes.mjs';

// A player sends a name and phone number. The prize is picked here, not in the browser.
const NAME = 'texas-city-game-plays', STATUS = ['Not used', 'Used'];
const box = inbox({ name: NAME, need: [], may: [], statuses: STATUS });
const open = name => getStore({ name, consistency: 'strong' });
const say = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const same = v => v.toLowerCase().replace(/\s+/g, ' ').trim();
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function period(rule, day, promo) { // how often one phone number may play
  if (rule === 'Once a day') return day;
  if (rule === 'Once a month') return day.slice(0, 7);
  if (rule === 'Once a week') { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return 'week-' + d.toISOString().slice(0, 10); }
  return promo._id === 'm1' ? 'once' : 'promo-' + promo._id; // once per promotion
}

export default async (req, context) => {
  const id = context.params.id, locks = open(NAME + '-phones');
  if (req.method === 'DELETE' && id && isAdmin(req)) { // deleting an entry lets that phone number play again
    const old = await open(NAME).get(id, { type: 'json' });
    if (old?.lock) await locks.delete(old.lock);
  }
  if (req.method !== 'POST') return box(req, context);
  if (id || !sameSite(req)) return say({ error: 'no' }, 403);

  const b = await req.json().catch(() => null), name = typeof b?.name === 'string' ? b.name.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
  let phone = typeof b?.phone === 'string' ? b.phone.replace(/\D/g, '') : '';
  if (phone.length === 11 && phone[0] === '1') phone = phone.slice(1);
  if (name.length < 2) return say({ error: 'name' }, 400);
  if (!/^[2-9]\d{9}$/.test(phone)) return say({ error: 'phone' }, 400);

  const content = (await open('texas-city-page').get('content', { type: 'json' }))?.content, game = content?.game || {}, spot = content?.order?.find(o => o.id === 'game');
  const now = new Date(), day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(now);
  if (spot && (!spot.on || (spot.start && spot.start > day) || (spot.end && spot.end < day))) return say({ error: 'closed' }, 403);

  const promo = currentPromo(game.promos, day), plays = open(NAME), lock = createHash('sha256').update(phone).digest('hex') + '-' + period(game.again, day, promo), key = now.toISOString().replace(/\D/g, '') + '-' + randomUUID();
  const first = await locks.setJSON(lock, { id: key }, { onlyIfNew: true });
  if (first?.modified === false) {
    const old = await plays.get((await locks.get(lock, { type: 'json' }))?.id || '-', { type: 'json' });
    if (!old) return say({ error: 'busy' }, 409);
    if (same(old.data.name) !== same(name)) return say({ error: 'played' }, 409);
    return say({ prize: old.data.prize, code: old.data.code, again: true });
  }
  try {
    const prize = draw(game.prizes) || draw(PRIZES), code = 'TC-' + Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    const played = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' }).format(now);
    const data = { name, phone: phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3'), prize: prize.title.trim(), code, played, promo: String(promo.name || '').slice(0, 80), language: b.language === 'Spanish' ? 'Spanish' : 'English' };
    await plays.setJSON(key, { id: key, at: now.toISOString(), read: false, status: STATUS[0], photos: 0, lock, data });
    return say({ prize: data.prize, code }, 201);
  } catch (e) { await locks.delete(lock); throw e; }
};
export const config = { path: ['/api/game', '/api/game/:id'], method: ['GET', 'POST', 'PATCH', 'DELETE'] };
