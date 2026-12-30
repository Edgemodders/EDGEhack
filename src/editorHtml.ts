// The quickhack editor's HTML, pure (no VS Code): the document's values in inputs, the game's beside
// them, and below them the read-only panels of what the game has. Each input names what it sets; the
// page's script (media/editor.js) sends the changes to the host, which edits the document.
import { LINE_MAX, type IconLook, type QuickhackDoc, type TierField } from "./document";
import { DEFAULT_DISABLED_TEXT, ScriptFunction } from "./scripts";
import { effectOf, VISUALS_PENDING, type ProjectEffect } from "./visuals";
import { LOOKS } from "./ownIcons";
import { PROMPTS, WORDS } from "./iconPrompts";
import { ADDED_FIELDS, DAMAGE_TYPES, type AddedField } from "./document";
import { mainEffect, tierKey, type Family, type IconRef, type Tier } from "./read";
import { esc, img, rec, tierPanel } from "./pageHtml";
import { newItemPath } from "./tweaks";
import { vendorCount, type Sales } from "./getit";
import { words } from "./records";
import { addedGameValue, builtDefault, builtFields, builtOffMachines, builtSummary, effectSummary, keptOffMachines, STAT_CHOICES, worthAdding, type ResolvedAdded } from "./effects";

/** What the game has for one of a tier's numbers, or undefined when the tier has none to change. */
export function gameValue(t: Tier, field: TierField): number | undefined {
  const main = mainEffect(t.effects);
  switch (field) {
    case "ram":
      return t.ram?.base;
    case "upload":
      return t.upload?.base;
    case "damage":
      return main?.damage[0]?.perHit;
    case "duration":
      return main?.duration && isFinite(main.duration.base) ? main.duration.base : undefined;
    case "bossRam":
      return t.boss?.ram?.base;
    case "bossUpload":
      return t.boss?.upload?.base;
  }
}

const key = (t: Tier): string => t.item ?? t.action;

const ROWS: { field: TierField; label: string; unit: string; hint?: string }[] = [
  { field: "ram", label: "RAM", unit: "" },
  { field: "upload", label: "Upload", unit: "s" },
  { field: "duration", label: "Duration", unit: "s", hint: "How long its main effect lasts on the target. Tiers that share a status effect share this" },
  { field: "damage", label: "Damage a hit", unit: "", hint: "For damage over time, a tick. The game's tooltip gives it a second" },
  { field: "bossRam", label: "Against bosses: RAM", unit: "", hint: "Left empty, a boss gets the same change as the tier" },
  { field: "bossUpload", label: "Against bosses: upload", unit: "s", hint: "Left empty, a boss gets the same change as the tier" },
];

function numberCell(doc: QuickhackDoc, t: Tier, i: number, field: TierField): string {
  const game = gameValue(t, field);
  if (game === undefined) return `<td data-tier="${i}"><span class="none">none</span></td>`;
  const value = doc.tiers[key(t)]?.[field];
  return `<td data-tier="${i}"><input type="number" min="0" step="any" data-tier-key="${esc(key(t))}" data-field="${field}" data-game="${esc(game)}" placeholder="${esc(game)}" value="${value === undefined ? "" : esc(value)}"></td>`;
}

export interface EditorIcons {
  /** Icons of the game's records, by atlas|part, as the read-only panels use. */
  all: Map<string, string>;
  /** What the document's icons show now. */
  item?: string;
  wheel?: string;
  /** The status icon shown now: its own, or the main effect's. */
  status?: string;
}

/**
 * One icon's figure: what it shows, Change (the game's icons; not for Status), Upload (H3b), and Original.
 * Wheel and Status take a switch that makes black see-through, for a white-on-black picture.
 */
function iconChoice(which: IconLook, label: string, src: string | undefined, changed: boolean): string {
  const look = LOOKS[which];
  const shown = src ? `<img class="icon" src="${esc(src)}" alt="${esc(label)}">` : `<span class="icon blank"></span>`;
  const change = which === "status" ? "" : `<button data-icon="${which}">Change...</button> `;
  const black = which === "item" ? "" : `<label class="black" title="For a white picture on black: the black becomes see-through, as the game's ${esc(label.toLowerCase())} icons are"><input type="checkbox" data-icon-black="${which}"> Black is see-through</label>`;
  return `<figure data-icon-figure="${which}"${changed ? ' class="changed"' : ""}>${shown}<figcaption>${esc(label)} <small>${look.width} x ${look.height}</small><br>
${change}<button data-icon-upload="${which}" data-width="${look.width}" data-height="${look.height}" title="A PNG or JPG, fitted to ${look.width} x ${look.height}">Upload...</button> <button data-icon-generate="${which}" title="Drawn by OpenAI's GPT Image from your words: one paid image on your account">Generate...</button> <button data-icon-reset="${which}"${changed ? "" : " hidden"}>Original</button>${black ? `<br>${black}` : ""}</figcaption></figure>`;
}

