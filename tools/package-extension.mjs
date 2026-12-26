// Packages EDGEhack with vsce, with the book in EDGEkit's side bar header put in (as REDcode's
// tools/package-extension.mjs, ca5ec7a; the owner's word for the ten tools, 2026-12-24).
//   node tools/package-extension.mjs [more arguments for vsce package]     (npm run package)
// That header's menu, viewContainer/title, is a proposed one that only EDGEkit offers. In the source, VS Code shows an
// error for it at every F5, and an installed copy logs it, so the entry is not in package.json: it is written there for
// the packaging alone, and the file is put back byte for byte, also when vsce fails. No enabledApiProposals: the
// Marketplace refuses it.
// This is the copy for EDGEkit: its local builds (they run `npm run package` and take the newest edgehack-<version>.vsix
// in the repo's root, so this keeps vsce's own name and place) and Open VSX, where EDGEkit gets its extensions. The
// release workflow packages the copy for the Marketplace, GitHub and Nexus with vsce itself, without the entry.
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const manifest = path.join(repo, "package.json");
/** The command in the header: EDGEhack: Open the Wiki, its front page (src/wiki.ts). */
const COMMAND = "edgehack.wiki";

const source = fs.readFileSync(manifest);
const args = process.argv.slice(2);
if (!args.includes("--readme-path")) args.push("--readme-path", "README.marketplace.md");

let status = 1;
try {
  const pkg = JSON.parse(source.toString("utf8"));
  const c = pkg.contributes;
  if (!c.commands.some((x) => x.command === COMMAND)) throw new Error(`package.json has no command ${COMMAND}`);
  if (c.menus["viewContainer/title"]) throw new Error("package.json already has viewContainer/title: take it out of the source, this script puts it in");
  const container = c.viewsContainers.activitybar[0].id;
  c.menus = { "viewContainer/title": [{ command: COMMAND, when: `viewContainer == workbench.view.extension.${container}`, group: "navigation" }], ...c.menus };
  fs.writeFileSync(manifest, `${JSON.stringify(pkg, null, 2)}\n`);
  const vsce = path.join(repo, "node_modules", "@vscode", "vsce", "vsce");
  status = spawnSync(process.execPath, [vsce, "package", "--no-dependencies", ...args], { cwd: repo, stdio: "inherit" }).status ?? 1;
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
} finally {
  fs.writeFileSync(manifest, source);
}
process.exit(status);
