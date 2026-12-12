/**
 * The same plugin described for ChatGPT and Codex (Agent Plugins 1.0.0).
 *
 * The Claude Code manifest in `.claude-plugin/` and the portable one at the
 * root describe ONE plugin: the same skills, the same personal door, the same
 * version. A second description drifts the way the registry entry once did
 * (`sync-plugin-version.mjs` says how), so what matters is pinned here rather
 * than left to review:
 *
 * - `mcp.json` connects to Orla's personal door and nowhere else, with no local
 *   command, exactly like `.mcp.json`: installing a finance plugin is an
 *   invitation to connect an account, and the address is where the browser lands;
 * - the portable manifest carries the release's version and the fields the
 *   directory shows a person;
 * - the text a directory shows promotes no plan and no upgrade: the ChatGPT
 *   plugin rules forbid it ("must not display subscription plans ... or promote
 *   upgrades", read 2026-09-26), and Orla's own door already cuts that sentence
 *   out of its refusals for the same reason;
 * - the repo marketplace points at a plugin that is here, and the icons it names
 *   exist.
 */
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PERSONAL_DOOR = "https://app.orla.finance/api/mcp/personal";
const read = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));

test("the portable MCP config connects to the personal door and nowhere else", () => {
  const config = read("mcp.json");
  if (config.$schema !== "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json") {
    throw new Error(`mcp.json declares schema ${config.$schema}`);
  }
  const servers = Object.entries(config.mcpServers ?? {});
  if (servers.length !== 1) throw new Error(`mcp.json declares ${servers.length} servers, expected one`);
  const [name, server] = servers[0];
  if (name !== "orla") throw new Error(`the server is named ${name}`);
  if (server.type !== "streamable-http") throw new Error(`the transport is ${server.type}`);
  if (server.url !== PERSONAL_DOOR) throw new Error(`mcp.json points at ${server.url}`);
  if (server.command || server.args) throw new Error("the plugin runs no local command");
  const claude = read(".mcp.json").mcpServers.orla;
  if (claude.url !== server.url) {
    throw new Error(`.mcp.json and mcp.json point at different doors: ${claude.url} and ${server.url}`);
  }
});

test("the portable manifest is the same plugin at the same version", () => {
  const pkg = read("package.json");
  const portable = read("plugin.json");
  const claude = read(".claude-plugin/plugin.json");
  if (portable.$schema !== "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json") {
    throw new Error(`plugin.json declares schema ${portable.$schema}`);
  }
  if (portable.name !== claude.name) throw new Error(`plugin.json is ${portable.name}, the Claude one ${claude.name}`);
  if (portable.version !== pkg.version) {
    throw new Error(`plugin.json is ${portable.version} and package.json is ${pkg.version}; they release together`);
  }
});

test("the directory card has what a person reads before installing", () => {
  const ui = read("plugin.json").extensions?.["com.openai"]?.interface;
  if (!ui) throw new Error("plugin.json has no extensions.com.openai.interface");
  const required = [
    "displayName", "shortDescription", "longDescription", "developerName", "category",
    "capabilities", "websiteURL", "privacyPolicyURL", "termsOfServiceURL", "defaultPrompt",
    "brandColor", "composerIcon", "logo",
  ];
  const missing = required.filter((k) => ui[k] === undefined || ui[k] === "");
  if (missing.length) throw new Error(`the directory card lacks ${missing.join(", ")}`);
  for (const key of ["composerIcon", "logo"]) {
    if (!ui[key].startsWith("./assets/")) throw new Error(`${key} is ${ui[key]}, not under ./assets/`);
    if (!existsSync(join(ROOT, ui[key]))) throw new Error(`${key} names ${ui[key]}, which is not here`);
  }
  for (const key of ["websiteURL", "privacyPolicyURL", "termsOfServiceURL"]) {
    if (!/^https:\/\/orla\.finance(\/|$)/.test(ui[key])) throw new Error(`${key} is ${ui[key]}`);
  }
});

