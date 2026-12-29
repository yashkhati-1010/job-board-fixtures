# Job Board Fixtures

Generate reproducible, synthetic listings for testing a job search interface or an importer offline. Try repeated IDs across pages, missing fields and closed roles without calling an employer. Node.js 24 or later. No installation required.

## Quick start

From this directory run

```sh
node cli.js --count 8 --seed 42 --scenario mixed
npm test
```

The CLI prints a JSON array. Save standard output to a file if needed. Run `node cli.js --help` for options. Count defaults to 12 and accepts 1–10000. Seed defaults to 1 and accepts decimal integers from 0 through 4294967295.

| Scenario | Result |
| --- | --- |
| normal | Open listings with distinct IDs |
| duplicate | Every second row repeats the preceding row |
| expired | All listings closed |
| missing | No location field |
| mixed | Repeating groups of open, duplicate, closed and missing location |

Count includes repeated rows. IDs are local to a dataset. All links use the reserved .invalid domain.

## Simulate an upstream board

Save this example as an .mjs file beside index.js or run it in a Node module.

```js
import { createBoard } from './index.js';
const board = createBoard({count: 8, scenario: 'mixed'});
const seen = new Set();
let offset = 0;
do {
  const page = await (await board.list(offset, 1)).json();
  for (const {id} of page.items) {
    if (seen.has(id)) continue;
    seen.add(id);
    const response = await board.detail(id);
    console.log(id, response.status);
  }
  offset = page.next;
} while (offset !== null);
console.log(board.detailReads); // 6
```

`generate(options)` returns all rows with descriptions. The mock's list method omits descriptions and returns a JSON Response with items and the next offset. Default page size is 10, maximum 100. Detail returns a full row (200), a closed listing error (410) or an unknown ID error (404). The counter includes failed lookups. Each board is independent.

This generic schema does not emulate a particular provider, network delays or a real cache. No server starts. No external requests are made.

## License

This standalone toolkit and its documentation are available under the [MIT License](LICENSE). See [the review manifest](REVIEW.md) for scope and dependencies.
