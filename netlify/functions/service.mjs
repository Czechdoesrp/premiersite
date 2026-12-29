import { inbox } from '../lib/inbox.mjs';

export default inbox({
  name: 'texas-city-service',
  need: ['name', 'phone', 'street', 'city', 'zip', 'item', 'problem', 'details'],
  may: ['language', 'email', 'bestTime'],
  long: { details: 1000 }, photos: 3, statuses: ['New', 'Scheduled', 'Done']
});
export const config = { path: ['/api/service', '/api/service/:id', '/api/service/:id/:n'], method: ['GET', 'POST', 'PATCH', 'DELETE'] };
