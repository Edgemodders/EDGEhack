import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { newHackDoc, printDoc } from "../src/document";
import { docFile } from "../src/projectDocs";
import { yamlFile } from "../src/projectFiles";
import { atlasPaths, iconsDir, onDisk } from "../src/ownIcons";
import { NEW_HACK_SCRIPT_PATH } from "../src/newHackScript";
import { packageDir } from "../src/scripts";
import { DOCS_GLOB, isCr2wText, projectQuickhacks, quickhackFiles, sharedFiles } from "../src/projectTree";
import type { ProjectRef } from "../src/types";

function scratchProject(): ProjectRef {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ehproj-"));
  return { name: "test", modName: "My Mod", file: path.join(dir, "test.cpmodproj"), dir, archive: path.join(dir, "source", "archive"), raw: path.join(dir, "source", "raw"), resources: path.join(dir, "source", "resources"), packed: path.join(dir, "packed") };
}

const put = (file: string, text = ""): void => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

test("a project with no quickhack lists none, and shares nothing", () => {
  const p = scratchProject();
  assert.deepEqual(projectQuickhacks(p), []);
  assert.deepEqual(sharedFiles(p), []);
  assert.equal(DOCS_GLOB, "source/raw/edgehack/*.quickhack.json");
});

test("the project's documents come from its own folder, a hand-placed one too, with only the files that exist", () => {
  const p = scratchProject();
  const doc = newHackDoc(p.modName, "Overheat", "Spike");
  const file = docFile(p, doc.id);
  put(file, printDoc(doc));
  // One put there by hand or another tool, and one that cannot be read.
  const other = newHackDoc(p.modName, "Overheat", "By Hand");
  put(docFile(p, other.id), printDoc(other));
  put(path.join(p.raw, "edgehack", "broken.quickhack.json"), "{ not json");
  put(path.join(p.raw, "edgehack", "notes.txt"), "not a quickhack");

  const list = projectQuickhacks(p);
  assert.deepEqual(list.map((q) => path.basename(q.file)), ["broken.quickhack.json", `${other.id}.quickhack.json`, `${doc.id}.quickhack.json`].sort());
  const broken = list.find((q) => q.file.endsWith("broken.quickhack.json"))!;
  assert.equal(broken.doc, undefined);
  assert.ok(broken.error);
  // Nothing written for it yet.
  assert.deepEqual(list.find((q) => q.file === file)!.files, []);

  put(yamlFile(p, doc.id), "# Made by EDGEhack\n");
  fs.mkdirSync(iconsDir(file, doc.id), { recursive: true });
  const icons = atlasPaths(doc.id);
  put(onDisk(p.archive, icons.xbm));
  put(onDisk(p.archive, icons.atlas));
  const files = quickhackFiles(p, file);
  assert.deepEqual(files.map((f) => f.label), ["TweakXL records", "Own icons", "Icon texture", "Icon atlas"]);
  assert.equal(files[0].rel, `source/resources/r6/tweaks/My Mod/${doc.id}.yaml`);
  assert.equal(files[1].folder, true);
  assert.equal(files[0].folder, false);
  // The other document's files are its own.
  assert.deepEqual(quickhackFiles(p, docFile(p, other.id)), []);
});

test("the shared files: the texts REDbridge names, the new quickhacks' script, the REDnode package", () => {
  const p = scratchProject();
  const texts = path.join("source", "archive", "mymod", "localization", "en-us", "onscreens", "mymod.json.json");
  put(path.join(p.dir, texts), "{}");
  assert.deepEqual(sharedFiles(p, texts).map((f) => f.label), ["Texts (onscreens)"]);
  // A texts file REDbridge names that is not there is left out.
  assert.deepEqual(sharedFiles(p, "source/archive/missing.json.json"), []);

  put(path.join(p.resources, ...NEW_HACK_SCRIPT_PATH), "// Made by EDGEhack");
  fs.mkdirSync(packageDir(p), { recursive: true });
  const shared = sharedFiles(p, texts);
  assert.deepEqual(shared.map((f) => f.label), ["Texts (onscreens)", "New quickhacks' script", "REDnode package (scripts)"]);
  assert.equal(shared[1].rel, "source/resources/r6/scripts/EDGEhack/NewQuickhacks.reds");
  assert.equal(shared[2].folder, true);
  // A full path works as well as one relative to the project.
  assert.equal(sharedFiles(p, path.join(p.dir, texts))[0].file, path.join(p.dir, texts));
});

test("a texts file in the game's own format is marked for REDcode's editor, a plain one is not (the owner's run, 2026-12-23)", () => {
  const p = scratchProject();
  const texts = path.join("source", "archive", "mymod", "edgehack", "onscreens.en-us.json");
  put(path.join(p.dir, texts), "CR2W\u0000\u0000binary");
  assert.equal(sharedFiles(p, texts)[0].cr2w, true);
  assert.equal(isCr2wText(path.join(p.dir, texts)), true);
  put(path.join(p.dir, texts), "{}");
  assert.equal(sharedFiles(p, texts)[0].cr2w, undefined);
  put(path.join(p.dir, "source", "raw", "notes.txt"), "CR2W");
  assert.equal(isCr2wText(path.join(p.dir, "source", "raw", "notes.txt")), false, "only .json and .csv are looked at");
  assert.equal(isCr2wText(path.join(p.dir, "missing.json")), false);
});
