import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generate, createBoard } from './index.js';

const run = (...args) => spawnSync(process.execPath,
  [fileURLToPath(new URL('./cli.js', import.meta.url)), ...args], { encoding: 'utf8' });

test('documented CLI reproduces the module output', () => {
  const result = run('--count','8','--seed','42','--scenario','mixed');
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout), generate({count:8, seed:42, scenario:'mixed'}));
  assert.match(run('--help').stdout, /mixed/);
});
test('invalid arguments fail without emitting records', () => {
  for (const args of [['--seed',''], ['--count','10001'], ['--scenario','other'], ['--bad']]) {
    const result = run(...args);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
  }
  for (const seed of [-1, 2.1, 4294967296]) assert.throws(() => generate({seed}));
  assert.throws(() => generate({count:0}));
});
test('repeatable seeded data with reserved URLs', () => {
  const rows = generate({seed:0});
  assert.deepEqual(rows, generate({seed:0}));
  assert.notDeepEqual(rows, generate({seed:10}));
  assert(rows.every(row => new URL(row.url).hostname === 'jobs.invalid'));
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
});
test('duplicate, missing and expired scenarios', () => {
  const [a,b] = generate({scenario:'duplicate'});
  assert.deepEqual(a,b);
  assert.notEqual(a,b);
  assert(generate({scenario:'missing'}).every(x => !('location' in x)));
  assert(generate({scenario:'expired'}).every(x => x.status === 'closed'));
});
test('deduplication across pages and detail handling', async () => {
  const board = createBoard({count:4, scenario:'mixed'});
  const page = await (await board.list(0,1)).json();
  assert.equal(page.next,1);
  assert.equal('description' in page.items[0],false);
  const tail = await (await board.list(page.next)).json();
  assert.deepEqual(page.items[0],tail.items[0]);
  assert.equal(tail.next,null);
  assert.equal((await board.detail(tail.items[1].id)).status,410);
  assert.equal((await board.detail('absent')).status,404);
  assert.equal('location' in tail.items[2],false);
  await assert.rejects(board.list(-1));
  await assert.rejects(board.list(0,101));
});
test('concurrent reads have independent bodies and isolated counters', async () => {
  const board = createBoard();
  const items = await Promise.all(Array.from({length:12}, async () =>
    (await board.detail('fixture-1')).json()));
  assert.equal(board.detailReads,12);
  items[0].title = 'edited';
  assert.deepEqual(items[1],generate()[0]);
  assert.equal(createBoard().detailReads,0);
});