/**
 * Generate's panel (H3b.3): the words, the cost, Show the Prompt, and the results beside the icons shown
 * now, each with Keep and Try Again. The looks' prompts, sizes and fits ride along as data, so the
 * page shows the whole prompt as the modder types and fits each result as the look wants.
 */
function generatePanel(frame?: string): string {
  const looks = Object.fromEntries(
    (Object.keys(PROMPTS) as IconLook[]).map((k) => [k, { ...PROMPTS[k], width: LOOKS[k].width, height: LOOKS[k].height, label: LOOKS[k].label, words: WORDS }]),
  );
  return `<div class="generate" data-generate data-looks="${esc(JSON.stringify(looks))}"${frame ? ` data-frame="${esc(frame)}"` : ""} hidden>
<p class="generate-title" data-generate-title></p>
<label class="words">What the icon shows <input type="text" maxlength="300" data-generate-words placeholder="a skull made of static"></label>
<p class="generate-error" data-generate-error role="alert" hidden></p>
<p><button class="primary main" data-generate-go>Generate</button> <button data-generate-cancel hidden>Cancel</button> <button data-generate-close>Close</button></p>
<p class="foot" data-generate-cost></p>
<details data-generate-prompt-box><summary>Show the Prompt</summary><pre class="prompt" data-generate-prompt></pre></details>
<div class="results" data-generate-results></div>
<p data-generate-keep-all-row hidden><button data-generate-keep-all>Keep All</button></p>
</div>`;
}

const ADDED_ROWS: Record<AddedField, { label: string; unit: string; hint?: string }> = {
  duration: { label: "Duration", unit: "s" },
  stacks: { label: "Stacks", unit: "", hint: "How many times it can stack on the target" },
  damage: { label: "Damage a hit", unit: "", hint: "For damage over time, a tick. The same scale as the Numbers above: the game lowers it by the target's level and armor, as it does for its own quickhacks" },
  every: { label: "Seconds between hits", unit: "s", hint: "0.5 is two hits a second. H3.5's spike ran 0.1 with no hits bunching" },
  value: { label: "Value", unit: "", hint: "" },
  chance: { label: "Chance", unit: "%", hint: "Rolled once on each upload, on each target" },
};

/** A built effect's card (H3.5): its kind's choices, then its numbers by tier, each starting from EDGEhack's default. */
function builtCard(fam: Family, r: ResolvedAdded): string {
  const id = esc(r.entry.id);
  const b = r.entry.build!;
  const head = fam.tiers.map((t, i) => `<th data-tier="${i}">${esc(t.quality ?? `Tier ${i + 1}`)}</th>`).join("");
  const onRow = `<tr><th scope="row" title="Clear a box to leave this effect off that tier">On this tier</th>${fam.tiers
    .map((t, i) => `<td data-tier="${i}"><input type="checkbox" data-added-on="${id}" data-added-tier="${esc(tierKey(t))}"${r.entry.off?.includes(tierKey(t)) ? "" : " checked"}></td>`)
    .join("")}</tr>`;
  const stat = b.kind === "stat" ? STAT_CHOICES[b.stat ?? ""] : undefined;
  const rows = builtFields(b)
    .map((f) => {
      const row = f === "value" && stat ? { label: stat.label, unit: stat.unit === "times" ? "times normal" : "added", hint: stat.hint } : ADDED_ROWS[f];
      const base = builtDefault(b, f);
      const cells = fam.tiers
        .map((t, i) => {
          const key = tierKey(t);
          const value = r.entry.values?.[key]?.[f];
          // A stat change may lower a stat, so its value may be negative.
          return `<td data-tier="${i}"><input type="number"${f === "value" ? "" : ' min="0"'}${f === "chance" ? ' max="100"' : ""} step="any" data-added="${id}" data-added-tier="${esc(key)}" data-added-field="${f}" data-game="${esc(base ?? "")}" placeholder="${esc(base ?? "")}" value="${value === undefined ? "" : esc(value)}"></td>`;
        })
        .join("");
      return `<tr><th scope="row"${row.hint ? ` title="${esc(row.hint)}"` : ""}>${esc(row.label)}${row.unit ? ` <span class="none">(${esc(row.unit)})</span>` : ""}<button class="all" data-added-all="${id}" data-added-field="${f}" title="Give every tier the selected tier's value">All tiers</button></th>${cells}</tr>`;
    })
    .join("");
  let choices = "";
  if (b.kind === "damage") {
    choices = `<label class="who">Damage type <select data-added-build="${id}" data-build-field="damageType">${DAMAGE_TYPES.map((d) => `<option value="${d}"${d === b.damageType ? " selected" : ""}>${d}</option>`).join("")}</select></label>`;
    if (b.damageType === "Electric") choices += ` <label class="who"><input type="checkbox" data-added-build="${id}" data-build-field="sparks"${b.sparks ? " checked" : ""}> Sparks as it starts</label>`;
  } else if (b.kind === "stat") {
    choices = `<label class="who">Stat <select data-added-build="${id}" data-build-field="stat">${Object.entries(STAT_CHOICES)
      .map(([k, c]) => `<option value="${k}"${k === b.stat ? " selected" : ""}>${esc(c.label)}</option>`)
      .join("")}</select></label>`;
  }
  const kept = builtOffMachines(r) ? " Its damage stays off machines (androids, drones and mechs)." : "";
  const what = b.kind === "chance" ? "Built by EDGEhack: a short carrier of its own on each tier, which rolls the chance and applies the status effect." : "Built by EDGEhack: a status effect of its own on each tier.";
  return `<div class="added" data-added-card="${id}">
<div class="effect"><span class="icon small blank"></span><div>
<b>${esc(r.name)}</b>${b.kind === "chance" && b.applies ? ` ${rec(b.applies, "record")}` : ""} <button class="remove" data-added-remove="${id}">Remove</button>
<p class="facts">${esc(builtSummary(r))}</p>
<p class="facts" data-added-uses>${esc(what + kept)}</p>
${choices}
</div></div>
<table class="numbers"><thead><tr><th></th>${head}</tr></thead><tbody>${onRow}${rows}</tbody></table>
</div>`;
}

