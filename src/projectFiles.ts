// Writes what a quickhack document makes into REDcode's project: the YAML under
// source/resources/r6/tweaks/<mod>/, and the texts into the project's onscreens file (made with its .xl
// by REDbridge when the project has none). No VS Code: the editor passes the project and the bridge.
import * as fs from "node:fs";
import * as path from "node:path";
import type { BridgeClient, ProjectRef } from "./types";
import type { QuickhackDoc } from "./document";
import type { TextEntry, WrittenTweaks } from "./tweaks";
import { NEW_HACK_SCRIPT_PATH } from "./newHackScript";

const MADE_BY = "# Made by EDGEhack";

export interface ProjectResult {
  /** The YAML file, or undefined when the document changes nothing. */
  yaml?: string;
  /** The onscreens file, when it was touched. */
  texts?: string;
  /** The script a new quickhack needs, when the document wrote it. */
  script?: string;
  /** The files this write added to the project: they did not exist before. */
  created: string[];
  /** The mod's REDnode package, when a quickhack of the project has a script (H3c.3). */
  scripts?: string;
  /** Quickhacks whose script file is missing, so main.mjs left them out. */
  missingScripts?: string[];
}

/** True when a file is inside a folder. */
export function isInside(file: string, folder: string): boolean {
  const rel = path.relative(folder, file);
  return !!rel && !rel.startsWith("..") && !path.isAbsolute(rel);
}

/** The entries of an onscreens file's JSON with this document's replaced, and everyone else's kept. */
export function mergeEntries(json: string, id: string, texts: TextEntry[]): string {
  const doc = JSON.parse(json);
  const root = doc?.Data?.RootChunk?.root?.Data;
  if (!root) throw new Error("The project's onscreens file is not one EDGEhack can read.");
  const prefix = `EDGEhack-${id}-`;
  const kept = ((root.entries ?? []) as { secondaryKey?: string }[]).filter((e) => !e.secondaryKey?.startsWith(prefix));
  root.entries = [
    ...kept,
    // primaryKey 0: ArchiveXL makes the key from the secondary key.
    ...texts.map((t) => ({ $type: "localizationPersistenceOnScreenEntry", femaleVariant: t.text, maleVariant: "", primaryKey: "0", secondaryKey: t.key })),
  ];
  return JSON.stringify(doc);
}

const relKey = (p: string): string => p.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase();

/**
 * The files another tool made in the project, which EDGEhack never writes (EDGEhack #4): every path under `files` in
 * EDGEquest's `.edgequest/*.made.json`, as lowercase project-relative paths with forward slashes.
 */
export function madeByOthers(projectDir: string): Set<string> {
  const out = new Set<string>();
  const dir = path.join(projectDir, ".edgequest");
  let names: string[] = [];
  try {
    names = fs.readdirSync(dir).filter((n) => n.toLowerCase().endsWith(".made.json"));
  } catch {
    return out;
  }
  for (const n of names) {
    try {
      const made = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")) as { files?: Record<string, unknown> };
      for (const f of Object.keys(made.files ?? {})) out.add(relKey(f));
    } catch {
      // a file EDGEhack cannot read names nothing
    }
  }
  return out;
}

/** The project's onscreens file EDGEhack writes: the first that exists and no other tool made. */
export function pickTextsFile(files: { file: string; exists: boolean }[], made: Set<string>): string | undefined {
  return files.find((f) => f.exists && !made.has(relKey(f.file)))?.file;
}

/** A filesystem-safe form of the mod's name for EDGEhack's own file names. */
export const safeModName = (name: string): string => name.replace(/[^A-Za-z0-9_.-]+/g, "_").replace(/^[._]+|[._]+$/g, "") || "mod";

/** EDGEhack's own onscreens file, when the project's only ones are another tool's: relative to source/archive. */
export const ownTextsArchivePath = (project: ProjectRef): string => `${safeModName(project.modName)}\\edgehack\\onscreens.en-us.json`;

/** The .xl that loads EDGEhack's own onscreens file beside the other tool's (packing puts every .xl beside the archive). */
export const ownTextsXl = (project: ProjectRef): string => path.join(project.resources, `${safeModName(project.modName)}.edgehack.archive.xl`);

export function ownTextsXlText(archivePath: string): string {
  return `# Made by EDGEhack: its quickhacks' texts, in a file of its own beside another tool's (EDGEhack #4).\nlocalization:\n  onscreens:\n    en-us: ${archivePath}\n`;
}

/**
 * The onscreens file EDGEhack's texts go in, relative to the project: the first one no other tool made. With
 * `create`, one is made when there is none: REDbridge's own (loc.newFile) in a project with no onscreens file of
 * another tool's, else EDGEhack's own beside the other tool's, with an .xl of its own. `created` lists what was made.
 */
