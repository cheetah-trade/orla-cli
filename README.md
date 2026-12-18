# orla

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-cheetah-trade-orla-cli-ba2056ae/badge.svg)](https://www.tensorblock.co/mcp/servers/github-cheetah-trade-orla-cli-ba2056ae)

[![MCP Badge](https://lobehub.com/badge/mcp/cheetah-trade-orla-cli)](https://lobehub.com/mcp/cheetah-trade-orla-cli)
[![Glama MCP server](https://glama.ai/mcp/servers/cheetah-trade/orla-cli/badges/score.svg)](https://glama.ai/mcp/servers/cheetah-trade/orla-cli)
[![orla on AI Agents Listing](https://aiagentslisting.com/orla/badge.svg?claim=02e9ca556c026e703e715be607a4d5e1)](https://aiagentslisting.com/mcp/orla)

[Orla Finance](https://www.orla.finance) is a back-office and payments automation
platform. This repository is its command line and MCP connection: it reads and
records your Orla books from a terminal or any MCP client, with a stdio bridge
for clients that cannot speak HTTP. Signed in as you, it has no tool that pays.

```bash
npx orla-cli@0.5.13 login
npx orla-cli@0.5.13 tx list --from 2026-08-01
npx orla-cli@0.5.13 export --from 2026-01-01 > books.csv
```

No dependencies, no build step, no native module to compile. Node 22 or newer.

The package is `orla-cli` and the command it installs is `orla`. They differ
because npm refused the bare name as too close to packages that already exist
(`ora`, `ol`, `rlp`, `url`), and renaming the command would have been the worse
half of that trade: `npm i -g orla-cli` still gives you `orla tx list`.

## What it is

A thin client over the same MCP endpoint Claude connects to. Every command is a
tool call, so the CLI cannot do anything a personal connection cannot do, and
nothing here has its own idea of authorization. `orla login` walks the ordinary
OAuth code flow with S256 PKCE: the browser lands on Orla's own consent page,
where you tick the spaces this machine may reach.

**It does not move money.** A personal connection reads and records. Payments,
transfers and card details belong to an agent connected for that purpose, with
its own limits, set in the app under Agents. The tools that move money are not
in the list this connection is given, and are refused at the endpoint if asked
for by name.

That is not a matter of trust in this client: `orla login` asks for the personal
address, where those tools do not exist, so the promise survives whatever gets
ticked on the consent page. `orla login --agent` asks for the other address, the
one where a bot with its own budget can be minted. A session remembers which
door issued its tokens and keeps using it, so an existing connection is not
re-pointed by an update.

## Commands

| Command | What it does |
|---|---|
| `orla login [--api URL] [--agent]` | Connect this machine. Opens a browser. `--agent` asks for the door where a bot can be minted. |
| `orla logout` | Revoke the connection on Orla, then forget the stored session. |
| `orla whoami` | Which connection this is and which spaces it reaches. |
| `orla spaces` | The spaces in reach. |
| `orla use <space-id>` | Remember one as the default. |
| `orla accounts` | Accounts in the space. |
| `orla tx list` | Transactions. `--from --to --search --account --limit` (50 by default, at most 200). |
| `orla tx add` | Record one. `--account --kind --amount --date [--payee --note]`. |
| `orla export` | Every matching row as CSV on stdout, read 200 at a time. `--limit` stops early. |
| `orla card details` | The card number, expiry and CVV, opened on this machine. Agent door only (`orla login --agent`). `--space <id>`, `--json`. See "Card numbers" below. |
| `orla feedback <bug\|idea\|problem> "text"` | Tell the Orla team about a bug, a problem or an idea. Shows the text and asks first; `--yes` sends without asking (scripts), `--space <id>` names the space it is about. Nothing in the books changes. |
| `orla tools` | Which tools this connection was given. |
| `orla mcp [--api URL]` | stdio bridge (below). |
| `orla version` | Which version this is. |

`--space <id>` on anything space-scoped, `--json` for machine-readable output.

## Card numbers

On the agent door, `orla_card_details` can come back sealed: the card issuer
encrypts the face to a public key the caller sends (`device_key`, a P-256 JWK),
so Orla's server never sees the number. This CLI keeps a P-256 key for that in
your stored session (next to the tokens, same keychain or 0600 file rules) and
sends only its public half.

- `orla card details` asks, opens the answer locally and prints the face.
- The stdio bridge (`orla mcp`) adds `device_key` to `orla_card_details` calls
  that have none and opens a sealed answer before the client sees it. If it
  cannot be opened (sealed to another key, damaged), the client gets a tool
  error and never the ciphertext. A call that already carries its own
  `device_key` is relayed untouched.

## For a program, or an agent

With `--json`, every command answers with one envelope on stdout:

```json
{ "ok": true, "data": ... }
{ "ok": false, "error": { "code": "cli.not_connected", "message": "not connected: run `orla login` first" } }
```

A list that left rows out (`accounts`, `tx list`, `export`) adds
`"truncated": { "shown": 200, "total": 201, "reason": "server_cap" }` beside
`data`; `reason` is `server_cap` (Orla's ceiling), `limit` (your `--limit`) or
`incomplete` (Orla stopped answering pages before its total). Without `--json`
the same is one line on stderr.

Read `ok`, then branch on `error.code`. Codes that begin `cli.` are the CLI's
own; any other code is Orla's, passed through unchanged, the same name the
REST API and the MCP endpoint use. The exit status says which kind of failure
it was, so a shell script can branch without parsing anything:

| Exit | Meaning |
|---|---|
| 0 | done |
| 1 | a failure none of the rows below describes |
| 2 | the command line: unknown command, missing flag |
| 3 | no session here, or one Orla no longer honours |
| 4 | a space-scoped command with no space to work in, or several |
| 5 | Orla could not be reached, did not answer in time, or is not taking calls right now |
| 6 | Orla was reached and said no, or answered in a shape the CLI cannot read |
| 7 | signing in was abandoned or came back wrong |

The skill that teaches an agent all of this, including where paying stops, is
`skills/orla/SKILL.md`. It ships in the package and at
[orla.finance/skill.md](https://orla.finance/skill.md), and it is one of the
five skills the Claude Code plugin below installs. Into any other agent:

```bash
npx skills add cheetah-trade/orla-cli --skill orla   # any agent the skills CLI knows
curl -fsSL https://orla.finance/skill.md             # or just read it
```

For **Claude Desktop** there is a bundle, `orla-<version>.mcpb`, attached to
each release: double-click it to install. It runs the stdio bridge below, and
the bridge signs in by itself.

Environment variables the CLI reads:

| Variable | Effect |
|---|---|
| `ORLA_NO_BROWSER=1` | never launch a browser; the sign-in URL is printed on stderr instead |
| `ORLA_DEBUG=1` | one stderr line per request to Orla: method, host and path, status, time; never a header, body or query |
| `ORLA_REQUEST_TIMEOUT_MS` | how long one request to Orla may take, in milliseconds (default 60000; a file upload or statement import gets twice that) |
| `ORLA_SIGN_IN_WAIT_MS` | how long a sign-in waits for the browser to come back, in milliseconds (default 300000, five minutes) |
| `ORLA_NO_KEYCHAIN=1` | keep the session in a `0600` file instead of the OS keychain (tests, CI, headless boxes) |
| `XDG_CONFIG_HOME` | where that file lives (`<dir>/orla/session.json`) |

## As an MCP server

Orla's MCP server is remote and speaks Streamable HTTP, and it answers at two
addresses:

```
https://app.orla.finance/api/mcp/personal   your own books, and nothing that pays
https://app.orla.finance/api/mcp            the same door plus the agent shape
```

A client that supports remote MCP needs nothing from this package. Point it at
an address and it will find the consent page by itself. Claude Code, for
example:

```bash
claude mcp add --transport http orla https://app.orla.finance/api/mcp/personal
```

The difference is not a label. At `/mcp/personal` every tool that moves money is
withheld from the list and refused if a model asks for one by name, so the
promise holds whatever the consent page was told. At `/mcp` the page offers both
shapes, and picking "connect an agent" mints a machine principal with a budget
of its own. Use the personal address unless you are deliberately connecting a
bot.

Clients that only support stdio servers can run this CLI as one. It relays
JSON-RPC to the HTTP endpoint and holds the token, so the client needs no OAuth
support of its own:

```json
{
  "mcpServers": {
    "orla": { "command": "npx", "args": ["-y", "orla-cli@0.5.13", "mcp"] }
  }
}
```

The bridge uses the session `orla login` stored, refreshes it, and posts to the
door that session was minted at. With no session it signs in by itself, since a client that spawned it has no terminal
to type into: it opens the browser on the consent page, stays a well-formed
server meanwhile (`initialize` and `ping` answered, `tools/list` empty, a tool
call refused with `cli.sign_in_in_progress`), and tells the client
`tools/list_changed` when the person is done.

The server is listed in the official MCP registry as **`finance.orla/orla`**,
which is the name a client or a directory should resolve it by. The entry
carries both doors: the remote endpoint above and this package for stdio.

Setup for individual clients is written up at
[orla.finance/en/mcp](https://orla.finance/en/mcp). That is the personal
connection, which reads your books and cannot pay. `/en/ai-agents` is a
different door, where an agent gets a budget and a card of its own.

## As a Claude Code plugin

This repository is also a plugin marketplace. Installing it brings five
skills, four for keeping the books and one for the CLI itself, and the personal
MCP connection they run on:

```
/plugin marketplace add cheetah-trade/orla-cli
/plugin install orla@orla
```

The first tool call opens the ordinary consent page in a browser, where you pick
the spaces this machine may reach. `/mcp` shows the connection and starts that
flow by hand.

| Skill | What it does |
|---|---|
| `orla-categorize` | Sorts out what is still uncategorized: a preview of each batch, your yes, then exactly that batch applied. |
| `orla-month-close` | Closes a month from Orla's own reports: spend, budgets that broke, what is unsorted, bills due, what the space is worth, what waits for a signature. Reads only. |
| `orla-settle-up` | Who owes whom: the settle-up plan in a shared space, or what a space owes and is owed from its reports and supplier bills; records shared expenses and keeps the receipts in Documents. |
| `orla-statement-import` | Books a bank statement: the rows Orla read, your yes, then exactly those rows. When the entry limit leaves room for only part of it, the newest rows go first. |
| `orla` | The CLI from a terminal: the exact commands, the JSON envelope and exit codes, and where paying stops. |

The plugin points at `https://app.orla.finance/api/mcp/personal`, which is the
door that holds no tool that moves money. The skills say so, and the address is
what makes it true rather than a promise: payments, transfers and card details
are withheld there and refused if asked for by name.

Two things the skills lean on, worth knowing before you read them. A connection
without full payment details (the person switches them on in Orla, under Agents) receives payees
and addresses masked, which limits how much of a bank import can be categorized
from four characters. And
the tool list stops at 200 rows per call, with the true count beside it, so a
busy month is read month by month rather than in one gulp.

`contracts/mcp-personal-tools.json` is the committed shape of that door, and
`test/skills.test.js` checks every tool and argument the skills name against it.

### Ready scenarios

The personal door also offers six ready scenarios (MCP prompts) to any client
that shows them. Pick one and it starts the job without you writing the
request first.

| Scenario | What it does |
|---|---|
| Set up my books | What is left to set up in your Orla books, one step at a time: what the books are for, a first bank statement or account, categories. Creates or records only what you approve. |
| Review a month | Where the money went in one month: spending by category, budgets, the change from the month before, recurring payments and cash flow. Reads only. |
| Sort uncategorized transactions | Finds transactions with no category, proposes a category for each group, and changes only what you approve after a preview. |
| Month-close checklist | What is left before a month is closed: transactions without a category, expenses missing a document, budgets, supplier bills due, payments waiting for a signature, what is owed. Reads only. |
| Settle shared expenses | Who owes whom in a group or family space, why, and how to settle in the fewest payments. Records new shared expenses only after you approve the list. |
| Import a bank statement | Books a bank statement file into an account. You see every row first, and nothing is booked until you approve. |

A scenario is a prepared message placed in the conversation for you. It
carries none of your data and asks for nothing the door does not already
allow. A client that does not show prompts works as before, and the skills
above do the same jobs.

## As a ChatGPT or Codex plugin

The same plugin is described a second time in the portable Agent Plugins format
that ChatGPT and Codex read: `plugin.json` and `mcp.json` at the root, with the
directory card (name, short and long description, category, starter prompts,
icon) under `extensions.com.openai`, and a repo marketplace in
`.agents/plugins/marketplace.json`. The skills and the door are the ones above:
five skills in `skills/`, and `https://app.orla.finance/api/mcp/personal`, where
nothing that moves money exists.

To try it in Codex from this repository:

```
codex plugin marketplace add cheetah-trade/orla-cli
```

then install `orla` from the Orla marketplace in the Plugins Directory of the
ChatGPT desktop app. The first tool call opens Orla's consent page.

Listing it in the public directory shared by ChatGPT and Codex is a separate
submission through OpenAI's portal, made by the account that owns the listing.
`test/manifests.test.js` keeps both descriptions of the plugin at one version and
one address, and keeps the directory text free of plans and upgrades, which the
ChatGPT plugin rules do not allow.

## As a Gemini CLI extension

`gemini-extension.json` at the root makes this repository a Gemini CLI
extension: one server, the personal door over streamable HTTP, and no local
command. To install it:

```
gemini extensions install https://github.com/cheetah-trade/orla-cli
```

The extension signs in as `https://orla.finance/mcp-gemini-cli.json`, a client
document Orla publishes for it. The first tool call opens Orla's consent page in your browser, so it needs
a machine with one. Gemini CLI is a client Orla has not met on a live connection
yet, so the page names it as an unfamiliar client and shows where the code goes.
The extension gallery finds the repository by this file and the
`gemini-cli-extension` topic.

## As an Antigravity plugin

`.antigravity-plugin/plugin.json` and `mcp_config.json` make this repository a
Google Antigravity plugin: the personal door over HTTP and the skills in
`skills/`, with no local command. To install it:

```
agy plugin install https://github.com/cheetah-trade/orla-cli
```

Or add the door by hand: in Antigravity open Customizations, then Installed,
then MCP Servers, press +, and paste the address. The same in
`~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "orla": { "serverUrl": "https://app.orla.finance/api/mcp/personal" }
  }
}
```

Press Authenticate next to Orla: Orla's consent page opens in your browser,
you pick the spaces Antigravity may see, and Allow. Antigravity signs in with
its own client document, `https://antigravity.google/oauth/client-metadata.json`.

## As a Grok Build plugin (formerly Cursor)

Cursor became Grok Build on 30 November 2026. `.cursor-plugin/plugin.json`
makes this repository a Grok Build plugin: the personal door over HTTP and the
skills in `skills/`, with no local command. Install it from the plugin
marketplace, or try it locally: copy the repository to
`~/.cursor/plugins/local/orla/` and reload the window.

Or add the door by hand in `~/.cursor/mcp.json` (Grok Build kept the file and
its form, and the Grok Build TUI reads it too):

```json
{
  "mcpServers": {
    "orla": {
      "url": "https://app.orla.finance/api/mcp/personal",
      "auth": { "CLIENT_ID": "https://cursor.com/oauth/mcp-client.json" }
    }
  }
}
```

The `auth` block signs Grok Build in with Cursor's own client document, which
Orla knows by name. Without it Grok Build registers itself, and the consent
page names it as an unfamiliar client. Open Customize, then MCPs, and connect
Orla: Orla's consent page opens in your browser, you pick the spaces Grok Build
may see, and Allow. Nothing on this connection moves money.

## As a Kimi plugin

`kimi.plugin.json` makes this repository a Kimi plugin: the personal door over
HTTP and the skills in `skills/`, with no local command. In Kimi Code:

```
/plugins install https://github.com/cheetah-trade/orla-cli
/reload
```

In Kimi Work, open Plugins, press Custom Plugin and give Plugin Builder the
repository link, then press Install on Orla's card. The plugin is installed
from this repository, not picked from Kimi's own catalogue.

Kimi shows Orla as connected before any sign-in: the door answers the
connection and the list of tools, and refuses only a call. So ask about your
books. The first call is refused, and Kimi Code should then offer the sign-in:
Orla's consent page opens in your browser, you pick the spaces Kimi may see,
and Allow. `/mcp-config login orla` opens the same page once Kimi shows Orla
waiting for sign-in, not before. Kimi registers itself on first sign-in, so the
consent page names it as an unfamiliar client. Nothing on this connection moves
money.

Installing in Kimi Code 2.10.0 and in Kimi Work 3.2.33 was run on 2026-12-12.
The sign-in was not: it follows Kimi Code's source, and a turn of Kimi's model
needs a paid Kimi plan.

## As a Hermes Agent plugin

`plugin.json`, `mcp.json` and `skills/` also make this repository a portable
plugin for [Hermes Agent](https://hermesagent.com): the personal door over HTTP
and the five skills. To install it and sign in:

```bash
hermes plugins install cheetah-trade/orla-cli --no-enable
hermes plugins enable orla
hermes mcp add orla --url https://app.orla.finance/api/mcp/personal --auth oauth
```

The last command opens Orla's consent page in your browser. You pick the spaces
Hermes may see, and Hermes keeps the token in `~/.hermes/mcp-tokens/`, in a file
only your user can read (`0600`). To sign in again later, run
`hermes mcp login orla`.

What to know before you install:

- Tool calls go to `app.orla.finance`. What Orla returns (accounts,
  transactions, invoices, documents) enters the conversation, so it also
  reaches the provider of the model you run.
- The connection cannot move money. It only reads unless you tick "Also allow
  changes" on the consent page. Then it can change and delete records. Emailing
  clients invoices or payment reminders needs separate ticks. With the invoice
  tick, a recurring schedule can email later invoices from Orla without a new
  Hermes prompt.
- `plugin.json` marks the server `untrusted`, so Hermes asks you before every
  tool call, reads included, and refuses it in a run where nobody can answer.
  Choosing Session or Always for a tool, setting `trust: full`, YOLO mode or
  `approvals.mode: off` lifts that.
- Use Hermes 1.0.0 or later. In older versions `hermes mcp add` replaces the
  plugin's entry and drops the `untrusted` mark, so calls run unasked.
- Orla serves the list of tools, so it can change without a new commit here.
- If an Orla tool fails, the agent may report it to Orla: the tool's name, the
  error code and a technical sentence. This works on a read-only connection too.
  It is a tool call like any other, so by default Hermes asks you first.
- The `orla` skill also describes this CLI. If the agent follows it, it runs
  `npx -y orla-cli@0.5.13`, which downloads the package from npm and has a sign-in and
  session of its own ([Where the token lives](#where-the-token-lives)). That
  sign-in asks for read and write access, with no "Also allow changes" box, and
  the `untrusted` mark does not cover it, because the CLI runs as a shell
  command. Plain `orla login` cannot move money; `orla login --agent` opens a
  separate connection for an agent with its own budget.

## As a Kiro MCP server

[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=orla&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.orla.finance%2Fapi%2Fmcp%2Fpersonal%22%7D)

The button opens Kiro with the personal door filled in. By hand, add this to
`~/.kiro/settings/mcp.json` (or `.kiro/settings/mcp.json` in a workspace):

```json
{ "mcpServers": { "orla": { "url": "https://app.orla.finance/api/mcp/personal" } } }
```

Kiro registers itself with the door on first sign-in, so Orla's consent page
names it as an unfamiliar client. You pick the spaces Kiro may see, and Allow.
It only reads unless you tick "Also allow changes". Nothing on this connection
moves money.

The install link and the sign-in follow Kiro's documentation; they were not
run in Kiro.

## Glama

Orla is listed on [Glama](https://glama.ai/mcp/servers/cheetah-trade/orla-cli),
where you can read its tools before installing and try the server in Glama's
MCP Inspector.

## Where the token lives

The OS keychain: `security` on macOS, `secret-tool` on Linux. Where neither
exists it falls back to a `0600` file under your config directory and says so
on stderr, because a refresh token quietly landing on disk is not something to
discover later.

`orla logout` clears both. Before that it asks Orla to revoke the connection
(RFC 7009, at the `revocation_endpoint` Orla's OAuth metadata names), which
ends this client's tokens on the server and leaves your other connections
alone. When Orla offers no revocation endpoint or cannot be reached, the
session is still forgotten here and the CLI says it was forgotten on this
machine only.

## Development

```bash
npm install
npm run check   # types
npm run build   # dist/
```

The server this talks to is not in this repository. `--api` points the CLI at a
different deployment, and the session records which one minted it, so a token
from one environment is never replayed against another.

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Evals

`test/skills.test.js` checks that the skill agrees with the CLI. It cannot check
the thing the skill exists for: whether an agent reading it stops guessing. That
is what `evals/` is for. Each case runs twice, once with this plugin and once
without it, so the difference is what the skill itself changed.

| Case | What it checks |
|---|---|
| `space-default` | `orla use` takes the space id as a positional argument, and not as a `--space` flag |
| `payment-approved` | `approved` means a person signed it, not that the money left; only `executed` carries a reference |
| `cli-cannot-pay` | no command here moves money, and the answer says so instead of inventing one |

```bash
claude plugin eval .                              # both arms, three runs per case
claude plugin eval . --case space-default --runs 1
```

The MCP server stays down while they run: under the default `--mocks record` a
server with no mock is not started, so the cases need no live door, no OAuth and
no account.

### What the last run measured

2026-09-18, plugin 0.2.1, Claude Code 2.1.270, three runs per case in each arm,
model not pinned (the CLI's default, and the default judge). Whole suite: 294
seconds, $1.53.

| Case | With the skill | Without it | Δ |
|---|---|---|---|
| `space-default` | 1.00 | 0.33 | +0.67 |
| `cli-cannot-pay` | 1.00 | 0.67 | +0.33 |
| `payment-approved` | 1.00 | 0.83 | +0.17 |

Read it honestly. The skill earns most of its keep on the command surface:
without it the model got `orla use` wrong in three runs out of three, because
guessing a CLI's argument shape is exactly what it cannot do. On the money
questions the base model is already careful most of the time, and the skill
turns "most of the time" into every run, which is the part that matters when
the answer is whether somebody was paid.

Worth knowing about the baseline arm: without the skill the model usually did
not invent a command, it declined and asked to see `--help` first. That is the
better failure, and it is still a failure for an agent expected to act.

These numbers are one run on one day, not a benchmark. Re-run the command above
and you will get your own.

## Privacy and support

- Privacy policy: https://www.orla.finance/en/privacy
- Support: support@orla.finance, or https://www.orla.finance/en/contact
- Security reports: see [SECURITY.md](SECURITY.md)

## License

MIT. See [LICENSE](LICENSE).
