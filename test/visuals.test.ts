import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { newDoc, parseDoc, printDoc, withVisuals } from "../src/document";
import { applyChanges } from "../src/edits";
import { renderEditor, renderVisuals } from "../src/editorHtml";
import { projectQuickhacks, visualRow } from "../src/projectTree";
import { projectFilesOf } from "../src/projectDocs";
import { Records } from "../src/records";
import { mainEffect, readFamily } from "../src/read";
import { effectOf, projectEffects, visualEntry, visualWarnings, withVisualChange } from "../src/visuals";
import type { ProjectRef } from "../src/types";
import { fetchRecord, fetchText } from "./fixture";

const family = () =>
  readFamily(new Records(fetchRecord, fetchText), "Zap", [
    { path: "Items.ZapProgram", rank: 0 },
    { path: "Items.ZapLvl1Program", rank: 1 },
  ]);

function scratchProject(): ProjectRef {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ehvis-"));
  return { name: "test", modName: "My Mod", file: path.join(dir, "test.cpmodproj"), dir, archive: path.join(dir, "source", "archive"), raw: path.join(dir, "source", "raw"), resources: path.join(dir, "source", "resources"), packed: path.join(dir, "packed") };
}
const put = (file: string, text = ""): void => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

test("a visual keeps only what differs from its defaults, and reads back as written", () => {
  const doc = withVisuals(newDoc("My Mod", "Zap"), [{ when: "land", effect: "my_mod\\fx\\blue_fire.effect", where: "target", length: "own", atDeath: 1 }]);
  assert.deepEqual(doc.visuals, [{ when: "land", effect: "my_mod\\fx\\blue_fire.effect" }]);
  const more = withVisuals(doc, [{ when: "land", effect: "my_mod\\fx\\blue_fire.effect", where: "spot", length: "hack", atDeath: 0.2, from: "Items.ZapLvl1Program" }]);
  assert.deepEqual(more.visuals, [{ when: "land", effect: "my_mod\\fx\\blue_fire.effect", where: "spot", length: "hack", from: "Items.ZapLvl1Program" }], "never under 1 s at death: 0.2 becomes 1, the default, so it is left out");
  assert.deepEqual(parseDoc(printDoc(more)).visuals, more.visuals);
  assert.equal(withVisuals(doc, []).visuals, undefined, "an empty list leaves the field out");
  assert.equal(parseDoc(printDoc(newDoc("My Mod", "Zap"))).visuals, undefined);
  assert.throws(() => parseDoc(JSON.stringify({ format: 1, id: "x", family: "Zap", tiers: {}, visuals: [{ effect: "a.mesh" }] })), /needs an effect, a game path ending in \.effect/);
  assert.throws(() => parseDoc(JSON.stringify({ format: 1, id: "x", family: "Zap", tiers: {}, visuals: [{ effect: "a.effect", where: "up" }] })), /where is "target" or "spot"/);
});

