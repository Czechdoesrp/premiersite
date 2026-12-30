import { randomInt } from 'node:crypto';

// Used until the admin saves different prizes. "odds" is the N in "1 in N". Blank means everyone else.
export const PRIZES = [
  { title: '$100 off the cash price on a new rental agreement', odds: '100' },
  { title: '$50 off your first month', odds: '50' },
  { title: '$25 off your down payment', odds: '' }
];

// Picks one prize. Each prize with odds gets its own 1 in N share; the blank one gets everything left over.
export function draw(prizes, roll = randomInt(0, 1_000_000_000) / 1_000_000_000) {
  const list = (Array.isArray(prizes) ? prizes : []).filter(p => typeof p?.title === 'string' && p.title.trim());
  if (!list.length) return null;
  const odds = p => { const n = Number(p.odds); return n >= 1 ? n : 0; }, rest = list.find(p => !odds(p)) || list[list.length - 1];
  let top = 0;
  for (const p of list) { if (p === rest) continue; top += 1 / odds(p); if (roll < top) return p; }
  return rest;
}

// Each promotion lets every phone number play again. The newest one that has started is the current one.
export const PROMOS = [{ _id: 'm1', name: 'December 2026', start: '' }, { _id: 'm2', name: 'January 2027', start: '2027-01-01' }];
export function currentPromo(promos, day) {
  const list = Array.isArray(promos) && promos.length ? promos : PROMOS;
  return list.reduce((best, p) => (p.start || '') <= day && (!best || (p.start || '') >= (best.start || '')) ? p : best, null) || list[0];
}
