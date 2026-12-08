# Pipeline of cheetah-trade/orla-cli, last 7 days (collected 2026-12-08 02:20)

Window (UTC): 2026-12-01 01:20:50 – 2026-12-08 01:20:50, every run listed.

## CI by workflow

Not run yet: red only because a two-tier CI has not run its suites yet (light tier on a pull request); not counted as failures.

| Workflow | Runs | Failed | Not run yet | Failure rate | Reruns | Median min | p90 min |
|---|---|---|---|---|---|---|---|
| dco | 42 | 2 | 0 | 5% | 0 | 0.1 | 0.2 |
| ci | 31 | 2 | 0 | 6% | 0 | 0.8 | 0.9 |
| Dependabot Updates | 8 | 0 | 0 | 0% | 0 | 0.9 | 1.0 |
| release | 3 | 0 | 0 | 0% | 0 | 1.4 | 55.4 |

## Where it fails (jobs of recent failed runs)

- dco / signed-off: 2
- ci / contract-ahead: 2

## Why runs fail (error lines of recent failed runs)

- 1× # (contracts: add orla_get_changes (read-only, cursor)) has no Signed-off-by line
- 1× the pull request description, line #: Пункт: нет - owner's word in conversation, not a backlog item

## Tests that fail (recent failed runs)

- No failing tests named in the logs.

## Security alerts on GitHub (open)

- Dependencies (Dependabot): none
- Code scanning: could not read
- Secret scanning: none

## Pull requests

- Merged, complete UTC days: 9 without bots (0 by bots left out); to merge, bots excluded: median 0.2 h, p90 0.6 h.
- Open (not drafts): 5; oldest: #28 build(deps): bump actions/checkout from 4 to 7 (17.2 d); #31 build(deps-dev): bump typescript from 5.9.3 to 7.0.2 (17.2 d); #111 build(deps): bump actions/setup-node from 4 to 6 (3.1 d); #112 build(deps-dev): bump @types/node from 22.20.1 to 26.6.11 (3.1 d); #120 contracts: add orla_get_changes (0.0 d).
