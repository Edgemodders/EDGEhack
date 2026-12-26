// Search and Filter in EDGEhack's side bar views (the EDGE rule of 2026-12-20, EDGEweb's CLAUDE.md, Conventions).
// Filter narrows what a view shows, the whole list or a search's hits, in place, keeping the tree: it matches what
// was typed, every word of it, in any order, in a row's name or path, case aside. It never adds a row, and stays on
// until it is cleared. Search decides what is in the view: loose words, partial names and meanings, matched against
// what a quickhack's reading says (its texts, effects, damage types), not only its name. Only the Quickhacks view has
// one: the Desk, the Project and the Library hold nothing beyond names to search. Clearing one keeps the other.
// No VS Code, so it has unit tests (test/viewFilter.test.ts); the views are quickhacksView.ts, deskView.ts,
// projectView.ts and libraryView.ts.
import type { ActionEntry, Catalog, FamilyEntry } from "./catalog";
import type { Family } from "./read";

export class Filter {
  private typed = "";
  private words: string[] = [];

  /** What was typed, as it was typed. */
  get text(): string {
    return this.typed;
  }

  get on(): boolean {
    return this.words.length > 0;
  }

  /** Sets what to keep; an empty text keeps everything. */
  set(text: string): void {
    this.typed = text.trim();
    this.words = this.typed.toLowerCase().split(/\s+/).filter(Boolean);
  }

  /** Whether a row stays: every word somewhere in its fields, together. */
  keeps(...fields: (string | undefined)[]): boolean {
    if (!this.on) return true;
    const text = fields.filter(Boolean).join("\n").toLowerCase();
    return this.words.every((w) => text.includes(w));
  }
}

/**
 * A row with rows under it (a family and its tiers, a project's quickhack and its files): kept whole when its own
 * fields hold the filter's words, otherwise with only the rows under it that hold them (its own fields counting
 * too, so "overheat lvl4" keeps Overheat's Lvl4 tier), otherwise not at all.
 */
export function narrowBranch<T>(filter: Filter, own: (string | undefined)[], children: T[], childFields: (child: T) => (string | undefined)[]): { children: T[]; whole: boolean } | undefined {
  if (filter.keeps(...own)) return { children, whole: true };
  const kept = children.filter((c) => filter.keeps(...own, ...childFields(c)));
  return kept.length ? { children: kept, whole: false } : undefined;
}

// ---- Rows kept open or folded ----

/**
 * Which rows of a view the modder opened or folded, kept by the view, since VS Code forgets a row's state once a
 * filter or a search takes it out of the view (EDGEfx's finding, efccda6). The owner's rule for every EDGE tool
 * (2026-12-25): a row folded while filtering stays folded, even when the filter's words change or it is cleared,
 * until a new filter finds something inside it; the same for a row opened. As REDcode's openRows.ts (1d6be04), with a
 * default per row, since EDGEhack's rows start open or folded by kind. VS Code reports only what the modder does,
 * never a row drawn open, so rows a filter opened by itself go back to the modder's state after it.
 */
export class RowMemory {
  /** Each row the modder opened or folded, with or without a filter: what the plain view shows. */
  private readonly plain = new Map<string, boolean>();
  /** What the modder opened and folded since a filter or a search came on; undefined with neither on. */
  private byHand: Map<string, boolean> | undefined;

  /** Says whether a filter or a search is on, before the view draws again. Off forgets the folds made under it. */
  narrow(on: boolean): void {
    if (!on) this.byHand = undefined;
    else this.byHand ??= new Map();
  }

  /** Notes a row the modder opened or folded. */
  note(key: string | undefined, open: boolean): void {
    if (key === undefined) return;
    this.plain.set(key, open);
    this.byHand?.set(key, open);
  }

  /** With no filter or search: as the modder left it, or the row's default. */
  isOpen(key: string, byDefault: boolean): boolean {
    return this.plain.get(key) ?? byDefault;
  }