test("nothing a directory shows sells a plan or has an em dash", () => {
  const portable = read("plugin.json");
  const ui = portable.extensions["com.openai"].interface;
  const texts = [portable.description, ui.shortDescription, ui.longDescription, ...ui.defaultPrompt];
  const pitch = /\b(upgrade|pricing|subscribe|subscription|pro plan|free trial|billing|paid plans?|orla pro|on free|free account)\b/i;
  for (const text of texts) {
    if (pitch.test(text)) throw new Error(`the directory would show a sales pitch: ${text}`);
    if (text.includes("—")) throw new Error(`em dash in the directory text: ${text}`);
  }
});

test("the repo marketplace points at the plugin that is here", () => {
  const market = read(".agents/plugins/marketplace.json");
  const entry = market.plugins.find((p) => p.name === read("plugin.json").name);
  if (!entry) throw new Error(`the marketplace lists ${market.plugins.map((p) => p.name).join(", ")}`);
  if (entry.source?.source !== "local" || !String(entry.source.path).startsWith("./")) {
    throw new Error(`the marketplace entry points at ${JSON.stringify(entry.source)}`);
  }
  if (!existsSync(join(ROOT, entry.source.path, "plugin.json"))) {
    throw new Error(`no plugin.json at ${entry.source.path}`);
  }
  for (const key of ["installation", "authentication"]) {
    if (!entry.policy?.[key]) throw new Error(`the marketplace entry has no policy.${key}`);
  }
  if (!entry.category) throw new Error("the marketplace entry has no category");
});

test("the Gemini CLI extension is the same door at the same version", () => {
  // The Gemini CLI gallery indexes a public repository by this file at its root
  // (geminicli.com/docs/extensions/releasing, read 2026-11-24). `httpUrl` is
  // streamable HTTP there; `url` would mean SSE and `command` a local process.
  const ext = read("gemini-extension.json");
  if (ext.name !== "orla") throw new Error(`the extension is named ${ext.name}`);
  if (ext.version !== read("package.json").version) {
    throw new Error(`gemini-extension.json is ${ext.version}; it releases with the package`);
  }
  const servers = Object.entries(ext.mcpServers ?? {});
  if (servers.length !== 1) throw new Error(`gemini-extension.json declares ${servers.length} servers, expected one`);
  const [name, server] = servers[0];
  if (name !== "orla") throw new Error(`the server is named ${name}`);
  if (server.httpUrl !== PERSONAL_DOOR) throw new Error(`gemini-extension.json points at ${server.httpUrl}`);
  if (server.url || server.command || server.args || server.headers) {
    throw new Error("the extension reaches the door over streamable HTTP only, with no local command and no headers");
  }
  // The extension signs in by our own client document for Gemini CLI, served
  // at that address by the site, so the consent page shows one stable client
  // rather than a fresh registration per machine.
  if (server.oauth?.enabled !== true || server.oauth?.clientId !== "https://orla.finance/mcp-gemini-cli.json") {
    throw new Error(`gemini-extension.json signs in as ${JSON.stringify(server.oauth)}`);
  }
  if (server.oauth.clientSecret) throw new Error("a public client carries no secret");
  if (ext.description.includes("—")) throw new Error(`em dash in the extension text: ${ext.description}`);
});

