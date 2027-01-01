// #8: EDGEhack declares the TweakDB records it opens in package.json's edgemodders.opens (REDcode's contract, its
// docs/api.md since 0.10.6, #22), so REDcode's TweakDB view and Open In..., EDGEdb and any EDGE tool find it for them.
import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";

test("edgemodders.opens claims quickhack items and quickhack actions (people's, devices' and vehicles') for edgehack.openQuickhack", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const opens = pkg.edgemodders?.opens as { tweakdb?: { type: string; flat?: string; is?: unknown }; files?: unknown; command: string }[];
  assert.deepEqual(opens, [
    { tweakdb: { type: "Item", flat: "itemType", is: "ItemType.Prt_Program" }, command: "edgehack.openQuickhack" },
    { tweakdb: { type: "ObjectAction", flat: "isQuickHack", is: true }, command: "edgehack.openQuickhack" },
  ], "the catalog's own tests: an item of type Prt_Program, an action with isQuickHack (devices' and vehicles' too, told apart by objectActionType)");
  const commands = new Set((pkg.contributes.commands as { command: string }[]).map((c) => c.command));
  for (const o of opens) {
    assert.ok(commands.has(o.command), `${o.command} is a command EDGEhack contributes`);
    assert.equal((o as { files?: unknown }).files, undefined, "EDGEhack opens no game files: an entry has tweakdb or files, not both");
  }
  // The menu entry stays for records REDcode does not claim for EDGEhack (such as a quickhack's status effect): on a
  // claimed one (viewItem tweakRecord.claimed) REDcode's own Open In... lists EDGEhack instead.
  const menu = (pkg.contributes.menus["view/item/context"] as { command: string; when: string }[]).find((m) => m.command === "edgehack.openQuickhackFromREDcode");
  assert.equal(menu?.when, "view == redcode.tweakdb && viewItem == tweakRecord");
});
