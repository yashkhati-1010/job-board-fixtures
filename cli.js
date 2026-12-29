import { parseArgs } from 'node:util';
import { generate } from './index.js';

try {
  const { values } = parseArgs({ options: {
    count: {type: 'string'}, seed: {type: 'string'}, scenario: {type: 'string'},
    help: {type: 'boolean'}
  }});
  if (values.help) {
    console.log('node cli.js [--count 12] [--seed 1] [--scenario normal|duplicate|expired|missing|mixed]');
  } else {
    for (const key of ['count', 'seed']) {
      if (values[key] === undefined) continue;
      if (!/^\d+$/.test(values[key])) throw new Error(key + ' must be a decimal integer');
      values[key] = Number(values[key]);
    }
    console.log(JSON.stringify(generate(values), null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
