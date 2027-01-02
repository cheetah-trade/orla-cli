# Changelog

## Unreleased

- New skill `orla-start`, for the first minutes after connecting: what Orla can
  do for this person, then one first step in the chat, a bank statement or an
  account kept by hand. A statement goes in as rows when the app cannot hand
  over the attached file, so nobody is sent away to upload it.
- The plugin for the Claude directory (its own 0.5.14) opens with that first
  step, says which banks connect in Orla, and carries the new skill. Its version
  may now run ahead of the package, since the directory asks for a new one on
  every release and the npm package did not change. The next package release has
  to be above it.
- `orla-start` now says what Orla is for, how it works and the one thing to do
  next, in a few plain lines instead of a list of features. It offers a bank
  connection and a bank statement together, and asks whether Orla already keeps
  the books of a company or a family before it creates a space for them. The
  directory plugin is 0.5.15.
- Skills: a file through this connection is 1 MB at most, not 180 KB.
- `orla-start` names every country where a bank connects, and every step on the
  way, including the passkey Orla asks for before the bank's window. It also says
  what an account in dollars or euros inside Orla is, and where it does not open.
  Asked what connects, it lists every kind of service, the key for sending
  rows from a system of your own, and how to ask the team for a missing one. Asked
  what Orla does, it also names what is done in Orla's own app, apart for a person's
  own money and for a company, payment links and the payment page included. The
  directory plugin is 0.5.16.

## 0.5.13

- README, "As a Kimi plugin": the sign-in starts from a question about your
  books, not from `/mcp-config login orla`. Kimi shows Orla as connected before
  any sign-in and offers it after the first refused call. The Kimi Work step
  no longer reads as a marketplace listing.

## 0.5.12

- Kimi plugin. `kimi.plugin.json` at the root makes the repository installable
  in Kimi Code (`/plugins install https://github.com/cheetah-trade/orla-cli`)
  and importable in Kimi Work: the personal door over HTTP and the five
  skills, with no local command. It releases with the package version.
- Card numbers sealed to this machine. On the agent door `orla_card_details`
  accepts a `device_key` (public P-256 JWK) and, where the issuer seals the
  card face, answers with a compact JWE (ECDH-ES, A256GCM) instead of the
  number. The CLI keeps the private key in the stored session (`cardKey`),
  `orla card details` opens the answer and prints the face, and the stdio
  bridge adds the key to such calls and opens the answer before the client
  sees it. An answer that cannot be opened becomes a readable tool error,
  never the ciphertext.

## 0.5.11

- Listing text only: the npm, Gemini CLI, Antigravity and Claude plugin
  descriptions and the README now open with the same sentence. The npm
  homepage points to https://www.orla.finance/en/mcp, and the registry title
  reads "Orla". The server and the CLI behave as in 0.5.10.

## 0.5.10

- One line for the registry entry (`server.json`) and the ChatGPT listing
  (`plugin.json`, its `description` and the first paragraph of
  `longDescription`): "Orla is a back-office and payments automation
  platform. This connector keeps books but cannot pay." (98 characters, the
  registry takes 100). Orla the product pays bills and contractors; this
  connection has no tool that does. The long description and the Grok Build
  plugin open with the full name, "Orla Finance is a back-office and payments
  automation platform."
- ChatGPT search reads the name, the subtitle and the root keywords of
  `plugin.json`, not the long description, so the keywords now name what the
  connector does: bookkeeping, budgets, expenses, bank statements, receipts,
  invoices, bills, cash flow, VAT, reconciliation and the rest (25 in all).
  No keyword or line speaks of the size of a business.
- The registry entry is titled "Orla Finance" and carries the site's icon
  (PNG 512x512 and SVG from `www.orla.finance`).
- Cursor is now Grok Build: the plugin's description and the README say so.
  The file (`~/.cursor/mcp.json`) and the client document
  (`https://cursor.com/oauth/mcp-client.json`) stay as they were.
- The contract copy (`contracts/mcp-personal-tools.json`) follows production:
  eight tools that change records take the optional `preview_token`, as the
  personal door has listed since its preview step went live. Nothing becomes
  required.
- The README no longer says the door registers no clients: it has offered
  narrow dynamic registration since 29 November 2026. A Glama badge and a
  Glama section join the README.
- Listing text only: the server and the CLI behave as in 0.5.9.

## 0.5.9

- The short line reads "Finance back office": OpenAI's portal takes a
  subtitle of 30 characters or fewer. The segment stays in the description.

## 0.5.8

- The short line of the ChatGPT listing reads "Finance back office for
  individuals and growing businesses", the owner's word of 01.12.2026, in
  place of "Books for growing businesses".

## 0.5.7

- The listing text in `plugin.json` says routines, mail and month close are
  not on every Orla account, the same line as Claude's directory of 01.12.2026.

## 0.5.6

- The contract follows the personal door of 01.12.2026: company setup, trip
  people and invite link, team access and approval rules, vendor contracts,
  `orla_product_guide`, `orla_add_chat_file`, optional `space_id`.
- The listing text in `plugin.json` names no plans and no free-tier limits:
  OpenAI's plugin checks flag pricing in a directory description.

## 0.5.5

