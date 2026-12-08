// EDGEhack #4: the onscreens file EDGEhack writes is its own, never one another tool (EDGEquest) made.
import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { madeByOthers, ownTextsArchivePath, pickTextsFile, removeTexts, safeModName, textsFileFor } from "../src/projectFiles";
import type { BridgeClient, ProjectRef } from "../src/types";

function scratchProject(modName = "My Mod"): ProjectRef {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ehtexts-"));
  return { name: "test", modName, file: path.join(dir, "test.cpmodproj"), dir, archive: path.join(dir, "source", "archive"), raw: path.join(dir, "source", "raw"), resources: path.join(dir, "source", "resources"), packed: path.join(dir, "packed") };
}

const put = (file: string, text = ""): void => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

const QUEST_TEXTS = "source\\archive\\mod\\edgemodders\\eq_test\\loc\\en-us\\onscreens.json";

function questProject(): ProjectRef {
  const p = scratchProject();
  put(path.join(p.dir, ".edgequest", "eq_test.made.json"), JSON.stringify({
    story: "eq_test.quest.yaml",
    files: {
      "source/archive/mod/edgemodders/eq_test/loc/en-us/onscreens.json": "e354",
      "source/resources/eq_test.archive.xl": "17ea",
    },
  }));
  return p;
}

const onscreens = (entries: object[] = []): string =>
  JSON.stringify({ Header: {}, Data: { RootChunk: { root: { Data: { $type: "localizationPersistenceOnScreenEntries", entries } } } } });

/** A stand-in REDbridge: files by path relative to the project, and what was written. */
function stubBridge(p: ProjectRef, files: { file: string; exists: boolean }[], texts: Record<string, string> = {}) {
  const written: Record<string, string> = {};
  const newFiles: string[] = [];
  const bridge = {
    locProjectFiles: async () => files.map((f) => ({ ...f, xl: null })),
    fileToJson: async (full: string) => ({ json: written[full] ?? texts[path.relative(p.dir, full)] }),
    fromJson: async (full: string, o: { json: string }) => {
      written[full] = o.json;
      return {};
    },
    locNewFile: async () => {
      const f = files.find((x) => !x.exists)?.file ?? "source\\archive\\My_Mod\\localization\\en-us.json";
      newFiles.push(f);
      return { file: f, created: true, xl: null, xlWritten: false };
    },
  } as unknown as BridgeClient;
  return { bridge, written, newFiles };
}

test("the files EDGEquest made are read from .edgequest/*.made.json", () => {
  const p = questProject();
  const made = madeByOthers(p.dir);
  assert.ok(made.has("source/archive/mod/edgemodders/eq_test/loc/en-us/onscreens.json"));
  assert.ok(made.has("source/resources/eq_test.archive.xl"));
  assert.equal(madeByOthers(scratchProject().dir).size, 0);
});

test("EDGEhack picks the first onscreens file no other tool made", () => {
  const made = new Set(["source/archive/mod/edgemodders/eq_test/loc/en-us/onscreens.json"]);
  assert.equal(pickTextsFile([{ file: QUEST_TEXTS, exists: true }], made), undefined);
  assert.equal(pickTextsFile([{ file: QUEST_TEXTS, exists: true }, { file: "source\\archive\\mine.json", exists: true }], made), "source\\archive\\mine.json");
  assert.equal(pickTextsFile([{ file: "source\\archive\\mine.json", exists: false }], made), undefined);
  assert.equal(safeModName("My Mod!"), "My_Mod");
});

test("in a project with no other tool's files, REDbridge makes the file as before", async () => {
  const p = scratchProject();
  const { bridge, newFiles } = stubBridge(p, []);
  const got = await textsFileFor(p, bridge, true);
  assert.equal(got.file, "source\\archive\\My_Mod\\localization\\en-us.json");
  assert.equal(newFiles.length, 1);
});

test("beside EDGEquest's texts, EDGEhack makes its own file and .xl, and never writes EDGEquest's", async () => {
  const p = questProject();
  const { bridge, written, newFiles } = stubBridge(p, [{ file: QUEST_TEXTS, exists: true }], { [QUEST_TEXTS]: onscreens([{ secondaryKey: "eq_test_line" }]) });
  assert.equal((await textsFileFor(p, bridge, false)).file, undefined, "nothing of EDGEhack's yet");
  const got = await textsFileFor(p, bridge, true);
  assert.equal(newFiles.length, 0, "not through loc.newFile, which would name it in EDGEquest's .xl");
  assert.equal(got.file, path.join("source", "archive", "My_Mod", "edgehack", "onscreens.en-us.json"));
  const own = path.join(p.dir, got.file!);
  assert.deepEqual(JSON.parse(written[own]).Data.RootChunk.root.Data.entries, [], "made empty from EDGEquest's");
  assert.equal(written[path.join(p.dir, QUEST_TEXTS)], undefined, "EDGEquest's file untouched");
  const xl = fs.readFileSync(path.join(p.resources, "My_Mod.edgehack.archive.xl"), "utf8");
  assert.match(xl, /onscreens:\n {4}en-us: My_Mod\\edgehack\\onscreens\.en-us\.json/);
  assert.equal(ownTextsArchivePath(p), "My_Mod\\edgehack\\onscreens.en-us.json");
  assert.equal(fs.existsSync(path.join(p.resources, "eq_test.archive.xl")), false, "EDGEquest's .xl not written");
});

test("texts EDGEhack wrote into EDGEquest's file before are taken out of it", async () => {
  const p = questProject();
  const quest = onscreens([{ secondaryKey: "eq_test_line" }, { secondaryKey: "EDGEhack-zap-name" }, { secondaryKey: "EDGEhack-other-name" }]);
  const { bridge, written } = stubBridge(p, [{ file: QUEST_TEXTS, exists: true }], { [QUEST_TEXTS]: quest });
  assert.equal(await removeTexts(p, bridge, "zap"), true);
  const left = JSON.parse(written[path.join(p.dir, QUEST_TEXTS)]).Data.RootChunk.root.Data.entries.map((e: { secondaryKey: string }) => e.secondaryKey);
  assert.deepEqual(left, ["eq_test_line", "EDGEhack-other-name"]);
});
