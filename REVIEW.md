# Private review manifest

This is a new implementation of generic testing patterns. No upstream files, Git history or datasets are redistributed.

| Included file | Purpose |
| --- | --- |
| index.js | Deterministic synthetic data and in-memory board |
| cli.js | JSON generator with argument validation |
| fixtures.test.js | Offline tests for both entry points |
| package.json | Private package metadata and local commands |
| README.md | Usage, example and limits |
| REVIEW.md | Scope and release decision |

Excluded in full: the original application and its tests, real data and logs, service adapters, employer lists, proprietary algorithms, access controls, database files, browser assets, vendor packages, infrastructure settings, workflows and original revision metadata.

## Dependency and license review

Only Node built-ins and standard web APIs are used. No third-party modules, bundled runtime, fonts, external datasets or install hooks. The source project had no verified project-wide license. Vendor licenses do not establish rights over the project. No ownership or redistribution rights are assumed.

Proposed license for this standalone code only: MIT, subject to both founders confirming authorship, ownership, any employment or contributor restrictions, and the correct copyright notice. No license is granted by this proposal. Keep private and UNLICENSED until review.

## Verification and approval

On Node 24 the six offline tests passed. The documented generator produced eight rows. The pagination example issued six distinct detail reads including two closed roles. Re-run these checks on the final revision. Review the full tree and commit metadata for sensitive material. Any change requires another review.

Before release, both founders must approve the exact revision including any future license file and separately authorize public visibility. No program submission is authorized.
