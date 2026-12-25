// What the Project view lists (2026-12-07, the EDGE tools' Project view): the open REDcode project's quickhack
// documents, each with the files EDGEhack wrote for it, and the files the project's quickhacks share. No VS Code,
// so it has unit tests; the view is src/projectView.ts.
import * as fs from "node:fs";
import * as path from "node:path";
import type { ProjectRef } from "./types";
import type { QuickhackDoc } from "./document";
import { docFile, projectDocs, type ProjectDoc } from "./projectDocs";
import { yamlFile } from "./projectFiles";
import { atlasPaths, iconsDir, onDisk } from "./ownIcons";
import { NEW_HACK_SCRIPT_PATH } from "./newHackScript";
import { packageDir } from "./scripts";

/** Where the view looks for documents, in words for its empty text. */
export const DOCS_GLOB = "source/raw/edgehack/*.quickhack.json";

/** A file or folder EDGEhack wrote into the project. */
export interface ProjectFileRow {
  file: string;
  /** What it is, in a few words. */
  label: string;
  /** Its path in the project, with forward slashes. */
  rel: string;
  folder: boolean;
  /** A game-format (CR2W) file under a text name, such as the onscreens texts `.json`: REDcode's editor opens it, as REDcode's own Project view does. */
  cr2w?: boolean;
  /** The game path of an EDGEfx effect the quickhack plays (H7): the file is EDGEfx's, opened in EDGEfx. */
  edgefx?: string;
}

/** Whether a `.json` or `.csv` file is really a game-format file: it starts with "CR2W" (REDcode's `opensInCr2wEditor`). */
export function isCr2wText(file: string): boolean {
  const ext = path.extname(file).toLowerCase();
  if (ext !== ".json" && ext !== ".csv") return false;
  try {
    const fd = fs.openSync(file, "r");
    try {
      const head = Buffer.alloc(4);
      return fs.readSync(fd, head, 0, 4, 0) === 4 && head.toString("latin1") === "CR2W";
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return false;
  }
}

/** A quickhack document of the project, with the files written for it. */
export interface ProjectQuickhack extends ProjectDoc {
  files: ProjectFileRow[];
}

const row = (project: ProjectRef, file: string, label: string): ProjectFileRow | undefined => {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(file);
  } catch {
    return undefined;
  }
  const folder = stat.isDirectory();
  return { file, label, rel: path.relative(project.dir, file).split(path.sep).join("/"), folder, ...(!folder && isCr2wText(file) ? { cr2w: true } : {}) };
};

const idOf = (file: string): string => path.basename(file).replace(/\.quickhack\.json$/, "");

/** The files written for one document, those that exist: its TweakXL file, its own icons and their texture and atlas. */
export function quickhackFiles(project: ProjectRef, file: string): ProjectFileRow[] {
  const id = idOf(file);
  const icons = atlasPaths(id);
  return [
    row(project, yamlFile(project, id), "TweakXL records"),
    row(project, iconsDir(docFile(project, id), id), "Own icons"),
    row(project, onDisk(project.raw, icons.png), "Icon texture, before import"),
    row(project, onDisk(project.archive, icons.xbm), "Icon texture"),
    row(project, onDisk(project.archive, icons.atlas), "Icon atlas"),
  ].filter((r): r is ProjectFileRow => !!r);
}

/** The row for a quickhack's visual (H7): the EDGEfx effect it plays, when the project has it. Never one of EDGEhack's files. */
export function visualRow(project: ProjectRef, doc: QuickhackDoc | undefined): ProjectFileRow | undefined {
  const v = doc?.visuals?.[0];
  if (!v) return undefined;
  const r = row(project, path.join(project.archive, ...v.effect.split(/[\\/]/)), `Visual on land: ${path.basename(v.effect).replace(/\.effect$/i, "")} (EDGEfx)`);
  return r && !r.folder ? { ...r, edgefx: v.effect } : undefined;
}

/** The project's quickhacks, by file name, each with its files and, after them, the effect it plays. */
export function projectQuickhacks(project: ProjectRef): ProjectQuickhack[] {
  return projectDocs(project).map((d) => {
    const visual = visualRow(project, d.doc);
    return { ...d, files: [...quickhackFiles(project, d.file), ...(visual ? [visual] : [])] };
  });
}

/**
 * The files the project's quickhacks share, those that exist: the onscreens texts file (`texts`, as REDbridge's
 * loc.projectFiles names it, relative to the project or full), the script new quickhacks need, and the mod's
 * REDnode package for quickhacks with scripts.
 */
export function sharedFiles(project: ProjectRef, texts?: string): ProjectFileRow[] {
  return [
    texts ? row(project, path.resolve(project.dir, texts), "Texts (onscreens)") : undefined,
    row(project, path.join(project.resources, ...NEW_HACK_SCRIPT_PATH), "New quickhacks' script"),
    row(project, packageDir(project), "REDnode package (scripts)"),
  ].filter((r): r is ProjectFileRow => !!r);
}
