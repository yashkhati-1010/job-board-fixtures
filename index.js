const roles = ['Design trainee', 'Operations intern', 'Junior analyst', 'Lab assistant'];
const scenarios = ['normal', 'duplicate', 'expired', 'missing', 'mixed'];

export function generate({ count = 12, seed = 1, scenario = 'normal' } = {}) {
  if (!Number.isInteger(count) || count < 1 || count > 10000)
    throw new RangeError('count must be an integer from 1 to 10000');
  if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295)
    throw new RangeError('seed must be an unsigned 32-bit integer');
  if (!scenarios.includes(scenario))
    throw new Error('scenario must be ' + scenarios.join(', '));

  let state = seed;
  function pick(values) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return values[Math.floor(state / 4294967296 * values.length)];
  }

  const listings = [];
  for (let i = 0; i < count; i++) {
    const id = 'fixture-' + (i + 1);
    const title = pick(roles);
    const kind = scenario === 'mixed' ? scenarios[i % 4] : scenario;
    const item = {
      id, title, employer: 'Sample organization ' + pick([1, 2, 3, 4]),
      location: pick(['Remote', 'Example City', 'Sample Town']),
      status: kind === 'expired' ? 'closed' : 'open',
      url: 'https://jobs.invalid/' + id,
      description: title + ' — practice with synthetic records in a supervised project.'
    };
    if (kind === 'missing') delete item.location;
    listings.push(kind === 'duplicate' && i % 2 ? { ...listings[i - 1] } : item);
  }
  return listings;
}

// Return fresh responses so a consumer cannot mutate the underlying snapshot.
export function createBoard(options) {
  const rows = generate(options);
  const byId = new Map(rows.map(row => [row.id, row]));
  let detailReads = 0;
  return {
    get detailReads() { return detailReads; },
    async list(offset = 0, limit = 10) {
      if (!Number.isSafeInteger(offset) || offset < 0 ||
          !Number.isSafeInteger(limit) || limit < 1 || limit > 100)
        throw new RangeError('Expected nonnegative offset and limit 1 to 100');
      const items = rows.slice(offset, offset + limit).map(({description, ...rest}) => rest);
      return Response.json({ items, next: offset + limit < rows.length ? offset + limit : null });
    },
    async detail(id) {
      detailReads++;
      const row = byId.get(id);
      if (!row) return Response.json({error: 'Unknown listing'}, {status: 404});
      if (row.status === 'closed') return Response.json({error: 'Closed listing'}, {status: 410});
      return Response.json(row);
    }
  };
}