/** Which record each tier uses: the game's, or a copy with changed numbers, or always a copy for a poison or bleed (H3.4b). */
function usesWhat(fam: Family, r: ResolvedAdded): string {
  const copied = fam.tiers.filter((t) => {
    if (r.entry.off?.includes(tierKey(t))) return false;
    const values = r.entry.values?.[tierKey(t)];
    return !!values && ADDED_FIELDS.some((f) => values[f] !== undefined && values[f] !== addedGameValue(r.byTier.get(tierKey(t)), f));
  });
  const names = copied.map((t) => t.quality ?? t.rank).join(", ");
  if ([...r.byTier.values()].some(keptOffMachines)) {
    return `A copy of its own on each tier, which keeps its damage off machines.${copied.length ? ` Numbers changed on ${names}.` : ""}`;
  }
  if (!copied.length) return "Uses the game's record.";
  return copied.length === fam.tiers.length ? "A copy of its own on every tier." : `A copy of its own on ${names}; the game's record elsewhere.`;
}

function addedCard(fam: Family, r: ResolvedAdded, icons: Map<string, string>): string {
  const id = esc(r.entry.id);
  const top = [...r.byTier.values()].pop();
  if (top && r.entry.build) return builtCard(fam, r);
  if (!top) {
    return `<div class="added" data-added-card="${id}"><p class="none">${esc(r.problem ?? r.name)}</p><button data-added-remove="${id}">Remove</button></div>`;
  }
  const head = fam.tiers.map((t, i) => `<th data-tier="${i}">${esc(t.quality ?? `Tier ${i + 1}`)}</th>`).join("");
  const onRow = `<tr><th scope="row" title="Clear a box to leave this effect off that tier">On this tier</th>${fam.tiers
    .map((t, i) => {
      const key = tierKey(t);
      return `<td data-tier="${i}">${r.byTier.has(key) ? `<input type="checkbox" data-added-on="${id}" data-added-tier="${esc(key)}"${r.entry.off?.includes(key) ? "" : " checked"}>` : `<span class="none">none</span>`}</td>`;
    })
    .join("")}</tr>`;
  const rows = ADDED_FIELDS.filter((f) => [...r.byTier.values()].some((e) => addedGameValue(e, f) !== undefined))
    .map((f) => {
      const row = ADDED_ROWS[f];
      const cells = fam.tiers
        .map((t, i) => {
          const key = tierKey(t);
          const game = addedGameValue(r.byTier.get(key), f);
          if (game === undefined) return `<td data-tier="${i}"><span class="none">none</span></td>`;
          const value = r.entry.values?.[key]?.[f];
          return `<td data-tier="${i}"><input type="number" min="0" step="any" data-added="${id}" data-added-tier="${esc(key)}" data-added-field="${f}" data-game="${esc(game)}" placeholder="${esc(game)}" value="${value === undefined ? "" : esc(value)}"></td>`;
        })
        .join("");
      return `<tr><th scope="row"${row.hint ? ` title="${esc(row.hint)}"` : ""}>${esc(row.label)}${row.unit ? ` <span class="none">(${row.unit})</span>` : ""}<button class="all" data-added-all="${id}" data-added-field="${f}" title="Give every tier the selected tier's change">All tiers</button></th>${cells}</tr>`;
    })
    .join("");
  const who = r.entry.from
    ? ""
    : `<label class="who">Goes on <select data-added-who="${id}"><option value="target"${top.on === "target" ? " selected" : ""}>the target</option><option value="V"${top.on === "V" ? " selected" : ""}>V</option></select></label>`;
  const icon = top.icon && icons.has(`${top.icon.atlas}|${top.icon.part}`) ? top.icon : undefined;
  return `<div class="added" data-added-card="${id}">
<div class="effect">${img(icons, icon, "icon small", r.name)}<div>
<b>${esc(r.name)}</b> ${rec(top.status ?? top.record, "record")} <button class="remove" data-added-remove="${id}">Remove</button>
<p class="facts">${r.sourceName ? `From ${esc(r.sourceName)}, following its tiers. ` : ""}${esc(effectSummary(top))}</p>
<p class="facts" data-added-uses>${esc(usesWhat(fam, r))}</p>
${who}
</div></div>
<table class="numbers"><thead><tr><th></th>${head}</tr></thead><tbody>${onRow}${rows}</tbody></table>
</div>`;
}

