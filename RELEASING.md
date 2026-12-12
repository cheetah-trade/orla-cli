# Releasing

Three things carry a version: the npm package, the git tag and the MCP registry
entry. They are expected to agree, and CI refuses a tag that disagrees with
`package.json`.

## One-time setup

1. **Claim the name.** The first publish cannot come from CI, because a trusted
   publisher can only be configured on a package that exists. From a machine
   logged into npm with 2FA on:

   ```bash
   npm publish --access public
   ```

2. **Configure trusted publishing** on npmjs.com for the package `orla-cli`:
   repository `cheetah-trade/orla-cli`, workflow `release.yml`. After this no
   npm token exists anywhere, and every published version carries a provenance
   attestation tying it to a commit and a build.

3. **Turn on private vulnerability reporting** in the repository's Security
   settings, so `SECURITY.md` points somewhere that works.

4. **Protect what a release is made from.** The package runs through `npx`
   with a token to somebody's books, so a release must not be one push away:
   - a ruleset on `main`: no deletion, no force push, changes through a pull
     request, required checks `check` and `signed-off`;
   - a ruleset on tags `v*`: only a repository admin creates them, nobody
     moves or deletes them;
   - the environment `npm-publish` (Settings, Environments) with a required
     reviewer and deployments limited to tags `v*`; on npmjs.com, name that
     environment in the trusted publisher too, so a publish from anywhere
     else is refused by npm itself;
   - Dependabot security updates on (Settings, Code security).

   `release.yml` also refuses a tag whose commit is not on `main`, and runs
   the whole test suite before it publishes.

## Cutting a release

```bash
npm version patch          # or minor
git push --follow-tags
```

The tag starts `release.yml`, which checks the tagged commit is on `main`,
typechecks, runs the tests, verifies the tag against the manifest, waits for
the `npm-publish` reviewer and publishes. Nothing is published from a laptop after
the first time.

## The MCP registry entry

The server is listed as **`finance.orla/orla`**, and a file on `orla.finance`
is what proves the name is ours: `https://orla.finance/.well-known/mcp-registry-auth`,
served from `marketing/public/` in the main repository.

```
v=MCPv1; k=ed25519; p=<base64 public key>
```

There is a DNS TXT record in the same shape, from 28.08.2026, and it is dead: the
private half of the key it names did not survive a change of machine, and the
domain's DNS is somewhere we currently have no key for. The registry reads the
file instead (`AUTH_PATH` in the script). Remove the TXT record when access to
DNS comes back; while it stands, `/v0/auth/dns` answers 401 and says the record
may be stale.

Publish with `uv run scripts/publish-to-registry.py --apply` (uv brings the
`cryptography` package the script declares in its header). It signs a timestamp with
the private half of that key, exchanges it for a registry token and posts
`server.json`. Run it without `--apply` first: that prints what would go.

The official `mcp-publisher` binary does the same two requests. We do not use it
because a foreign binary running next to a private key has to clear the supply
chain gate in the main repository first, and that costs more than the exchange
it would perform. The protocol is short, and the script shows both requests
whole.

Keep `version` in step with `package.json`, and publish npm first: the registry
fetches the published `package.json` and refuses a package entry unless it
carries `"mcpName": "finance.orla/orla"`. The script asks npm about that itself
and simply leaves the package out of the entry while the field is missing, so a
release can be listed by its remote endpoint alone and gain the package later
without anyone remembering to.

Two things it will refuse, neither of which is in the registry's documentation:

- a `description` longer than 100 characters
- a package whose published `package.json` has no `mcpName`

The private half of the key lives on the publishing machine in
`~/.claude/.secrets/mcp-registry-ed25519.hex`: the 32-byte Ed25519 seed as one
line of hex, file mode 600. Not in this repository and not in CI. The script
also takes a file named by `ORLA_MCP_REGISTRY_KEY`, and still reads the older
`~/.claude/.secrets/orla-mcp-registry.env` (`MCP_REGISTRY_ED25519_SEED=<hex>`)
when the hex file is absent. The dry run loads the key, prints its public half
and checks it against the `p=` of `/.well-known/mcp-registry-auth`, so a missing
or wrong key shows up before `--apply`.

## The plugin half

`.claude-plugin/` turns this repository into a plugin marketplace, and the
skills in `skills/` ship from the same tag as the package. Two things keep that
honest without anybody remembering them:

- `npm version` runs `scripts/sync-plugin-version.mjs`, which carries the new
  version into `.claude-plugin/plugin.json`, `plugin.json`,
  `gemini-extension.json` and `server.json`, and stages them, so none lands a release behind.
  It also moves the `orla-cli@<version>` pin in `README.md` and
  `skills/orla/SKILL.md`, so an agent following the skill runs the release that
  tag holds and not whatever npm `latest` is.
- `test/skills.test.js` refuses either mismatch, and checks every tool and
  argument the skills name against `contracts/mcp-personal-tools.json`.

The registry entry needed that hook: it was kept by hand, and by 0.2.1 it had
drifted to 0.1.2 with nothing going red. The registry refuses an entry whose
package version is not the published one, so the drift would have surfaced as a
failed publish rather than as a stale file.
- The release attaches `orla-<version>.mcpb`, the Claude Desktop bundle:
  `scripts/build-mcpb.mjs` zips `dist/` with a manifest written from
  `package.json`, so no third file carries the version. The bundle runs the
  stdio bridge, which signs in by itself.

`contracts/mcp-personal-tools.json` is a copy of the door's committed shape from
the backend repository. It is updated by copying that file, and the backend's own
gate is what says the copy is due.
A new tool may reach the copy before it is live; a change to a tool that already
exists only after it is live on production (`scripts/check-contract-ahead.mjs` in CI).

## What is not released from here

The server. Tools, permissions and everything about what a connection may do
live in Orla's backend. When the personal connection's tool list changes there,
that repository's own gate says so and this client is checked against it before
the change ships.