test("the On land row's changes: pick an effect, then its choices; None takes it off (the owner's At death, 2026-12-23)", () => {
  let doc = newDoc("My Mod", "Zap");
  assert.throws(() => withVisualChange(doc, { where: "spot" }), /Pick the visual's effect first/);
  doc = withVisualChange(doc, { effect: "my_mod\\fx\\blue_fire.effect" });
  doc = withVisualChange(doc, { where: "spot", atDeath: "on" });
  assert.deepEqual(doc.visuals, [{ when: "land", effect: "my_mod\\fx\\blue_fire.effect", where: "spot", atDeath: "on" }]);
  doc = withVisualChange(doc, { effect: "my_mod\\fx\\sparks.effect" });
  assert.equal(doc.visuals?.[0].where, "spot", "a new effect keeps the row's choices");
  doc = withVisualChange(doc, { atDeath: 3, from: "Items.ZapProgram" }, "Items.ZapProgram");
  assert.equal(doc.visuals?.[0].atDeath, 3);
  assert.equal(doc.visuals?.[0].from, undefined, "the first tier is the default");
  assert.throws(() => withVisualChange(doc, { effect: "my_mod\\fx\\sparks.particle" }), /ending in \.effect/);
  assert.equal(withVisualChange(doc, { effect: "" }).visuals, undefined);
});

test("the project's EDGEfx effects are listed by game path, and a visual naming a missing one is warned about", () => {
  const p = scratchProject();
  assert.deepEqual(projectEffects(p.archive), [], "no archive folder yet");
  put(path.join(p.archive, "my_mod", "fx", "Blue_Fire.effect"));
  put(path.join(p.archive, "my_mod", "fx", "blue_fire.particle"));
  put(path.join(p.archive, "my_mod", "fx", "sparks.effect"));
  const effects = projectEffects(p.archive);
  assert.deepEqual(effects.map((e) => [e.path, e.name]), [["my_mod\\fx\\blue_fire.effect", "Blue_Fire"], ["my_mod\\fx\\sparks.effect", "sparks"]]);
  const doc = withVisualChange(newDoc("My Mod", "Zap"), { effect: "MY_MOD\\fx\\blue_fire.effect" });
  assert.equal(effectOf(doc.visuals![0], effects)?.name, "Blue_Fire", "matched without case, as the game does");
  assert.deepEqual(visualWarnings(doc, effects), []);
  const gone = withVisualChange(doc, { effect: "my_mod\\fx\\gone.effect" });
  assert.match(visualWarnings(gone, effects)[0], /my_mod\\fx\\gone\.effect is not in the project's archive folder/);
  assert.deepEqual(visualWarnings(gone, undefined), [], "off a project, nothing to check against");
});

test("the Visuals section: None and the project's effects, then the row's choices; on the Desk it asks for a project", async () => {
  const fam = await family();
  const effects = [{ file: "x", path: "my_mod\\fx\\blue_fire.effect", name: "blue_fire" }];
  let doc = newDoc("My Mod", "Zap");
  let html = renderVisuals(fam, doc, { inProject: true, effects, edgefx: true });
  assert.match(html, /<option value="" selected>None<\/option>/);
  assert.match(html, /<option value="my_mod\\fx\\blue_fire\.effect">blue_fire/);
  assert.doesNotMatch(html, /data-visual-where/, "no choices before an effect");
  doc = withVisualChange(doc, { effect: "my_mod\\fx\\blue_fire.effect", atDeath: "on" });
  html = renderVisuals(fam, doc, { inProject: true, effects, edgefx: true });
  assert.match(html, /value="my_mod\\fx\\blue_fire\.effect" selected/);
  for (const d of ["data-visual-where", "data-visual-length", "data-visual-death", "data-visual-from", "data-visual-open", "data-visual-play"]) assert.match(html, new RegExp(d), d);
  assert.doesNotMatch(html, /data-visual-seconds/, "Plays on has no seconds");
  assert.doesNotMatch(renderVisuals(fam, doc, { inProject: true, effects, edgefx: false }), /data-visual-play/, "Play needs EDGEfx");
  // Stop beside Play once it was pressed (EDGEweb's run, 2026-12-29: a looping effect plays on), and not before.
  assert.doesNotMatch(html, /data-visual-stop/, "no Stop before Play");
  assert.match(renderVisuals(fam, doc, { inProject: true, effects, edgefx: true, playing: true }), /data-visual-play[^>]*>Play<\/button> <button data-visual-stop[^>]*>Stop<\/button>/);
  assert.doesNotMatch(renderVisuals(fam, doc, { inProject: true, effects, edgefx: false, playing: true }), /data-visual-stop/, "Stop needs EDGEfx too");
  assert.match(renderVisuals(fam, withVisualChange(doc, { effect: "my_mod\\fx\\gone.effect" }), { inProject: true, effects, edgefx: true }), /gone\.effect \(not in the project\)/);
  assert.match(renderVisuals(fam, doc, { inProject: false, effects: [], edgefx: true }), /add it to a project first/);
  assert.match(renderEditor(fam, doc, { all: new Map() }, 1), /<h2>Visuals<\/h2>[\s\S]*REDnode 0\.105\.1 or later/, "the page says the player needs REDnode 0.105.1");
  assert.doesNotMatch(renderEditor(fam, doc, { all: new Map() }, 1), /#76/, "no longer waiting on REDnode #76");
});

test("H7: what main.mjs plays: the effect, where, at death, and how long on each tier from the one it starts at", async () => {
  const fam = await family();
  const effects = [{ file: "x", path: "my_mod\\fx\\blue_fire.effect", name: "blue_fire" }];
  const base = newDoc("My Mod", "Zap");
  assert.equal(visualEntry(fam, base, effects), undefined, "no visual");
  const doc = withVisualChange(base, { effect: "MY_MOD\\fx\\Blue_Fire.effect" });
  assert.equal(visualEntry(fam, doc, []), undefined, "its effect not in the project: nothing is written for it");
  assert.deepEqual(visualEntry(fam, doc, effects), { effect: "my_mod\\fx\\blue_fire.effect", where: "target", atDeath: 1, tiers: ["own", "own"] }, "the project's path, and the defaults");
  const later = withVisualChange(doc, { where: "spot", atDeath: "on", from: "Items.ZapLvl1Program" }, "Items.ZapProgram");
  assert.deepEqual(visualEntry(fam, later, effects), { effect: "my_mod\\fx\\blue_fire.effect", where: "spot", atDeath: "on", tiers: [null, "own"] }, "nothing below the tier it starts from");
  // As long as the hack's main effect lasts: the modder's own duration on a tier wins over the game's.
  const hack = withVisualChange(doc, { length: "hack" });
  const own = { ...hack, tiers: { ...hack.tiers, "Items.ZapProgram": { duration: 7 } } };
  const tiers = visualEntry(fam, own, effects)!.tiers;
  assert.deepEqual(tiers[0], { seconds: 7 });
  const game = [...fam.tiers].filter((t) => t.item).sort((a, b) => a.rank - b.rank)[1];
  const gameSeconds = mainEffect(game.effects)?.duration?.base;
  assert.deepEqual(tiers[1], typeof gameSeconds === "number" && Number.isFinite(gameSeconds) && gameSeconds > 0 ? { seconds: gameSeconds } : "own", "the game's duration, or its own length when the tier has none");
});

test("the Project view shows the effect a quickhack plays, and Remove from Project never takes EDGEfx's file", () => {
  const p = scratchProject();
  const effect = path.join(p.archive, "my_mod", "fx", "blue_fire.effect");
  put(effect);
  const doc = withVisualChange({ ...newDoc("My Mod", "Zap"), id: "my_mod_zap" }, { effect: "my_mod\\fx\\blue_fire.effect" });
  assert.deepEqual(visualRow(p, doc), { file: effect, label: "Visual on land: blue_fire (EDGEfx)", rel: "source/archive/my_mod/fx/blue_fire.effect", folder: false, edgefx: "my_mod\\fx\\blue_fire.effect" });
  assert.equal(visualRow(p, withVisualChange(doc, { effect: "my_mod\\fx\\gone.effect" })), undefined, "a missing effect has no row");
  put(path.join(p.raw, "edgehack", "my_mod_zap.quickhack.json"), printDoc(doc));
  const [q] = projectQuickhacks(p);
  assert.equal(q.files.at(-1)?.edgefx, "my_mod\\fx\\blue_fire.effect");
  assert.ok(!projectFilesOf(p, "my_mod_zap").some((f) => path.resolve(f) === path.resolve(effect)), "EDGEfx's file is never EDGEhack's to remove");
});

test("hack_edit's visual change, with the tier named as the page names it", async () => {
  const fam = await family();
  const ctx = { fam, added: async () => [] };
  const { doc, done } = await applyChanges(newDoc("My Mod", "Zap"), [{ op: "visual", effect: "my_mod\\fx\\blue_fire.effect", where: "spot", atDeath: 2, from: "Uncommon" }], ctx);
  assert.deepEqual(doc.visuals, [{ when: "land", effect: "my_mod\\fx\\blue_fire.effect", where: "spot", atDeath: 2, from: "Items.ZapLvl1Program" }]);
  assert.deepEqual(done, ["visual on land: my_mod\\fx\\blue_fire.effect"]);
  await assert.rejects(applyChanges(newDoc("My Mod", "Zap"), [{ op: "visual", where: "spot" }], ctx), /Change 1 \(visual\): Pick the visual's effect first/);
  const off = await applyChanges(doc, [{ op: "visual", effect: "" }], ctx);
  assert.equal(off.doc.visuals, undefined);
});
