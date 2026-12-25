// Visuals (H7, docs/design.md "H7 Visuals from EDGEfx: agreed"): an effect made in EDGEfx plays when the quickhack
// lands, through the mod's REDnode package. EDGEhack only names the effect: the `.effect` file is EDGEfx's, in the
// project's archive folder, and EDGEhack never writes, moves or removes it. Playing it waits on REDnode's
// `playEffect` (REDnode #76); until then a visual is kept in the document and written nowhere else.
// No VS Code, so it has unit tests (test/visuals.test.ts).
import * as fs from "node:fs";
import * as path from "node:path";
import { withVisuals, type QuickhackDoc, type Visual } from "./document";

/** An effect in the project, as EDGEfx's Project view lists it. */
export interface ProjectEffect {
  file: string;
  /** Its game path: relative to the archive folder, with backslashes, in small letters (EDGEfx's `projectFiles`). */
  path: string;
  /** Its file name without `.effect`, for the dropdown. */
  name: string;
}

/** Every `.effect` file in the project's archive folder, by game path. */
export function projectEffects(archive: string): ProjectEffect[] {
  let names: string[] = [];
  try {
    names = fs.readdirSync(archive, { recursive: true, encoding: "utf8" });
  } catch {
    return []; // a project with nothing in its archive folder yet
  }
  return names
    .filter((n) => /\.effect$/i.test(n))
    .map((n) => ({ file: path.join(archive, n), path: n.split(path.sep).join("\\").toLowerCase(), name: path.basename(n).replace(/\.effect$/i, "") }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

/** The effect a visual names, if the project has it. Game paths are matched without case, as the game does. */
export function effectOf(visual: Visual, effects: ProjectEffect[]): ProjectEffect | undefined {
  const want = visual.effect.toLowerCase();
  return effects.find((e) => e.path === want);
}

/** Warnings for a document's visuals: an effect the project no longer has. */
export function visualWarnings(doc: QuickhackDoc, effects: ProjectEffect[] | undefined): string[] {
  if (!doc.visuals?.length || !effects) return [];
  return doc.visuals.filter((v) => !effectOf(v, effects)).map((v) => `The visual's effect ${v.effect} is not in the project's archive folder: it plays nothing until it is there again (make it in EDGEfx, or Add to Project from EDGEfx's Desk).`);
}

/** A change to the On land visual, as the page and `hack_edit` make it. `effect: ""` takes the visual off. */
export interface VisualChange {
  effect?: string;
  where?: "target" | "spot";
  length?: "own" | "hack";
  /** Seconds it plays on after the target dies (at least 1), or "on". */
  atDeath?: number | "on";
  /** The tier it plays from, by its item record; the first tier's means from the first. */
  from?: string;
}

/**
 * The document with its On land visual changed (H7). Picking an effect keeps the row's other choices; a choice
 * other than the effect needs a visual already there, or it throws. `firstTier` is the family's first tier's item.
 */
export function withVisualChange(doc: QuickhackDoc, change: VisualChange, firstTier?: string): QuickhackDoc {
  const old = doc.visuals?.[0];
  if (change.effect === "") return withVisuals(doc, []);
  if (change.effect !== undefined && !/\.effect$/i.test(change.effect)) throw new Error(`A visual's effect is a game path ending in .effect, not "${change.effect}".`);
  const effect = change.effect ?? old?.effect;
  if (!effect) throw new Error("Pick the visual's effect first.");
  const next: Visual = { ...(old ?? { when: "land" as const }), when: "land", effect };
  if (change.where !== undefined) next.where = change.where;
  if (change.length !== undefined) next.length = change.length;
  if (change.atDeath !== undefined) next.atDeath = change.atDeath === "on" ? "on" : Math.max(1, Number(change.atDeath));
  if (change.from !== undefined) next.from = change.from && change.from !== firstTier ? change.from : undefined;
  return withVisuals(doc, [next]);
}

/** What the page says about where visuals stand, until REDnode's playEffect is out. */
export const VISUALS_PENDING = "Kept with the quickhack for now: it plays in the game once REDnode's playEffect is out (REDnode #76), and then the mod needs REDnode in the player's game, as a script does.";