/** Every icon the added effects show, for the host to find. */
export function addedIcons(added: ResolvedAdded[]): IconRef[] {
  const out: IconRef[] = [];
  for (const r of added) for (const e of r.byTier.values()) if (e.icon) out.push(e.icon);
  return out;
}

/** The added effects' cards: sent again whenever the document changes. */
export function renderAddedEffects(fam: Family, added: ResolvedAdded[], icons: Map<string, string>): string {
  if (!added.length) return `<p class="none">None yet. It has the effects below, from the game's ${esc(fam.name)}.</p>`;
  return added.map((r) => addedCard(fam, r, icons)).join("\n");
}

/**
 * A new quickhack's Get it (H3.6), a panel per tier: how the game hands out the family's tier, the Sell it
 * box, the components to craft it, and a Console line for testing. `sales` undefined: still being read.
 * On the Desk (H3.7) the Console line waits: the records take the project's name when it goes into one.
 */
export function renderGetIt(fam: Family, doc: QuickhackDoc, sales: Sales | undefined, desk: boolean | "library" = false): string {
  return fam.tiers
    .map((t, i) => {
      if (!t.item) return "";
      const key = tierKey(t);
      const give = desk
        ? `<p class="foot">The Console line for testing shows once it is in a project, since its records take the project's name.</p>`
        : `<p class="foot">While testing, in REDnode's Console: <code data-give>await game.player.addItem("${esc(newItemPath(doc, t))}")</code></p>`;
      if (!sales) return `<div class="tier" data-tier="${i}"><p class="none">Reading where the game sells it…</p>${give}</div>`;
      const sale = sales.get(key);
      const want = doc.getIt?.[key] ?? {};
      const asIs = sale ? vendorCount(sale.asIs) : 0;
      const schematic = sale?.recipe ? vendorCount(sale.recipe.lines) : 0;
      const once = (g: string | undefined): string => (g ? `, once ${esc(g)}` : "");
      const vendors = (n: number): string => `${n} vendor${n === 1 ? "" : "s"}`;
      const said: string[] = [];
      if (asIs) said.push(`The game's ${esc(t.quality ?? "")} ${esc(fam.name)} is sold as it is by ${vendors(asIs)}${once(sale?.gate)}.`);
      if (schematic) said.push(`${asIs ? "Its" : `The game's ${esc(t.quality ?? "")} ${esc(fam.name)}:`} schematic is sold by ${vendors(schematic)}${once(sale?.schematicGate)}, and buying it teaches V to craft it.`);
      const sold = asIs + schematic > 0;
      const what = sold
        ? `${said.join(" ")} This one is sold the same way, from the same vendors.`
        : `The game's ${esc(t.quality ?? "")} ${esc(fam.name)} is not sold by any vendor: it comes some other way, such as loot, a quest or the start, which EDGEhack does not copy yet.`;
      const sell = sold ? `<label class="who"><input type="checkbox" data-getit-sell data-tier-key="${esc(key)}"${want.sell === false ? "" : " checked"}> Sell it there</label>` : "";
      const c = sale?.crafting;
      const craft =
        c && c.kinds === 1 && c.amount !== undefined
          ? `<label>Components to craft it <input type="number" min="1" step="1" data-getit-components data-tier-key="${esc(key)}" data-game="${c.amount}" placeholder="${c.amount}" value="${want.components ?? ""}"></label> <span class="none">${esc(c.ingredientName ?? words(c.ingredient ?? ""))}, as the game's (${c.amount})</span>`
          : c
            ? `<span class="none">Crafting it takes ${c.kinds} kinds of component, as the game's does.</span>`
            : `<span class="none">The game's tier is not crafted.</span>`;
      return `<div class="tier" data-tier="${i}"><p>${what}</p>${sell ? `<p>${sell}</p>` : ""}<p>${craft}</p>${give}</div>`;
    })
    .join("");
}

/** The editor's page. `desk`: the document is on the Desk (H3.7), or `"library"` in the EDGE Library (H5), so it has no mod files and offers Add to Project. */
/**
 * Feature lines (H3d): the game's own tooltip lines of the top tier, read-only, then the modder's, each a
 * text, the tier it shows from, and Remove; then Add a line.
 */
export function renderLines(fam: Family, doc: QuickhackDoc): string {
  const ranked = [...fam.tiers].filter((t) => t.item).sort((a, b) => a.rank - b.rank);
  const top = ranked[ranked.length - 1];
  const game = top?.tooltip.length ? `<ul class="game-lines">${top.tooltip.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : "";
  const own = (doc.lines ?? [])
    .map((l, i) => {
      const options = ranked.map((t, k) => `<option value="${esc(tierKey(t))}"${(l.from ?? tierKey(ranked[0])) === tierKey(t) ? " selected" : ""}>${esc(t.quality ?? `Tier ${k + 1}`)} and up</option>`).join("");
      return `<li><input type="text" maxlength="${LINE_MAX}" data-line-text="${i}" placeholder="What it does, in a few words" value="${esc(l.text)}"> <select data-line-from="${i}" title="The tier it shows from: a tier's item lists the lines of the tiers below it too">${options}</select> <button data-line-remove="${i}" title="Takes the line away">Remove</button></li>`;
    })
    .join("");
  return `${game}${own ? `<ul class="own-lines">${own}</ul>` : ""}<p><button data-line-add>Add a line</button></p>`;
}

/** What the Scripts section shows (H3c.3): worked out by the editor from the document and the file. */
export interface ScriptsState {
  /** The document is in a project, so its script has a package to go in. */
  inProject: boolean;
  /** The script file, relative to the project, when the document names one. */
  file?: string;
  /** The file is there. */
  exists: boolean;
  /** The functions the file exports. */
  functions: ScriptFunction[];
  disabledText?: string;
}

const SCRIPT_ROWS: { fn: ScriptFunction; label: string; what: string }[] = [
  { fn: "canUse", label: "Scan check", what: "Decides, each time V scans a person, whether it shows usable or disabled on them" },
  { fn: "onLand", label: "On land", what: "Runs when it lands on a person: more damage, a status effect, anything worked out from the target" },
];

/** The Scripts section's content: a row per function with Add or Open, the disabled text, and Remove. */
export function renderScripts(s: ScriptsState): string {
  if (!s.inProject) {
    return `<p class="foot">On the Desk: add it to a project first. Its script goes in the mod's REDnode package there.</p>`;
  }
  const rows = SCRIPT_ROWS.map((r) => {
    const has = s.exists && s.functions.includes(r.fn);
    return `<tr><th scope="row">${r.label} <code>${r.fn}</code></th><td>${esc(r.what)}</td><td>${
      has ? `<button data-script-open="${r.fn}">Open</button>` : `<button data-script-add="${r.fn}" title="Writes the function into the script file, making the file if there is none">Add</button>`
    }</td></tr>`;
  }).join("");
  const file = s.file
    ? `<p class="family">Script: <code>${esc(s.file)}</code>${s.exists ? "" : ' <span class="bad">is not there: Add a function to make it again</span>'} <button data-script-remove title="Takes the script off this quickhack. The file stays">Remove</button></p>`
    : "";
  const text = s.functions.includes("canUse") || s.disabledText
    ? `<p class="family"><label>A disabled hack says: <input type="text" maxlength="80" data-script-text placeholder="${esc(DEFAULT_DISABLED_TEXT)}" value="${esc(s.disabledText ?? "")}"></label></p>`
    : "";
  return `${file}<table class="scripts"><tbody>${rows}</tbody></table>${text}`;
}

