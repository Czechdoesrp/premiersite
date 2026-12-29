import { inbox } from '../lib/inbox.mjs';

export default inbox({
  name: 'texas-city-applications',
  need: ['store', 'firstName', 'lastName', 'cell', 'email', 'street', 'city', 'state', 'zip', 'renterOver18'],
  may: ['language', 'sex', 'birthDate', 'employer', 'employerPhone', 'jobTitle', 'takeHomePay', 'employmentLength', 'payDay', 'coFirstName', 'coLastName', 'coRenterOver18',
    ...[1, 2, 3, 4, 5, 6].flatMap(n => [`ref${n}Name`, `ref${n}Phone`, `ref${n}Relationship`])]
});
export const config = { path: ['/api/applications', '/api/applications/:id'], method: ['GET', 'POST', 'PATCH', 'DELETE'] };
