// The wiki buttons' pages (src/wikiPages.ts, EDGEhack #6): wikiPageForTab over each kind of editor tab, then every
// page and heading the buttons can open, fetched from the live wiki. Run it when the wiki's EDGEhack pages change, and
// before a release:
//   npm run check:wiki
import { fileURLToPath, pathToFileURL } from "node:url";
import * as esbuild from "esbuild";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "edgehack-wiki-"));
const out = path.join(tmp, "wikiPages.mjs");
esbuild.buildSync({ entryPoints: [path.join(root, "src/wikiPages.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error" });
const w = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });

let failed = 0;
const check = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) failed++;
};
const tab = (viewType, want, what) => {
  const got = w.wikiPageForTab(viewType);
  check(got === want, `${what}: ${got}`);
};
tab("edgehack.quickhack.editor", "edgehack/editor.html", "a quickhack's document in the editor");
tab("edgehack.quickhack", "edgehack/editor.html#two-kinds-of-quickhack", "a game quickhack's read-only page");
tab("mainThreadWebview-edgehack.quickhack", "edgehack/editor.html#two-kinds-of-quickhack", "a panel's type with VS Code's prefix");
tab("edgehack.somethingElse", "edgehack/index.html", "a tab with no page of its own");
tab(undefined, "edgehack/index.html", "no tab");

// Every view has a page, and every page and heading the buttons can open, from the source, answers on the live wiki.
for (const view of ["desk", "project", "library", "quickhacks"]) check(typeof w.WikiPages[view] === "string", `the ${view} view has a page`);
const src = fs.readFileSync(path.join(root, "src/wikiPages.ts"), "utf8");
const pages = [...new Set([...src.matchAll(/"((?:edgehack\/)?[a-z-]+\.html(?:#[a-z0-9-]+)?)"/g)].map((m) => m[1]))];
const base = "https://edgemodders.ai/wiki/";
for (const p of pages) {
  const [file, anchor] = p.split("#");
  const r = await fetch(base + file).catch(() => undefined);
  const html = r?.ok ? await r.text() : "";
  const found = !anchor || html.includes(`id="${anchor}"`);
  check(!!r?.ok && found, `${p} ${r ? (r.ok ? (found ? "" : "(no such heading)") : `(${r.status})`) : "(no answer)"}`);
}
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