/** What the Visuals section shows (H7): worked out by the editor from the project's folder. */
export interface VisualsState {
  /** The document is in a project, whose archive folder holds the effects. */
  inProject: boolean;
  /** The project's effects. */
  effects: ProjectEffect[];
  /** EDGEfx is installed, so Open and Play go to it. */
  edgefx: boolean;
  /** Play was pressed on this page and not stopped since, so Stop shows beside it (EDGEweb's run, 2026-12-29: a looping effect plays on). */
  playing?: boolean;
}

/**
 * The Visuals section's content (H7): the On land row, a dropdown of the project's EDGEfx effects; once one is
 * picked, where it plays, how long, what it does at death and the tier it plays from, with Open and Play.
 */
export function renderVisuals(fam: Family, doc: QuickhackDoc, s: VisualsState): string {
  const v = doc.visuals?.[0];
  if (!s.inProject) {
    return `<p class="foot">On the Desk${v ? `, playing ${esc(v.effect)}` : ""}: add it to a project first. Its visual is an effect made in EDGEfx in that project.</p>`;
  }
  const known = v ? effectOf(v, s.effects) : undefined;
  const options = [
    `<option value=""${v ? "" : " selected"}>None</option>`,
    ...s.effects.map((e) => `<option value="${esc(e.path)}"${known?.path === e.path ? " selected" : ""}>${esc(e.name)} (${esc(e.path)})</option>`),
    ...(v && !known ? [`<option value="${esc(v.effect)}" selected>${esc(v.effect)} (not in the project)</option>`] : []),
  ].join("");
  const none = s.effects.length ? "" : `<p class="foot">The project has no effects yet. Make one in EDGEfx (its Create view, or Clone to the Desk then Add to Project), and it shows here.</p>`;
  const row = `<p class="family"><label>On land: <select data-visual-effect title="An effect made in EDGEfx, in this project's archive folder">${options}</select></label>${
    v
      ? ` <button data-visual-open title="Opens the effect ${s.edgefx ? "in EDGEfx" : "in REDcode"}">Open</button>${s.edgefx ? ` <button data-visual-play title="Plays the effect in front of V through EDGEfx's Play Live, without the quickhack">Play</button>${s.playing ? ` <button data-visual-stop title="Stops what EDGEfx plays in the game, as its Stop What Plays in the Game does: a looping effect plays on until stopped">Stop</button>` : ""}` : ""}`
      : ""
  }</p>`;
  if (!v) return `${row}${none}`;
  const ranked = [...fam.tiers].filter((t) => t.item).sort((a, b) => a.rank - b.rank);
  const choice = (data: string, title: string, items: [string, string][], now: string) =>
    `<select ${data} title="${esc(title)}">${items.map(([val, label]) => `<option value="${esc(val)}"${val === now ? " selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
  const where = choice("data-visual-where", "Where it plays: attached to the target's chest, following them; or where they stood when it landed", [["target", "On the target, following them"], ["spot", "At the spot it landed"]], v.where ?? "target");
  const length = choice("data-visual-length", "How long it plays", [["own", "Its own length"], ["hack", "As long as the hack's main effect lasts"]], v.length ?? "own");
  const deathMode = v.atDeath === "on" ? "on" : "ends";
  const death = `${choice("data-visual-death", "What it does when the target dies", [["ends", "Ends after"], ["on", "Plays on to its end"]], deathMode)}${
    deathMode === "ends" ? ` <input type="number" min="1" step="0.5" data-visual-seconds value="${esc(String(typeof v.atDeath === "number" ? v.atDeath : 1))}" title="Seconds it plays on after the target dies, at least 1"> s` : ""
  }`;
  const from = ranked.length > 1
    ? choice("data-visual-from", "The tier it plays from", ranked.map((t, k) => [tierKey(t), `${t.quality ?? `Tier ${k + 1}`} and up`] as [string, string]), v.from ?? tierKey(ranked[0]))
    : "";
  return `${row}<dl class="visual"><dt>Where</dt><dd>${where}</dd><dt>How long</dt><dd>${length}</dd><dt>At death</dt><dd>${death}</dd>${from ? `<dt>Tiers</dt><dd>${from}</dd>` : ""}</dl>${none}`;
}

export function renderEditor(fam: Family, doc: QuickhackDoc, icons: EditorIcons, start: number, added: ResolvedAdded[] = [], sales?: Sales, desk: boolean | "library" = false, scripts?: ScriptsState, visuals?: VisualsState): string {
  const tiers = fam.tiers;
  const top = tiers[tiers.length - 1];
  // A tier's name picks the tier the rest of the page shows, out of sight below: its tooltip says so (the owner, 2026-12-23).
  const head = tiers
    .map((t, i) => {
      const name = t.quality ?? `Tier ${i + 1}`;
      const tip = `Show ${name} in the sections below; Try Live gives V ${name}`;
      return `<th data-tier="${i}"><button data-pick="${i}" data-tier="${i}" data-key="${esc(tierKey(t))}" title="${esc(tip)}">${esc(name)}</button></th>`;
    })
    .join("");
  // A new quickhack has no Boss or Chimera action of its own, so nothing to set against bosses.
  const rows = ROWS.filter((r) => !(doc.newHack && (r.field === "bossRam" || r.field === "bossUpload")))
    .filter((r) => tiers.some((t) => gameValue(t, r.field) !== undefined))
    .map(
      (r) =>
        `<tr><th scope="row"${r.hint ? ` title="${esc(r.hint)}"` : ""}>${esc(r.label)}${r.unit ? ` <span class="none">(${r.unit})</span>` : ""}<button class="all" data-apply-all="${r.field}" title="Give every tier the selected tier's change">All tiers</button></th>${tiers.map((t, i) => numberCell(doc, t, i, r.field)).join("")}</tr>`,
    )
    .join("\n");
  const cooldown = top.cooldown;
  const cooldownRow = cooldown
    ? `<p class="family"><label>Cooldown for every tier (s): <input type="number" min="0" step="any" data-set="cooldown" data-game="${esc(cooldown.base)}" placeholder="${cooldown.base < 0.01 ? "none" : esc(cooldown.base)}" value="${doc.cooldown === undefined ? "" : esc(doc.cooldown)}"></label></p>`
    : `<p class="family none">No cooldown: this quickhack's tiers have none to change.</p>`;
  const panels = tiers.map((t, i) => `<div class="tier" data-tier="${i}">${tierPanel(t, icons.all, { texts: false })}</div>`).join("");
  const about = doc.newHack
    ? `A new quickhack, started from the game's ${esc(fam.name)}, which it leaves as it is. Empty fields keep ${esc(fam.name)}'s value. Spread and the versions for bosses are left out for now.`
    : `A change to the game's ${esc(fam.name)}. Empty fields keep the game's value.`;
  // Get it (H3.6): how each tier is got, for the tier selected above.
  const getIt = doc.newHack
    ? `<section><h2>Get it</h2>
<div data-getit>${renderGetIt(fam, doc, sales, desk)}</div>
<p class="foot">Each tier is got the way the game's ${esc(fam.name)} is: a stock line of its own at the same vendors, behind the same gate, and a schematic of its own where the game sells one. Vendors show it on a save you already have. The kind of component stays the game's for that quality.</p>
</section>`
    : "";
  const status =
    desk === "library"
      ? "In the EDGE Library: it writes no mod files until you add it to a project. Each save raises its version, and projects that took it can refresh from it."
      : desk
        ? "On the Desk: it writes no mod files until you add it to a project."
        : "Each save writes the mod's files into the project.";
  // The page's filled buttons are its main ones: buttons.css keeps a main button's fill when it is pointed at.
  const action = `${desk ? `<button class="main" data-add-to-project>Add to Project</button>` : `<button class="main" data-pack>Pack and Play</button>`} <button class="main" data-try-live title="Sends its changes to the running game through REDnode (0.62.0 or later), with no packing; a new quickhack's selected tier goes in V's backpack. Saving sends them again">Try Live</button> <button class="main" data-try-stop hidden title="Puts the game's records back as they were">Stop</button>`;
  return `<main data-start="${start}" class="edit"${doc.newHack ? " data-new-hack" : ""}${desk ? " data-desk" : ""}>
<header class="hack">
  ${icons.item ? `<img class="icon big" src="${esc(icons.item)}" alt="">` : img(icons.all, top.icons.item ?? top.icons.wheel, "icon big", fam.name)}
  <div><h1 data-title>${esc(doc.name || fam.name)}</h1><p class="sub">Quickhack${fam.category ? ` &middot; ${esc(fam.category)}` : ""} &middot; ${tiers.length} tier${tiers.length === 1 ? "" : "s"}</p></div>
  <p class="ro">${about} <b data-status>${status}</b></p>
  <p class="actions">${action}</p>
  <ul class="warnings" data-warnings></ul>
  <ul class="notes" data-notes></ul>
</header>
<section class="cols"><div>
<h2>Texts</h2>
<dl class="texts">
<dt>Name</dt><dd><input type="text" data-set="name" data-game="${esc(top.name)}" placeholder="${esc(top.name)}" value="${esc(doc.name ?? "")}"></dd>
<dt>Description</dt><dd><textarea rows="3" data-set="description" data-game="${esc(top.description ?? "")}" placeholder="${esc(top.description ?? "")}">${esc(doc.description ?? "")}</textarea></dd>
<dt>Wheel text</dt><dd><textarea rows="2" data-set="wheelText" data-game="${esc(top.wheelDescription ?? "")}" placeholder="${esc(top.wheelDescription ?? "")}">${esc(doc.wheelText ?? "")}</textarea>
<p class="foot">The game shows this only for a hack whose Hacking tab has no effects list.</p></dd>
<dt>Feature lines</dt><dd><div data-lines>${renderLines(fam, doc)}</div>
<p class="foot">Bullets of your own in the item's tooltip, after the game's (shown above them): say what a script or an added effect does. A line shows from its tier up, as the game's do.</p></dd>
</dl>
</div><div>
<h2>Icons</h2>
<div class="icons">${iconChoice("item", "Item", icons.item ?? (top.icons.item && icons.all.get(`${top.icons.item.atlas}|${top.icons.item.part}`)), !!doc.itemIcon || !!doc.ownIcons?.item)}${iconChoice("wheel", "Wheel", icons.wheel ?? (top.icons.wheel && icons.all.get(`${top.icons.wheel.atlas}|${top.icons.wheel.part}`)), !!doc.wheelIcon || !!doc.ownIcons?.wheel)}${iconChoice("status", "Status", icons.status, !!doc.ownIcons?.status)}</div>
<input type="file" accept="image/png,image/jpeg" data-icon-file hidden>
<p><button data-icon-generate="all" title="Three paid images on your OpenAI account: the Item, then the Wheel and Status drawn from it, so all three show the same glyph">Generate All...</button></p>
${generatePanel(top.icons.item && icons.all.get(`${top.icons.item.atlas}|${top.icons.item.part}`))}
<p class="foot">Upload puts a picture of your own in the mod, fitted to the icon's size; Generate has OpenAI draw one from your words. Status is the icon on the hacked enemy.</p>
<div class="picker" data-picker hidden><p data-picker-title></p><div class="grid" data-picker-grid></div><button data-picker-close>Close</button></div>
</div></section>
<section><h2>Numbers</h2>
${cooldownRow}
<table class="numbers"><thead><tr><th></th>${head}</tr></thead><tbody>
${rows}
</tbody></table>
<p class="foot">Each field shows the game's value until you change it. The game also scales some of these at run time, by V's perks and the target's resistance.</p>
</section>
<section><h2>Added effects</h2>
<p class="family"><button data-add-effect>Add Effect...</button></p>
<div class="effect-picker" data-effect-picker hidden>
  <nav class="tiers"><button data-effect-tab="hack">Copy Existing</button><button data-effect-tab="status">Status Effects</button><button data-effect-tab="build">Make New</button><button data-effect-close>Close</button></nav>
  <div data-effect-pane="hack" hidden><div class="grid families" data-effect-families></div><p class="foot" data-effect-family-title></p><div data-effect-family></div></div>
  <div data-effect-pane="build" hidden>
    <p class="foot">EDGEhack builds these from the game's own parts, as status effects of its own. Each starts with a value on every tier that you can change.</p>
    <div class="effect-list">
      <button class="effect-row" data-add-built="damage"><b>Damage over time</b><small>A damage type, damage a hit, seconds between hits and how long. Electric can show the game's sparks as it starts</small></button>
      <button class="effect-row" data-add-built="stat"><b>Stat change while hacked</b><small>One stat of the target, such as movement speed, accuracy, armor or a resistance, for a time</small></button>
      <button class="effect-row" data-chance-mode><b>Chance to apply</b><small>A status effect, applied on a roll. Pick it from the Status Effects list</small></button>
    </div>
  </div>
  <div data-effect-pane="status" hidden>
    <p class="chance-mode" data-chance-banner hidden>Pick the status effect the roll applies. <button data-chance-cancel>Add it whole instead</button></p>
    <p class="filters"><input type="search" data-effect-search placeholder="Filter by name, tag or type" aria-label="Filter the status effects by name, tag or type"> <select data-effect-type><option value="">Every type</option></select> <label><input type="checkbox" data-effect-all> Show all</label></p>
    <p class="foot">Shows what works on enemies, with those the game's own quickhacks and grenades use first. <b>Show all</b> adds V's own, boss fights and the rest.</p>
    <div class="effect-list" data-effect-list></div>
  </div>
</div>
<div data-effects>${renderAddedEffects(fam, added, icons.all)}</div>
<p class="foot">An added effect uses the game's record until you change a number on a tier: that tier then gets a copy of its own, which changes nothing else in the game. A poison or bleed is always a copy, to keep its damage off machines, and so are chemical and physical damage that EDGEhack builds. The cooldown, the RAM cost and the "was quickhacked" mark always stay.${doc.newHack ? "" : ` It also goes on ${esc(fam.name)}'s versions for bosses.`}</p>
</section>
${getIt}
<section><h2>Scripts</h2>
<div data-scripts>${renderScripts(scripts ?? { inProject: !desk, exists: false, functions: [] })}</div>
<p class="foot">Its own logic, in JavaScript that REDnode runs in the game: needs REDnode 0.61.1 or later there. Say what it does with a <b>Feature line</b> in Texts, so players see it on the item. The script file is yours, in the mod's REDnode package, and Pack and Play installs it with the mod. A scan check shows the hack as "Checking..." for a second the first time V scans a person.</p>
</section>
<section><h2>Visuals</h2>
<div data-visuals>${renderVisuals(fam, doc, visuals ?? { inProject: !desk, effects: [], edgefx: false })}</div>
<p class="foot">An effect made in EDGEfx plays on the target when the hack lands. The effect is EDGEfx's file in the project: EDGEhack only names it. ${esc(VISUALS_PENDING)}</p>
</section>
<h2 class="game">What the game has for this tier</h2>
${panels}
</main>`;
}