test("the Antigravity plugin is the same door at the same version", () => {
  // Antigravity reads `.antigravity-plugin/plugin.json` before a root
  // `plugin.json` (taken here by the ChatGPT and Codex one), and its MCP servers
  // only from `mcp_config.json` at the plugin root, with the endpoint in
  // `serverUrl` (antigravity.google/docs/build-plugins, read 2026-11-24).
  const plugin = read(".antigravity-plugin/plugin.json");
  if (plugin.$schema !== "https://antigravity.google/schemas/v1/plugin.json") {
    throw new Error(`.antigravity-plugin/plugin.json declares schema ${plugin.$schema}`);
  }
  if (plugin.name !== read(".claude-plugin/plugin.json").name) throw new Error(`the plugin is named ${plugin.name}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(plugin.name)) throw new Error(`${plugin.name} is not kebab-case`);
  if (plugin.version !== read("package.json").version) {
    throw new Error(`.antigravity-plugin/plugin.json is ${plugin.version}; it releases with the package`);
  }
  for (const key of ["displayName", "description", "logo", "author"]) {
    if (!plugin[key]) throw new Error(`the Antigravity manifest lacks ${key}`);
  }
  if (!existsSync(join(ROOT, plugin.logo))) throw new Error(`logo names ${plugin.logo}, which is not here`);
  const prompts = plugin.suggestedPrompts ?? [];
  if (prompts.length < 1 || prompts.length > 3) throw new Error(`${prompts.length} suggested prompts, Antigravity takes 1 to 3`);
  const pitch = /\b(upgrade|pricing|subscribe|subscription|pro plan|free trial|billing|paid plans?|orla pro|on free|free account)\b/i;
  for (const text of [plugin.displayName, plugin.description, ...prompts]) {
    if (pitch.test(text)) throw new Error(`the marketplace would show a sales pitch: ${text}`);
    if (text.includes("—")) throw new Error(`em dash in the Antigravity text: ${text}`);
  }

  const config = read("mcp_config.json");
  const servers = Object.entries(config.mcpServers ?? {});
  if (servers.length !== 1) throw new Error(`mcp_config.json declares ${servers.length} servers, expected one`);
  const [name, server] = servers[0];
  if (name !== "orla") throw new Error(`the server is named ${name}`);
  if (server.serverUrl !== PERSONAL_DOOR) throw new Error(`mcp_config.json points at ${server.serverUrl}`);
  // Antigravity signs in with its own client document; anything else here
  // (a local command, headers, a client id or secret) would be a second way in.
  const extra = Object.keys(server).filter((k) => k !== "serverUrl");
  if (extra.length) throw new Error(`mcp_config.json also sets ${extra.join(", ")}`);
});

test("the Cursor plugin is the same plugin, signs in as Cursor and ships the skills", () => {
  const cursor = read(".cursor-plugin/plugin.json");
  const pkg = read("package.json");
  if (cursor.name !== read(".claude-plugin/plugin.json").name) throw new Error(`the Cursor plugin is ${cursor.name}`);
  if (cursor.version !== pkg.version) throw new Error(`the Cursor plugin is ${cursor.version}, package.json ${pkg.version}`);
  const servers = Object.entries(cursor.mcpServers ?? {});
  if (servers.length !== 1) throw new Error(`the Cursor plugin declares ${servers.length} servers, expected one`);
  const [name, server] = servers[0];
  if (name !== "orla") throw new Error(`the server is named ${name}`);
  if (server.url !== PERSONAL_DOOR) throw new Error(`the Cursor plugin points at ${server.url}`);
  if (server.command || server.args || server.headers) throw new Error("the Cursor plugin runs no command and carries no header");
  // Grok Build (formerly Cursor) signs in by Cursor's own client document, which Orla knows by name (24.11.2026).
  if (server.auth?.CLIENT_ID !== "https://cursor.com/oauth/mcp-client.json") {
    throw new Error(`the Cursor plugin signs in as ${server.auth?.CLIENT_ID}`);
  }
  if (!existsSync(join(ROOT, cursor.logo))) throw new Error(`the logo ${cursor.logo} is not here`);
  if (cursor.skills !== "skills" || !existsSync(join(ROOT, "skills", "orla", "SKILL.md"))) {
    throw new Error("the Cursor plugin does not ship the skills");
  }
  if (/plan|upgrade|pricing|subscription/i.test(cursor.description)) throw new Error("the Cursor card promotes a plan");
});

test("the Kimi plugin is the same plugin, on the personal door, with the skills", () => {
  // Kimi Code and Kimi Work read `kimi.plugin.json` at the root
  // (kimi.com/code/docs/en/kimi-code-cli/customization/plugins.html, read
  // 2026-12-12). `name` is the plugin id, skill paths start with `./`, and an
  // `mcpServers` entry with `url` and no `transport` is an HTTP server. Kimi
  // registers itself as a public client on first sign-in, so the entry carries
  // the address and nothing else.
  const kimi = read("kimi.plugin.json");
  const pkg = read("package.json");
  if (kimi.name !== read(".claude-plugin/plugin.json").name) throw new Error(`the Kimi plugin is ${kimi.name}`);
  if (kimi.version !== pkg.version) throw new Error(`the Kimi plugin is ${kimi.version}, package.json ${pkg.version}`);
  const servers = Object.entries(kimi.mcpServers ?? {});
  if (servers.length !== 1) throw new Error(`the Kimi plugin declares ${servers.length} servers, expected one`);
  const [name, server] = servers[0];
  if (name !== "orla") throw new Error(`the server is named ${name}`);
  if (server.url !== PERSONAL_DOOR) throw new Error(`the Kimi plugin points at ${server.url}`);
  const extra = Object.keys(server).filter((k) => k !== "url");
  if (extra.length) throw new Error(`the Kimi plugin's server also sets ${extra.join(", ")}`);
  if (kimi.skills !== "./skills/" || !existsSync(join(ROOT, "skills", "orla", "SKILL.md"))) {
    throw new Error("the Kimi plugin does not ship the skills");
  }
  // Kimi reports these as diagnostics and ignores them; hooks and a system
  // prompt would run or speak on every session, which this plugin does not do.
  const unwanted = ["tools", "apps", "inject", "configFile", "hooks", "systemPrompt", "systemPromptPath", "sessionStart"];
  const present = unwanted.filter((k) => k in kimi);
  if (present.length) throw new Error(`the Kimi plugin sets ${present.join(", ")}`);
  const shown = [kimi.description, kimi.interface?.displayName, kimi.interface?.shortDescription, kimi.interface?.longDescription];
  for (const text of shown) {
    if (!text) throw new Error("the Kimi plugin lacks a text its plugin panel shows");
    if (/\b(plan|upgrade|pricing|subscription)\b/i.test(text)) throw new Error(`the Kimi card promotes a plan: ${text}`);
    if (text.includes("\u2014")) throw new Error(`em dash in the Kimi text: ${text}`);
  }
});

test("Hermes asks a person before it calls any server this plugin declares", () => {
  // Hermes Agent gives a plugin's MCP server full trust unless the manifest says
  // otherwise, and this door can change records and email clients. `untrusted`
  // makes Hermes ask before every call and refuse it when nobody can answer.
  const trust = read("plugin.json").extensions?.["com.nousresearch.hermes"]?.servers ?? {};
  const declared = Object.keys(read("mcp.json").mcpServers);
  for (const name of declared) {
    if (trust[name]?.trust !== "untrusted") {
      throw new Error(`Hermes would give the server ${name} trust ${trust[name]?.trust ?? "full (its default)"}`);
    }
  }
  const unknown = Object.keys(trust).filter((name) => !declared.includes(name));
  if (unknown.length) throw new Error(`plugin.json sets Hermes trust for ${unknown.join(", ")}, not in mcp.json`);
});

test("the skill and the README run the CLI pinned to this release", () => {
  // Hermes reviewed one commit and asked that `npx` not fetch npm `latest`: it
  // runs as a shell command, outside the client's prompt for MCP tool calls.
  const pkg = read("package.json");
  for (const path of ["README.md", "skills/orla/SKILL.md"]) {
    const text = readFileSync(join(ROOT, path), "utf8");
    const runs = [
      ...text.matchAll(/npx (?:-y )?orla-cli(@[\w.-]+)?(?![\w-])/g),
      ...text.matchAll(/"orla-cli(@[\w.-]+)?"(?=, "mcp")/g),
    ];
    if (!runs.length) throw new Error(`${path} no longer runs the CLI through npx; update this test`);
    for (const [run, pin] of runs) {
      if (pin !== `@${pkg.version}`) {
        throw new Error(`${path} runs ${run}; pin it to orla-cli@${pkg.version} (scripts/sync-plugin-version.mjs keeps it)`);
      }
    }
  }
});
