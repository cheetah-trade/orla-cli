/**
 * Keep the plugin for the Claude directory equal to its sources.
 *
 * The directory serves one folder of a repository and shows that folder's
 * README as the listing. This repository's root is a developer's package (a
 * CLI, a lockfile, setup notes for a dozen clients), so the directory gets a
 * folder of its own: the personal door, the five skills that need no terminal,
 * and a README written for the person who keeps the books. The directory does
 * not follow symbolic links, so the skills are copies; this script makes them
 * and `test/directory-plugin.test.js` fails when they drift.
 */
import { cpSync, copyFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN = join(ROOT, "plugins", "orla-finance");

/** The `orla` skill stays out: it drives the CLI from a terminal. */
export const SKILLS = ["orla-categorize", "orla-month-close", "orla-settle-up", "orla-start", "orla-statement-import"];

/** Files copied as they are. The icon is not here: the directory keeps the first one it saw. */
export const FILES = [".mcp.json", "LICENSE"];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of FILES) copyFileSync(join(ROOT, name), join(PLUGIN, name));
  rmSync(join(PLUGIN, "skills"), { recursive: true, force: true });
  for (const name of SKILLS) cpSync(join(ROOT, "skills", name), join(PLUGIN, "skills", name), { recursive: true });
  console.log(`plugins/orla-finance: ${SKILLS.length} skills and ${FILES.length} files copied`);
}
