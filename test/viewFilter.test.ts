import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import { Records } from "../src/records";
import { readFamily } from "../src/read";
import type { Catalog } from "../src/catalog";
import { Filter, RowMemory, familyText, filterEmptied, narrowBranch, narrowCatalog, searchCatalog, searchFoundNothing, searchMatches, searchWords, viewState, wordsOf } from "../src/viewFilter";
import { fetchRecord, fetchText } from "./fixture";

const tiers = (name: string) => [
  { path: `Items.${name}Program`, rank: 0, quality: "Common" },
  { path: `Items.${name}Lvl2Program`, rank: 2, quality: "Rare" },
  { path: `Items.${name}Lvl4Program`, rank: 4, quality: "Legendary" },
];

const catalog: Catalog = {
  families: [
    { key: "Overheat", name: "Overheat", category: "Damage Hack", items: tiers("Overheat"), actions: ["QuickHack.OverheatHack"] },
    { key: "BlindProgram", name: "Reboot Optics", category: "Covert Hack", items: tiers("Blind").slice(0, 2), actions: ["QuickHack.BlindHack"] },
  ],
  devices: [{ path: "DeviceAction.TakeControlCamera", name: "Take Control", kind: "device", category: "Device Hack" }],
  vehicles: [],
};

test("the filter needs every word as typed, in any order, in the fields together", () => {
  const f = new Filter();
  assert.equal(f.on, false);
  assert.ok(f.keeps("anything"));
  f.set("  optics REBOOT ");
  assert.equal(f.text, "optics REBOOT");
  assert.ok(f.keeps("Reboot Optics"));
  assert.ok(f.keeps("Reboot", "Optics"));
  assert.ok(!f.keeps("Reboot"));
  f.set("opt reb");
  assert.ok(f.keeps("Reboot Optics"), "parts of words, as typed");
  f.set("");
  assert.equal(f.on, false);
});

test("a branch is kept whole by its own words, or with only the rows under it that hold them", () => {
  const f = new Filter();
  const kids = ["Items.OverheatLvl2Program", "Items.OverheatLvl4Program"];
  f.set("overheat");
  assert.deepEqual(narrowBranch(f, ["Overheat"], kids, (k) => [k]), { children: kids, whole: true });
  f.set("overheat lvl4");
  assert.deepEqual(narrowBranch(f, ["Overheat"], kids, (k) => [k]), { children: ["Items.OverheatLvl4Program"], whole: false });
  f.set("contagion");
  assert.equal(narrowBranch(f, ["Overheat"], kids, (k) => [k]), undefined);
});

test("the Quickhacks view's filter narrows families to their tiers and never adds a row", () => {
  const f = new Filter();
  let shown = narrowCatalog(catalog, f);
  assert.equal(shown.shown, 3);
  assert.equal(shown.of, 3);
  f.set("lvl4");
  shown = narrowCatalog(catalog, f);
  assert.deepEqual(shown.families.map((x) => x.family.key), ["Overheat"], "Reboot Optics has no Lvl4 tier here");
  assert.deepEqual(shown.families[0].tiers.map((t) => t.path), ["Items.OverheatLvl4Program"]);
  assert.equal(shown.families[0].whole, false);
  assert.deepEqual(shown.devices, []);
  assert.equal(shown.shown, 1);
  f.set("camera");
  shown = narrowCatalog(catalog, f);
  assert.deepEqual(shown.devices.map((d) => d.path), ["DeviceAction.TakeControlCamera"]);
  assert.equal(shown.families.length, 0);
  f.set("covert");
  shown = narrowCatalog(catalog, f);
  assert.equal(shown.families[0].whole, true, "its category is its own");
  assert.equal(shown.families[0].tiers.length, 2);
});

test("the filter narrows a search's hits, and counts against them", () => {
  const f = new Filter();
  const hits = { families: new Set(["Overheat"]), actions: new Set<string>() };
  let shown = narrowCatalog(catalog, f, hits);
  assert.equal(shown.of, 1);
  assert.equal(shown.shown, 1);
  f.set("optics");
  shown = narrowCatalog(catalog, f, hits);
  assert.equal(shown.shown, 0, "a filter never brings back what the search left out");
});

test("record names split into words for a search", () => {
  assert.deepEqual(wordsOf("Items.OverheatLvl4PlusPlusProgram"), ["items", "overheat", "lvl4", "plus", "plus", "program"]);
  assert.deepEqual(wordsOf("Reboot Optics, Legendary++"), ["reboot", "optics", "legendary++"]);
});