- The contract follows the personal door of 26.11.2026, 136 tools: debtors,
  `dry_run` on every write, a month close request, a supplier bill paid outside
  Orla, routines, the space's forwarding address, `content_text` (a CSV as text)
  on `orla_upload_document` and `direction` on `orla_missing_receipts`; the
  second names of reports are gone.
- The listing text in `plugin.json` (ChatGPT, Codex) is the one in Claude's
  directory of 26.11.2026; a review case that said counterparty checks are not
  on this connection is replaced, since `orla_counterparty_check` reads there.

## 0.5.3

- Every request to Orla says who sent it: `User-Agent: orla-cli/<version>
  (node <version>; <platform>)`. `ORLA_DEBUG=1` prints one stderr line per
  request (method, host and path, status, time), never a header, a body or a
  query string.

- The CLI and the bridge read the door's HTTP status. A 401 refreshes the
  token once and repeats the call; a second 401 is `cli.session_expired`
  (exit 3, and the bridge signs in again) instead of "Orla refused the call"
  (exit 6). A 429 is `cli.rate_limited` (exit 6) and a 503 `cli.door_closed`
  (exit 5), both with Orla's `Retry-After` in `error.details.retry_after`.
  Nothing is repeated by itself: a refused call never ran, and repeating it
  with the same arguments reuses its idempotency key.
- Every request to Orla has a deadline: 60 s, 120 s for a file upload or a
  statement import (`ORLA_REQUEST_TIMEOUT_MS`). A request past it is
  `cli.timeout` (exit 5).
- The bridge answers `ping` itself at once, and keeps reading while a call to
  Orla is in flight; calls still go to Orla one at a time, in order. A protocol
  error Orla sends with `id: null` reaches the client under the request's id.
- A sign-in waits for the browser at most five minutes
  (`ORLA_SIGN_IN_WAIT_MS`), then closes its port. A callback with the wrong
  `state`, or naming another issuer in `iss` (RFC 9207), is refused with 400
  and the sign-in keeps waiting for the real one; until now it closed the port.
- On macOS the session goes into the keychain through `security -i` on stdin,
  as hex: it is no longer in the argument list, where `ps -ww` showed the
  whole session, refresh token included, at every refresh. The write is read
  back, and a keychain that did not take it falls back to the 0600 file.
- On Windows the sign-in opens the browser through `rundll32
  url.dll,FileProtocolHandler` with the URL as one argument. Through `start`
  in a shell, cmd.exe cut the authorize URL at the first `&` and Orla refused
  it. CI runs the suite on windows-latest too.
- A list that left rows out says so. `orla accounts`, `orla tx list` and
  `orla export` print "showing N of M" on stderr and add `truncated`
  (`shown`, `total`, `reason`) beside `data` with `--json`; the export also
  names account and category lists Orla capped, whose rows show as ids or
  blanks. Until now the CSV came out short with nothing saying so.
- `orla tx add` without `--date` books today on this machine's calendar, not
  UTC's: after midnight east of Greenwich it booked yesterday.

- `orla feedback <bug|idea|problem> "text"` sends a bug, a problem or an idea
  to the Orla team through the personal door's new `orla_send_feedback` tool.
  It shows the text and asks before sending; `--yes` sends without the
  question, and without a terminal it is required (exit 2 otherwise).
  `--space <id>` names the space the report is about. Nothing in the books
  changes; Orla allows five reports an hour per person across all its ways of
  reporting, and the same text sent again within ten minutes is sent once
  (`data.already_sent` with `--json`).
- `contracts/mcp-personal-tools.json` follows Orla's personal door: 24 tools
  with `orla_send_feedback`.

## 0.5.2

- `orla logout` revokes the connection on Orla before it forgets the session
  (RFC 7009, at the `revocation_endpoint` from Orla's OAuth metadata). Only
  this client's tokens end; the person's other connections keep working. When
  Orla offers no revocation endpoint, cannot be reached or refuses, the session
  is still forgotten and the CLI says it was forgotten on this machine only.
  `--json` carries `revoked` and, when false, `reason` and `detail`. The
  endpoint is used only on the session's own origin.
- `release.yml` runs the test suite before it publishes.
- `orla export` no longer loses rows when Orla cuts a page to fit its size
  ceiling. The next page starts where the last one ended
  (`answer_truncated.next_offset` when Orla names it, else after the rows
  that came back), and a cut page is not taken for the last one: the walk
  goes on to `total`.

## 0.5.1

- `orla export` works again. It asked Orla for 500 transactions in one call,
  Orla serves at most 200, and every export ended in a refusal (exit 6). It now
  reads every matching row in pages of 200; `--limit` stops it early.
- `orla tx list --limit` is checked before any request: a whole number from 1
  to 200, 50 by default. Anything else is a usage failure (exit 2) that names
  the bound, instead of the server's validation error.
- The stdio bridge (Claude Desktop and other clients without a terminal)
  recovers from a dead session. When Orla refuses the stored refresh token for
  good, the bridge forgets the session and opens the browser sign-in again,
  instead of answering every call with "`orla logout` and `orla login` again".
- A token refresh runs under a lock file. Orla ends the whole connection when a
  refresh token is presented twice, and two `orla` processes (or the parallel
  calls of one `orla export`) with the same expired token did exactly that.
  Whoever waits for the lock uses the tokens the first refresh saved.

## 0.5.0

- The personal door's twenty-three tools in the contract copy, and the skills
  for a first account and a bank statement.
