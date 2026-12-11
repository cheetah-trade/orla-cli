# Pipeline of cheetah-trade/orla-cli, last 7 days (collected 2026-12-11 07:34)

Window (UTC): 2026-12-04 06:34:33 – 2026-12-11 06:34:33, every run listed.

## CI by workflow

Not run yet: red only because a two-tier CI has not run its suites yet (light tier on a pull request); not counted as failures.

| Workflow | Runs | Failed | Not run yet | Failure rate | Reruns | Median min | p90 min |
|---|---|---|---|---|---|---|---|
| dco | 35 | 1 | 0 | 3% | 0 | 0.1 | 0.2 |
| ci | 32 | 2 | 0 | 6% | 0 | 0.8 | 0.9 |
| Dependabot Updates | 6 | 0 | 0 | 0% | 0 | 0.8 | 0.9 |
| release | 2 | 0 | 0 | 0% | 0 | 29.6 | 55.4 |

## Where it fails (jobs of recent failed runs)

- ci / contract-ahead: 2
- dco / signed-off: 1

## Why runs fail (error lines of recent failed runs)

- 1× # (contracts: add orla_get_changes (read-only, cursor)) has no Signed-off-by line

## Tests that fail (recent failed runs)

- No failing tests named in the logs.

## Security alerts on GitHub (open)

- Dependencies (Dependabot): none
- Code scanning: could not read
- Secret scanning: none

## Pull requests

- Merged, complete UTC days: 10 without bots (0 by bots left out); to merge, bots excluded: median 0.2 h, p90 1.0 h.
- Open (not drafts): 5; oldest: #28 build(deps): bump actions/checkout from 4 to 7 (20.4 d); #31 build(deps-dev): bump typescript from 5.9.3 to 7.0.2 (20.4 d); #111 build(deps): bump actions/setup-node from 4 to 6 (6.3 d); #112 build(deps-dev): bump @types/node from 22.20.1 to 26.6.11 (6.3 d); #123 Open a card number sealed to this machine's key (orla_card_details) (0.1 d).
