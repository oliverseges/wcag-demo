export const events = Object.freeze([
  { id: 'paper-workshop', key: 'paper', category: 'workshop', start: '2027-06-12T13:00:00Z', minutes: 120, price: 1800, art: 'paper' },
  { id: 'common-threads', key: 'threads', category: 'exhibition', start: '2027-06-10T09:00:00Z', minutes: 60, price: 0, art: 'threads' },
  { id: 'after-hours', key: 'talk', category: 'talk', start: '2027-06-18T17:30:00Z', minutes: 90, price: 600, art: 'talk' }
].map(Object.freeze));

export function findEvent(id) {
  const event = events.find(candidate => candidate.id === id);
  if (!event) throw new RangeError(`Unknown event: ${id}`);
  return event;
}