test("a search takes the start of a word, and a few meanings", () => {
  assert.ok(searchMatches("Reboot Optics", searchWords("opt")));
  assert.ok(!searchMatches("Reboot Optics", searchWords("tics")), "a search word begins a word");
  assert.ok(searchMatches("Status: Burning\nThermal", searchWords("fire")));
  assert.ok(searchMatches("Chemical damage", searchWords("Poison")));
  assert.ok(!searchMatches("Chemical damage", searchWords("fire")));
  assert.ok(searchMatches("Overheat", searchWords("overheat fire")), "Overheat is a burn's family");
  assert.ok(!searchMatches("Overheat", searchWords("overheat blind")), "every word is needed");
  assert.ok(searchMatches("anything", searchWords("  ")));
});

test("a search looks in what a quickhack's reading says, not only its name", async () => {
  const fam = await readFamily(new Records(fetchRecord, fetchText), "Zap", [
    { path: "Items.ZapProgram", rank: 0 },
    { path: "Items.ZapLvl1Program", rank: 1 },
  ]);
  const text = familyText(fam);
  const c: Catalog = { families: [{ key: "Zap", name: "Zap", category: "Damage Hack", items: [{ path: "Items.ZapProgram", rank: 0 }], actions: [] }], devices: catalog.devices, vehicles: [] };
  const texts = new Map([["Zap", text]]);
  assert.deepEqual([...searchCatalog(c, texts, searchWords("hard")).families], ["Zap"], "its wheel text");
  assert.deepEqual([...searchCatalog(c, texts, searchWords("fire")).families], ["Zap"], "a burn, by meaning");
  assert.deepEqual([...searchCatalog(c, new Map(), searchWords("fire")).families], [], "not from its name alone");
  const cam = searchCatalog(c, texts, searchWords("camera"));
  assert.deepEqual([...cam.families], []);
  assert.deepEqual([...cam.actions], ["DeviceAction.TakeControlCamera"]);
});

test("every view has Filter... and Clear the Filter on its title bar, Quickhacks Search too, and nothing is a Find", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const commands = new Map<string, { title: string; icon?: string }>(pkg.contributes.commands.map((c: { command: string; title: string; icon?: string }) => [c.command, c]));
  const title: { command: string; when: string }[] = pkg.contributes.menus["view/title"];
  const views: string[] = pkg.contributes.views.edgehack.map((v: { id: string }) => v.id.replace(/^edgehack\./, ""));
  assert.deepEqual([...views].sort(), ["desk", "library", "project", "quickhacks"]);
  const on = (command: string, view: string) => title.find((m) => m.command === command && m.when.startsWith(`view == edgehack.${view}`));
  for (const view of views) {
    assert.deepEqual(commands.get(`edgehack.${view}.filter`), { command: `edgehack.${view}.filter`, title: "Filter...", category: "EDGEhack", icon: "$(filter)" }, view);
    assert.equal(commands.get(`edgehack.${view}.clearFilter`)?.title, "Clear the Filter", view);
    // The funnel stays, so a filter can be changed, and is filled while one is on (the owner, 2026-12-25).
    assert.equal(on(`edgehack.${view}.filter`, view)?.when, `view == edgehack.${view} && !edgehack.filtering.${view}`, `${view}: the plain funnel with no filter on`);
    assert.deepEqual(commands.get(`edgehack.${view}.filterOn`), { command: `edgehack.${view}.filterOn`, title: "Filter...", category: "EDGEhack", icon: "$(filter-filled)" }, view);
    assert.equal(on(`edgehack.${view}.filterOn`, view)?.when, `view == edgehack.${view} && edgehack.filtering.${view}`, `${view}: the filled funnel while a filter is on`);
    assert.equal(on(`edgehack.${view}.clearFilter`, view)?.when, `view == edgehack.${view} && edgehack.filtering.${view}`, view);
  }
  assert.equal(commands.get("edgehack.quickhacks.search")?.title, "Search...");
  assert.equal(commands.get("edgehack.quickhacks.clearSearch")?.title, "Clear the Search");
  // One clear button, REDcode's icon (the owner, 2026-12-23): with a filter on it clears the filter and stays, then clears the search.
  for (const [id, c] of commands) if (/\.clear(Filter|Search)$/.test(id)) assert.equal(c.icon, "$(clear-all)", `${id}: the EDGE tools' clear icon`);
  const titleFull = title as { command: string; when: string; group?: string }[];
  const clearSearch = titleFull.find((m) => m.command === "edgehack.quickhacks.clearSearch");
  const clearFilter = titleFull.find((m) => m.command === "edgehack.quickhacks.clearFilter");
  assert.equal(clearSearch?.when, "view == edgehack.quickhacks && edgehack.searching.quickhacks && !edgehack.filtering.quickhacks", "Clear the Search only once no filter is on");
  assert.equal(clearSearch?.group, clearFilter?.group, "the two share one place: one button");
  for (const view of ["desk", "project", "library"]) assert.equal(commands.get(`edgehack.${view}.search`), undefined, `${view} holds only names: no Search`);
  for (const [, c] of commands) assert.ok(!/\bfind\b/i.test(c.title), `no third verb: ${c.title}`);
  // The command palette: each Clear command while it has something to clear (the owner's rule of 2026-12-23, as
  // EDGEfx's), the funnels never, and no row of look-alike Refresh entries (EDGEweb's run of 2026-12-28).
  const palette = new Map<string, string>(pkg.contributes.menus.commandPalette.map((m: { command: string; when: string }) => [m.command, m.when]));
  for (const view of views) {
    assert.equal(palette.get(`edgehack.${view}.clearFilter`), `edgehack.filtering.${view}`, `${view}: Clear the Filter in the palette while its filter is on`);
    assert.equal(palette.get(`edgehack.${view}.filter`), "false");
    assert.equal(palette.get(`edgehack.${view}.filterOn`), "false");
  }
  assert.equal(palette.get("edgehack.quickhacks.clearSearch"), "edgehack.searching.quickhacks");
  // The magnifier is filled while a search is on, as the funnel (the owner's rule, 2026-12-28): EDGEweb's shared font, carried in media/.
  assert.deepEqual(commands.get("edgehack.quickhacks.searchOn"), { command: "edgehack.quickhacks.searchOn", title: "Search...", category: "EDGEhack", icon: "$(edgehack-search-filled)" });
  assert.equal(on("edgehack.quickhacks.search", "quickhacks")?.when, "view == edgehack.quickhacks && !edgehack.searching.quickhacks");
  assert.equal(on("edgehack.quickhacks.searchOn", "quickhacks")?.when, "view == edgehack.quickhacks && edgehack.searching.quickhacks");
  assert.equal(palette.get("edgehack.quickhacks.searchOn"), "false", "the twin stays out of the palette");
  const icon = pkg.contributes.icons["edgehack-search-filled"];
  assert.deepEqual(icon.default, { fontPath: "./media/edge-search-filled.ttf", fontCharacter: "\\E001" });
  assert.ok(fs.statSync(icon.default.fontPath).size > 0, "the font is in the repo");
  assert.ok(!fs.readFileSync(".vscodeignore", "utf8").split(/\r?\n/).some((l) => /^media\b/.test(l)), "and the VSIX carries media/");
  const refreshes = [...commands].filter(([id, c]) => c.title === "Refresh" && palette.get(id) !== "false");
  assert.deepEqual(refreshes.map(([id]) => id), [], "no Refresh entries the palette cannot tell apart");
});