  /** While a filter or a search is on: as the modder left it since then, or as the view opens it to show its matches. */
  isOpenNarrowed(key: string, byItself: boolean): boolean {
    return this.byHand?.get(key) ?? byItself;
  }
}

// ---- Search ----

/**
 * What a few loose words mean in a quickhack's terms: a search for one also finds these. A first list, kept short;
 * every word typed is still matched as it is too.
 */
const MEANINGS: { words: string[]; finds: string[] }[] = [
  { words: ["fire", "flame", "flames", "burn", "burns", "burning", "heat", "hot", "thermal"], finds: ["burn", "thermal", "overheat", "fire"] },
  { words: ["poison", "poisons", "toxic", "toxin", "acid", "chemical"], finds: ["poison", "chemical", "contagion", "toxic"] },
  { words: ["shock", "electric", "electricity", "emp", "zap", "lightning", "spark", "sparks"], finds: ["electric", "emp", "shock", "circuit"] },
  { words: ["blind", "sight", "eyes", "vision", "see"], finds: ["blind", "optics", "vision", "sight"] },
  { words: ["stun", "stop", "freeze", "slow", "legs", "immobilize"], finds: ["stun", "cripple", "movement", "immobil"] },
  { words: ["mind", "crazy", "berserk", "psycho", "madness", "frenzy"], finds: ["berserk", "cyberpsychosis", "psycho"] },
  { words: ["gun", "guns", "weapon", "weapons", "jam"], finds: ["weapon", "jam", "glitch"] },
  { words: ["forget", "memory"], finds: ["memory", "wipe"] },
  { words: ["explode", "explosion", "grenade", "boom"], finds: ["detonate", "grenade", "explo"] },
  { words: ["spread", "chain", "jump"], finds: ["spread", "contagion"] },
  { words: ["quiet", "stealth", "sneak", "distract", "distraction"], finds: ["covert", "distract"] },
  { words: ["kill", "lethal", "hurt", "damage"], finds: ["damage", "kill"] },
];

/** Splits a text into lowercase words, record names too: "Items.OverheatLvl4Program" gives items, overheat, lvl4, program. */
export function wordsOf(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter(Boolean);
}

/** The words of a search, as typed, without case. */
export const searchWords = (typed: string): string[] => typed.toLowerCase().split(/\s+/).filter(Boolean);

/** Whether every word of a search begins a word of the text, or one of its meanings does. */
export function searchMatches(text: string, words: string[]): boolean {
  const have = wordsOf(text);
  const begins = (w: string): boolean => have.some((h) => h.startsWith(w));
  return words.every((w) => {
    const plain = w.replace(/[^a-z0-9+]/g, "");
    if (!plain) return true;
    if (begins(plain)) return true;
    return MEANINGS.some((m) => m.words.includes(plain) && m.finds.some(begins));
  });
}

/** What a search looks in, for a quickhack of the game: its names, texts, effects and their damage, read once. */
export function familyText(f: Family): string {
  const out: (string | undefined)[] = [f.name, f.key, f.category, f.kind];
  for (const t of f.tiers) {
    out.push(t.quality, t.item, t.action, t.name, t.description, t.wheelName, t.wheelDescription, ...t.tooltip, ...t.notWhen);
    for (const e of t.effects) {
      if (e.shared || e.cooldown) continue;
      out.push(e.name, e.status, e.effector, e.type, ...e.tags, ...e.damage.map((d) => d.type), ...e.stats.map((s) => s.stat));
    }
    for (const p of t.passives) out.push(p.name);
  }
  return out.filter(Boolean).join("\n");
}

/** What a search looks in for a family before its reading is had: its name, category and records. */
export function familyEntryText(f: FamilyEntry): string {
  return [f.name, f.key, f.category, ...f.items.map((i) => `${i.path} ${i.quality ?? ""}`), ...f.actions].join("\n");
}

