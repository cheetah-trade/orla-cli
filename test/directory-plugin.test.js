/**
 * `plugins/orla-finance` is what the Claude directory serves. Its skills, its
 * connection and its version are copies, so this checks that they still match,
 * and that the text a person reads there sells no plan.
 */
import { test } from "node:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FILES, SKILLS } from "../scripts/sync-directory-plugin.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN = join(ROOT, "plugins", "orla-finance");
const text = (...path) => readFileSync(join(...path), "utf8");
const manifest = () => JSON.parse(text(PLUGIN, ".claude-plugin", "plugin.json"));

test("the directory plugin carries the same files as the repository", () => {
  const shipped = readdirSync(join(PLUGIN, "skills")).sort();
  if (shipped.join() !== [...SKILLS].sort().join()) throw new Error(`the plugin ships ${shipped.join(", ")}`);
  const pairs = [
    ...FILES.map((name) => [name, name]),
    ...SKILLS.map((name) => [join("skills", name, "SKILL.md"), join("skills", name, "SKILL.md")]),
  ];
  for (const [source, copy] of pairs) {
    if (text(ROOT, source) !== text(PLUGIN, copy)) {
      throw new Error(`plugins/orla-finance/${copy} differs from ${source}; run node scripts/sync-directory-plugin.mjs`);
    }
  }
});

test("the directory plugin is never behind the package", () => {
  // It may run ahead: the directory wants a new version for a listing change,
  // and a listing change is no reason to publish the same code to npm again.
  const { version } = JSON.parse(text(ROOT, "package.json"));
  const parts = (v) => v.split(".").map(Number);
  const [a, b] = [parts(manifest().version), parts(version)];
  const i = a.findIndex((n, k) => n !== b[k]);
  if (i !== -1 && !(a[i] > b[i])) throw new Error(`the directory plugin is ${manifest().version}, package.json ${version}`);
});

test("the directory plugin runs nothing on the machine", () => {
  // A lockfile or a launcher sends every version to a manual review.
  for (const name of ["package.json", "package-lock.json", "hooks"]) {
    if (existsSync(join(PLUGIN, name))) throw new Error(`plugins/orla-finance ships ${name}`);
  }
  const { orla, ...rest } = JSON.parse(text(PLUGIN, ".mcp.json")).mcpServers;
  if (Object.keys(rest).length || orla.command || orla.type !== "http") throw new Error("the plugin declares more than the door");
  if (!existsSync(join(PLUGIN, ".claude-plugin", "icon.png"))) throw new Error("the plugin has no icon");
});

test("the directory listing sells no plan and has no em dash", () => {
  const { displayName, description, privacyPolicyUrl } = manifest();
  if (!displayName || !privacyPolicyUrl) throw new Error("the manifest lacks displayName or privacyPolicyUrl");
  const pitch = /\b(upgrade|pricing|subscribe|subscription|pro plan|free trial|billing|paid plans?|orla pro|on free|free account)\b/i;
  for (const shown of [description, text(PLUGIN, "README.md")]) {
    if (pitch.test(shown)) throw new Error(`the directory would show a sales pitch: ${shown.match(pitch)[0]}`);
    if (shown.includes("\u2014")) throw new Error("em dash in the listing text");
  }
});