export async function textsFileFor(project: ProjectRef, bridge: BridgeClient, create: boolean): Promise<{ file?: string; created: string[] }> {
  const files = await bridge.locProjectFiles(project.dir, "en-us");
  const made = madeByOthers(project.dir);
  const mine = pickTextsFile(files, made);
  if (mine || !create) return { file: mine, created: [] };
  const others = files.filter((f) => made.has(relKey(f.file)));
  // REDbridge's loc.newFile would add its file to the first .xl in the project, which may be another tool's.
  const othersXl = [...made].some((p) => p.endsWith(".xl"));
  if (!others.length && !othersXl) {
    const got = await bridge.locNewFile(project.dir, project.modName, "en-us");
    return { file: got.file, created: [path.join(project.dir, got.file)] };
  }
  // Another tool's project: EDGEhack makes an onscreens file of its own, named in an .xl of its own.
  const archivePath = ownTextsArchivePath(project);
  const file = path.join("source", "archive", ...archivePath.split("\\"));
  const full = path.join(project.dir, file);
  const created: string[] = [];
  const xl = ownTextsXl(project);
  if (!fs.existsSync(xl)) {
    fs.mkdirSync(path.dirname(xl), { recursive: true });
    fs.writeFileSync(xl, ownTextsXlText(archivePath));
    created.push(xl);
  }
  const template = others.find((f) => f.exists);
  if (template) {
    // Empty, from one of theirs, so the file is the same kind the game reads.
    const json = (await bridge.fileToJson(path.join(project.dir, template.file))).json;
    if (typeof json !== "string") throw new Error(`REDbridge could not read ${template.file}.`);
    const doc = JSON.parse(json);
    const root = doc?.Data?.RootChunk?.root?.Data;
    if (!root) throw new Error(`${template.file} is not an onscreens file EDGEhack can read.`);
    root.entries = [];
    fs.mkdirSync(path.dirname(full), { recursive: true });
    await bridge.fromJson(full, { json: JSON.stringify(doc) });
  } else {
    // None of theirs exists: REDbridge writes the first file an .xl names, which is EDGEhack's when theirs name none.
    const got = await bridge.locNewFile(project.dir, project.modName, "en-us");
    if (relKey(got.file) !== relKey(file)) {
      throw new Error(`The project's onscreens files belong to another tool (${got.file}): make that tool's files first.`);
    }
  }
  created.push(full);
  return { file, created };
}

/**
 * Takes a document's texts out of the onscreens files another tool made, where EDGEhack before 0.1.4 wrote them
 * (EDGEhack #4), so the same keys are not in two files. Answers the files it changed.
 */
export async function takeOutOfOthers(project: ProjectRef, bridge: BridgeClient, id: string): Promise<string[]> {
  const made = madeByOthers(project.dir);
  if (!made.size) return [];
  const changed: string[] = [];
  for (const f of await bridge.locProjectFiles(project.dir, "en-us")) {
    if (!f.exists || !made.has(relKey(f.file))) continue;
    const full = path.join(project.dir, f.file);
    const before = (await bridge.fileToJson(full)).json;
    if (typeof before !== "string" || !before.includes(`EDGEhack-${id}-`)) continue;
    const after = mergeEntries(before, id, []);
    if (after === JSON.stringify(JSON.parse(before))) continue;
    await bridge.fromJson(full, { json: after });
    changed.push(full);
  }
  return changed;
}

/** Where a document's TweakXL file goes in the project. */
export const yamlFile = (project: ProjectRef, id: string): string => path.join(project.resources, "r6", "tweaks", project.modName, `${id}.yaml`);

/** Takes a document's texts out of the project's onscreens file. Answers whether the file changed. */
export async function removeTexts(project: ProjectRef, bridge: BridgeClient, id: string): Promise<boolean> {
  const fromOthers = (await takeOutOfOthers(project, bridge, id)).length > 0;
  const existing = (await textsFileFor(project, bridge, false)).file;
  if (!existing) return fromOthers;
  const full = path.join(project.dir, existing);
  const before = (await bridge.fileToJson(full)).json;
  if (typeof before !== "string") throw new Error(`REDbridge could not read ${existing}.`);
  const after = mergeEntries(before, id, []);
  if (after === JSON.stringify(JSON.parse(before))) return fromOthers;
  await bridge.fromJson(full, { json: after });
  return true;
}

export async function writeProject(project: ProjectRef, bridge: BridgeClient, doc: QuickhackDoc, written: WrittenTweaks): Promise<ProjectResult> {
  const result: ProjectResult = { created: [] };
  const yaml = yamlFile(project, doc.id);
  if (fs.existsSync(yaml) && !fs.readFileSync(yaml, "utf8").startsWith(MADE_BY)) {
    throw new Error(`${yaml} exists and was not made by EDGEhack, so it was left alone. Move or rename it.`);
  }
  if (written.yaml) {
    if (!fs.existsSync(yaml)) result.created.push(yaml);
    fs.mkdirSync(path.dirname(yaml), { recursive: true });
    fs.writeFileSync(yaml, written.yaml);
    result.yaml = yaml;
  } else {
    fs.rmSync(yaml, { force: true });
  }

  // Never removed: another document in the project may need it, and it does nothing with no new hack.
  if (written.script) {
    const file = path.join(project.resources, ...NEW_HACK_SCRIPT_PATH);
    if (!fs.existsSync(file)) result.created.push(file);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, written.script);
    result.script = file;
  }

  const existing = (await textsFileFor(project, bridge, false)).file;
  if (existing || written.texts.length) {
    let file = existing;
    if (!file) {
      const got = await textsFileFor(project, bridge, true);
      file = got.file!;
      result.created.push(...got.created);
    }
    const full = path.join(project.dir, file);
    const before = (await bridge.fileToJson(full)).json;
    if (typeof before !== "string") throw new Error(`REDbridge could not read ${file}.`);
    const after = mergeEntries(before, doc.id, written.texts);
    if (after !== JSON.stringify(JSON.parse(before))) {
      await bridge.fromJson(full, { json: after });
      result.texts = full;
    }
  }
  await takeOutOfOthers(project, bridge, doc.id);
  return result;
}
