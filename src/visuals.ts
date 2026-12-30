// Visuals (H7, docs/design.md "H7 Visuals from EDGEfx: agreed"): an effect made in EDGEfx plays when the quickhack
// lands, through the mod's REDnode package. EDGEhack only names the effect: the `.effect` file is EDGEfx's, in the
// project's archive folder, and EDGEhack never writes, moves or removes it. The package's main.mjs plays it with
// REDnode's `target.playEffect` (REDnode #76, released in 0.105.1; src/scripts.ts writes it), from `visualEntry`.
// No VS Code, so it has unit tests (test/visuals.test.ts).
import * as fs from "node:fs";
import * as path from "node:path";
import { withVisuals, type QuickhackDoc, type Visual } from "./document";
import { mainEffect, tierKey, type Family } from "./read";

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

/** The REDnode a mod with a visual needs: playEffect (#76) with its clean-up when a package stops. */
export const REDNODE_FOR_VISUALS = ">=0.105.1";

/** What the page and hack_describe say about how a visual plays. */
export const VISUALS_NOTE = "It plays in the game after Pack and Play, through the mod's REDnode package: the player needs REDnode 0.105.1 or later, as for a script. Try Live does not play it.";

/** How long the effect plays on one tier, in REDnode's words: its own length, or a number of seconds. */
export type VisualUntil = "own" | { seconds: number };

/** A visual as main.mjs plays it. */
export interface VisualEntry {
  /** The effect's game path. */
  effect: string;
  where: "target" | "spot";
  atDeath: number | "on";
  /** For each item `quickhacks.define` is given, lowest tier first: how long it plays there, or null below its first tier. */
  tiers: (VisualUntil | null)[];
}

/**
 * The document's On land visual for main.mjs, or undefined when it has none or the project lacks its effect (a warning
 * says so; nothing is written for it). "As long as the hack's main effect lasts" is that tier's duration, the
 * modder's own or the game's; a tier with none, or with no end, plays the effect for its own length.
 */
export function visualEntry(fam: Family, doc: QuickhackDoc, effects: ProjectEffect[]): VisualEntry | undefined {
  const v = doc.visuals?.find((x) => x.when === "land");
  const effect = v && effectOf(v, effects);
  if (!v || !effect) return undefined;
  const ranked = [...fam.tiers].filter((t) => t.item).sort((a, b) => a.rank - b.rank);
  const first = v.from ? Math.max(0, ranked.findIndex((t) => tierKey(t) === v.from)) : 0;
  const tiers = ranked.map((t, i): VisualUntil | null => {
    if (i < first) return null;
    if (v.length !== "hack") return "own";
    const seconds = doc.tiers[tierKey(t)]?.duration ?? mainEffect(t.effects)?.duration?.base;
    return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? { seconds } : "own";
  });
  return { effect: effect.path, where: v.where ?? "target", atDeath: v.atDeath ?? 1, tiers };
}