/** What a search looks in for a device or vehicle hack. */
export function actionText(a: ActionEntry): string {
  return [a.name, a.path, a.category, a.kind].join("\n");
}

/** A search's hits: the families and the device and vehicle hacks it found. */
export interface Hits {
  families: Set<string>;
  actions: Set<string>;
}

/** Runs a search over the catalog; `texts` holds what each family's reading says, by its key, where it was read. */
export function searchCatalog(c: Catalog, texts: Map<string, string>, words: string[]): Hits {
  const families = new Set<string>();
  const actions = new Set<string>();
  for (const f of c.families) if (searchMatches(`${familyEntryText(f)}\n${texts.get(f.key) ?? ""}`, words)) families.add(f.key);
  for (const a of [...c.devices, ...c.vehicles]) if (searchMatches(actionText(a), words)) actions.add(a.path);
  return { families, actions };
}

// ---- The Quickhacks view ----

/** A family as the view shows it: the tiers it keeps, and whether it keeps all of them. */
export interface ShownFamily {
  family: FamilyEntry;
  tiers: FamilyEntry["items"];
  whole: boolean;
}

/** What the Quickhacks view shows: the search's hits (or all), narrowed by the filter, and how many of how many. */
export interface ShownCatalog {
  families: ShownFamily[];
  devices: ActionEntry[];
  vehicles: ActionEntry[];
  /** Quickhacks shown (families and device and vehicle hacks). */
  shown: number;
  /** Quickhacks the filter had to narrow: the search's hits, or all. */
  of: number;
}

export function narrowCatalog(c: Catalog, filter: Filter, hits?: Hits): ShownCatalog {
  const inFamilies = hits ? c.families.filter((f) => hits.families.has(f.key)) : c.families;
  const inAction = (a: ActionEntry): boolean => !hits || hits.actions.has(a.path);
  const families: ShownFamily[] = [];
  for (const family of inFamilies) {
    const kept = narrowBranch(filter, [family.category, family.name, family.key], family.items, (i) => [i.path, i.quality]);
    if (kept) families.push({ family, tiers: kept.children, whole: kept.whole });
  }
  const keepAction = (a: ActionEntry): boolean => inAction(a) && filter.keeps(a.name, a.path, a.category);
  const devices = c.devices.filter(keepAction);
  const vehicles = c.vehicles.filter(keepAction);
  const of = inFamilies.length + c.devices.filter(inAction).length + c.vehicles.filter(inAction).length;
  return { families, devices, vehicles, shown: families.length + devices.length + vehicles.length, of };
}

// ---- What the views say ----

/**
 * A view's header and the line above its rows. The header is short ("search · filter"): the side bar cuts it at its
 * width, and the title bar's buttons cover it when the view is pointed at. The line above the rows wraps, so it holds
 * the whole state, each with its numbers.
 */
export function viewState(o: { search?: string; hits?: number; filter?: string; shown: number; of: number }): { description?: string; message?: string } {
  const short = [o.search ? "search" : "", o.filter ? "filter" : ""].filter(Boolean).join(" · ");
  const parts = [
    o.search ? `Search "${o.search}": ${o.hits ?? 0} found` : "",
    o.filter ? `Filter "${o.filter}": ${o.shown} of ${o.of}` : "",
  ].filter(Boolean);
  return { ...(short ? { description: short } : {}), ...(parts.length ? { message: parts.join(" · ") } : {}) };
}

/** The note in a view a search left empty. */
export const searchFoundNothing = (search: string): string => `The search for "${search}" found nothing. Search with other words, or Clear the Search.`;

/** The note in a view the filter left empty; `what` is what the view holds ("quickhack on the Desk"). */
export function filterEmptied(filter: string, what: string, searching = false): string {
  return searching
    ? `No ${what} the search found has every word of "${filter}" in its name or path. Clear the Filter to see the search's hits again.`
    : `No ${what} has every word of "${filter}" in its name or path. Clear the Filter to see them all again.`;
}
