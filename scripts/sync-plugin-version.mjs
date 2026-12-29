/**
 * Carry the package version into the plugin manifest.
 *
 * Eight files in this repository name a version, and they ship together: npm
 * installs `orla-cli`, `/plugin install orla@orla` installs the skills next to
 * it, `plugin.json` is the same plugin for ChatGPT and Codex,
 * `gemini-extension.json` is the Gemini CLI extension (its gallery indexes this
 * repository by that file), `.antigravity-plugin/plugin.json` is the
 * Antigravity plugin, `kimi.plugin.json` is the Kimi plugin (Kimi Code and
 * Kimi Work read it at the root), `plugins/orla-finance` is the plugin the
 * Claude directory serves, and `server.json` is the entry a client or a
 * directory resolves the server by. `npm version`
 * only knows about the first one, so without this the others silently stay a
 * release behind: the registry entry did exactly that and sat at 0.1.2 while the
 * package was 0.2.1.
 *
 * Wired into the `version` lifecycle script, which npm runs after it bumps
 * package.json and before it commits, so the manifest lands in the same commit
 * and the same tag. `test/skills.test.js` is the check that this ran.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// The Claude Code manifest and the portable one ChatGPT and Codex read (Agent
// Plugins 1.0.0): two descriptions of one plugin, released together. The Gemini
// CLI extension is the same door described for Gemini, at the same version, and
// the Antigravity manifest (nested, since the root `plugin.json` is taken) too,
// and so is the Cursor plugin (its manifest also nests, in `.cursor-plugin/`).
const MANIFESTS = [
  join(ROOT, ".claude-plugin", "plugin.json"),
  join(ROOT, "plugin.json"),
  join(ROOT, "gemini-extension.json"),
  join(ROOT, ".antigravity-plugin", "plugin.json"),
  join(ROOT, ".cursor-plugin", "plugin.json"),
  join(ROOT, "kimi.plugin.json"),
  join(ROOT, "plugins", "orla-finance", ".claude-plugin", "plugin.json"),
];
const REGISTRY = join(ROOT, "server.json");

const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

for (const path of MANIFESTS) {
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  if (manifest.version === version) {
    console.log(`${path.slice(ROOT.length + 1)} already at ${version}`);
    continue;
  }
  const before = manifest.version;
  manifest.version = version;
  writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`${path.slice(ROOT.length + 1)} ${before} -> ${version}`);
}

const entry = JSON.parse(readFileSync(REGISTRY, "utf8"));
const before = [entry.version, ...(entry.packages ?? []).map((p) => p.version)];
entry.version = version;
for (const pkg of entry.packages ?? []) pkg.version = version;
if (before.every((v) => v === version)) {
  console.log(`registry entry already at ${version}`);
} else {
  writeFileSync(REGISTRY, JSON.stringify(entry, null, 2) + "\n");
  console.log(`registry entry ${before.join(", ")} -> ${version}`);
}

// The skill and the README tell an agent to run `npx -y orla-cli@<version>`.
// Unpinned, npx fetches whatever npm `latest` is and runs it as a shell command,
// outside the client's approval prompt for MCP tools; a directory that reviewed
// one commit would then vouch for code it never read (Hermes catalog review,
// 2026-12-11). The pin moves with each release, in the same commit and tag.
const PINNED_TEXT = [join(ROOT, "README.md"), join(ROOT, "skills", "orla", "SKILL.md")];
for (const path of PINNED_TEXT) {
  const text = readFileSync(path, "utf8");
  const next = text.replace(/orla-cli@\d+\.\d+\.\d+/g, `orla-cli@${version}`);
  if (next === text) {
    console.log(`${path.slice(ROOT.length + 1)} pins already at ${version}`);
    continue;
  }
  writeFileSync(path, next);
  console.log(`${path.slice(ROOT.length + 1)} pins -> ${version}`);
}