test("a row folded while filtering stays folded through new words and Clear, until a new filter finds something in it (the owner, 2026-12-25)", () => {
  const rows = new RowMemory();
  assert.equal(rows.isOpen("family:Overheat", false), false, "a row starts at its default");
  rows.note("family:Overheat", true);
  assert.equal(rows.isOpen("family:Overheat", false), true, "opened by hand with no filter");
  rows.narrow(true); // a filter comes on: rows open by themselves where the matches are
  assert.equal(rows.isOpenNarrowed("family:Overheat", true), true);
  rows.note("family:Overheat", false); // folded by hand while filtering
  assert.equal(rows.isOpenNarrowed("family:Overheat", true), false, "the words change: it stays folded");
  rows.narrow(true);
  assert.equal(rows.isOpenNarrowed("family:Overheat", true), false, "still the same filter or search: still folded");
  rows.narrow(false); // Clear
  assert.equal(rows.isOpen("family:Overheat", false), false, "after Clear: folded, as left");
  rows.narrow(true); // a new filter that finds something inside it
  assert.equal(rows.isOpenNarrowed("family:Overheat", true), true, "a new filter opens it to show its matches");
  rows.narrow(false);
  assert.equal(rows.isOpen("family:Overheat", false), false, "and after that filter, folded again");
  rows.note(undefined, true); // a row with no key notes nothing
});

test("the header is short, the line above the rows says it all", () => {
  assert.deepEqual(viewState({ shown: 5, of: 5 }), {});
  assert.deepEqual(viewState({ filter: "lvl4", shown: 2, of: 18 }), { description: "filter", message: 'Filter "lvl4": 2 of 18' });
  assert.deepEqual(viewState({ search: "fire", hits: 3, filter: "rare", shown: 1, of: 3 }), {
    description: "search · filter",
    message: 'Search "fire": 3 found · Filter "rare": 1 of 3',
  });
  assert.match(searchFoundNothing("zzz"), /search for "zzz" found nothing.*Clear the Search/);
  assert.match(filterEmptied("zzz", "quickhack on the Desk"), /No quickhack on the Desk has every word of "zzz".*Clear the Filter/);
  assert.match(filterEmptied("zzz", "quickhack", true), /the search found.*search's hits again/);
});
