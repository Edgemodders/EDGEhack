import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { WikiHome, WikiPages, wikiPageForTab } from "../src/wikiPages";

test("every EDGEhack view has a wiki page, a command and a book button on its title bar", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const views: string[] = pkg.contributes.views.edgehack.map((v: { id: string }) => v.id.replace(/^edgehack\./, ""));
  assert.deepEqual(Object.keys(WikiPages).sort(), [...views].sort());
  const commands = new Set(pkg.contributes.commands.map((c: { command: string }) => c.command));
  const titles = pkg.contributes.menus["view/title"] as { command: string; when: string; group: string }[];
  const hidden = new Set((pkg.contributes.menus.commandPalette as { command: string; when: string }[]).filter((c) => c.when === "false").map((c) => c.command));
  for (const view of views) {
    const command = `edgehack.wiki.${view}`;
    assert.ok(commands.has(command), command);
    assert.ok(titles.some((t) => t.command === command && t.when === `view == edgehack.${view}` && t.group === "navigation@9"), `${command} on the view's title bar`);
    assert.ok(hidden.has(command), `${command} hidden from the palette`);
  }
  assert.ok(commands.has("edgehack.wiki") && !hidden.has("edgehack.wiki"), "EDGEhack: Open the Wiki in the palette");
});

test("the side bar's own header book is only in EDGEkit's packaged copy, never in the source (the owner, 2026-12-24)", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const containers: string[] = pkg.contributes.viewsContainers.activitybar.map((c: { id: string }) => c.id);
  assert.equal(pkg.contributes.menus["viewContainer/title"], undefined, "VS Code shows that proposed menu as an error at every F5");
  assert.equal(pkg.enabledApiProposals, undefined, "no proposed API asked for: the Marketplace refuses it");
  assert.deepEqual(containers, ["edgehack"], "the packaged entry names EDGEhack's own container, or EDGEkit refuses it");
  assert.equal(pkg.contributes.commands.find((c: { command: string }) => c.command === "edgehack.wiki")?.icon, "$(book)");
  assert.equal(pkg.scripts.package, "node tools/package-extension.mjs", "EDGEkit's local builds run npm run package for the copy with the book");
  const script = fs.readFileSync("tools/package-extension.mjs", "utf8");
  assert.match(script, /"viewContainer\/title"/);
  assert.match(script, /const COMMAND = "edgehack\.wiki"/);
  assert.match(script, /fs\.writeFileSync\(manifest, source\)/, "package.json put back byte for byte");
  const release = fs.readFileSync(".github/workflows/release.yml", "utf8");
  assert.match(release, /ovsx publish "\$\{OPENVSX:-\$\{VSIX\}\}"/, "Open VSX gets EDGEkit's copy");
  assert.match(release, /vsce publish --packagePath "\$\{VSIX\}"/, "the Marketplace gets the plain one");
});

test("each editor tab opens its own page, the front page for anything else", () => {
  assert.equal(wikiPageForTab("edgehack.quickhack.editor"), "edgehack/editor.html");
  assert.equal(wikiPageForTab("edgehack.quickhack"), "edgehack/editor.html#two-kinds-of-quickhack");
  assert.equal(wikiPageForTab("mainThreadWebview-edgehack.quickhack"), "edgehack/editor.html#two-kinds-of-quickhack");
  assert.equal(wikiPageForTab("redcode.cr2w"), WikiHome);
  assert.equal(wikiPageForTab(undefined), WikiHome);
  assert.equal(WikiHome, "edgehack/index.html");
});

test("the editor tabs' book button shows only on EDGEhack's own tabs", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const item = (pkg.contributes.menus["editor/title"] as { command: string; when: string; group: string }[]).find((m) => m.command === "edgehack.wiki.editor");
  assert.ok(item);
  assert.equal(item.group, "navigation@99");
  assert.equal(item.when, "activeCustomEditorId =~ /^edgehack\\./ || activeWebviewPanelId =~ /edgehack\\./");
  for (const editor of pkg.contributes.customEditors as { viewType: string }[]) assert.ok(wikiPageForTab(editor.viewType) !== WikiHome, `${editor.viewType} has a page`);
});
