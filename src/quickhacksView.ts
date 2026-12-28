// The Quickhacks view: the game's quickhacks. People by category, family and tier; then device and vehicle
// hacks. A click opens the quickhack in the editor page. Search (loose words, partial names and meanings, in what
// each quickhack's reading says) decides what is in the view; Filter (every word as typed, in a name or record path)
// narrows that, down to the tiers it keeps (src/viewFilter.ts, the EDGE rule of 2026-12-20). The open project's
// quickhacks are in the Project view (src/projectView.ts) since 2026-12-07.
import * as path from "node:path";
import * as vscode from "vscode";
import type { Hub } from "./hub";
import type { ActionEntry, Catalog, FamilyEntry } from "./catalog";
import { iconOf } from "./read";
import { EditorViewType } from "./editor";
import type { QuickhackDoc } from "./document";
import { Filter, familyText, filterEmptied, narrowCatalog, searchCatalog, searchFoundNothing, searchWords, type Hits, type ShownCatalog } from "./viewFilter";
import { OpenRows, showState } from "./viewHeader";

type Node =
  | { kind: "group"; id: "people" | "devices" | "vehicles"; label: string }
  | { kind: "category"; name: string }
  | { kind: "family"; family: FamilyEntry; tiers: FamilyEntry["items"]; whole: boolean }
  | { kind: "tier"; family: FamilyEntry; item: FamilyEntry["items"][number] }
  | { kind: "action"; action: ActionEntry }
  | { kind: "note"; text: string; by?: "search" | "filter" };

/** The vehicles' icon: the speedometer, since no editor's icon font has a car. */
const VEHICLE_ICON = "dashboard";

export class QuickhacksView implements vscode.TreeDataProvider<Node> {
  private readonly changed = new vscode.EventEmitter<Node | undefined>();
  readonly onDidChangeTreeData = this.changed.event;
  readonly filter = new Filter();
  private search: { typed: string; words: string[] } | undefined;
  /** What each family's reading says, by its key, for Search: read once, again after a Refresh. */
  private texts: Map<string, string> | undefined;
  private reading: Promise<Map<string, string>> | undefined;
  /** What the view shows now, worked out with its top rows. */
  private shown: { catalog: Catalog; view: ShownCatalog } | undefined;
  readonly rows = new OpenRows<Node>((n) => (n.kind === "group" ? `group:${n.id}` : n.kind === "category" ? `category:${n.name}` : n.kind === "family" ? `family:${n.family.key}` : undefined));
  view?: vscode.TreeView<Node>;

  constructor(private readonly hub: Hub) {
    hub.onDidRefresh(() => {
      this.texts = undefined;
      this.reading = undefined;
      this.changed.fire(undefined);
    });
  }

  /** The words a search is on, as typed. */
  get searchText(): string {
    return this.search?.typed ?? "";
  }

  setFilter(text: string): void {
    this.filter.set(text);
    void vscode.commands.executeCommand("setContext", "edgehack.filtering.quickhacks", this.filter.on);
    this.rows.narrow(this.narrowing);
    this.changed.fire(undefined);
  }

  setSearch(text: string): void {
    const words = searchWords(text);
    this.search = words.length ? { typed: text.trim(), words } : undefined;
    void vscode.commands.executeCommand("setContext", "edgehack.searching.quickhacks", !!this.search);
    this.rows.narrow(this.narrowing);
    this.changed.fire(undefined);
  }

  private get narrowing(): boolean {
    return !!this.search || this.filter.on;
  }

  /** Part of each row's id, so VS Code keeps the open rows of each search and filter apart from the plain view's. */
  private get stateKey(): string {
    return this.narrowing ? `n:${this.search?.typed ?? ""}|${this.filter.text}|` : "";
  }

  /** Reads every family once, for what a search looks in; a family that cannot be read is searched by its names. */
  private familyTexts(catalog: Catalog): Promise<Map<string, string>> {
    if (this.texts) return Promise.resolve(this.texts);
    this.reading ??= (async () => {
      const texts = new Map<string, string>();
      for (const f of catalog.families) {
        try {
          texts.set(f.key, familyText(await this.hub.family(f.key)));
        } catch {
          // its names and records still count
        }
      }
      this.texts = texts;
      return texts;
    })();
    return this.reading;
  }

  private async hits(catalog: Catalog): Promise<Hits | undefined> {
    if (!this.search) return undefined;
    const words = this.search.words;
    const texts = await (this.view
      ? vscode.window.withProgress({ location: { viewId: "edgehack.quickhacks" }, title: "Reading the quickhacks for the search" }, () => this.familyTexts(catalog))
      : this.familyTexts(catalog));
    return searchCatalog(catalog, texts, words);
  }

  private now(catalog: Catalog): ShownCatalog {
    if (this.shown?.catalog === catalog) return this.shown.view;
    return narrowCatalog(catalog, this.filter);
  }

  async getChildren(node?: Node): Promise<Node[]> {
    let catalog: Catalog;
    try {
      catalog = await (this.view
        ? vscode.window.withProgress({ location: { viewId: "edgehack.quickhacks" }, title: "Reading the game's quickhacks" }, () => this.hub.catalog())
        : this.hub.catalog());
    } catch (e) {
      showState(this.view, undefined, { shown: 0, of: 0 });
      return [{ kind: "note", text: e instanceof Error ? e.message : String(e) }];
    }
    if (!node) {
      const hits = await this.hits(catalog);
      const shown = narrowCatalog(catalog, this.filter, hits);
      this.shown = { catalog, view: shown };
      const found = hits ? hits.families.size + hits.actions.size : undefined;
      showState(this.view, undefined, { search: this.search?.typed, hits: found, filter: this.filter.on ? this.filter.text : undefined, shown: shown.shown, of: shown.of });
      if (this.search && found === 0) return [{ kind: "note", text: searchFoundNothing(this.search.typed), by: "search" }];
      if (this.filter.on && !shown.shown) return [{ kind: "note", text: filterEmptied(this.filter.text, "quickhack", !!this.search), by: "filter" }];
      const groups: Node[] = [];
      if (shown.families.length) groups.push({ kind: "group", id: "people", label: "People" });
      if (shown.devices.length) groups.push({ kind: "group", id: "devices", label: "Devices" });
      if (shown.vehicles.length) groups.push({ kind: "group", id: "vehicles", label: "Vehicles" });
      return groups;
    }
    const shown = this.now(catalog);
    if (node.kind === "group") {
      if (node.id === "people") {
        const cats = [...new Set(shown.families.map((f) => f.family.category))].sort();
        return cats.map((name) => ({ kind: "category", name }));
      }
      return (node.id === "devices" ? shown.devices : shown.vehicles).map((action) => ({ kind: "action", action }));
    }
    if (node.kind === "category") return shown.families.filter((f) => f.family.category === node.name).map(({ family, tiers, whole }) => ({ kind: "family", family, tiers, whole }));
    if (node.kind === "family") return node.tiers.map((item) => ({ kind: "tier", family: node.family, item }));
    return [];
  }

  async getTreeItem(node: Node): Promise<vscode.TreeItem> {
    const narrowing = this.narrowing;
    const key = this.stateKey;
    switch (node.kind) {
      case "group": {
        const item = new vscode.TreeItem(node.label, narrowing ? this.rows.narrowedState(`group:${node.id}`, true) : this.rows.state(`group:${node.id}`, node.id === "people"));
        item.id = `${key}group:${node.id}`;
        // Vehicles get the speedometer: no editor's icon font has a car (EDGEweb's run, 2026-12-28, in EDGEkit; VS Code's has none either).
        item.iconPath = new vscode.ThemeIcon(node.id === "people" ? "person" : node.id === "devices" ? "device-desktop" : VEHICLE_ICON);
        return item;
      }
      case "category": {
        const item = new vscode.TreeItem(node.name, narrowing ? this.rows.narrowedState(`category:${node.name}`, true) : this.rows.state(`category:${node.name}`, true));
        item.id = `${key}category:${node.name}`;
        item.iconPath = new vscode.ThemeIcon("symbol-namespace");
        return item;
      }
      case "family": {
        const f = node.family;
        // A family the filter narrowed to some of its tiers opens, so the tiers it kept are seen.
        const item = new vscode.TreeItem(f.name, narrowing ? this.rows.narrowedState(`family:${f.key}`, !node.whole) : this.rows.state(`family:${f.key}`, false));
        item.id = `${key}family:${f.key}`;
        const all = `${f.items.length} tier${f.items.length === 1 ? "" : "s"}`;
        item.description = node.whole ? all : `${node.tiers.length} of ${all}`;
        item.tooltip = `${f.name}\n${f.category}\n${f.items.map((i) => i.path).join("\n")}`;
        item.iconPath = await this.icon(f.icon, "zap");
        item.contextValue = "edgehack.family";
        item.command = { command: "edgehack.openQuickhack", title: "Open", arguments: [f.key] };
        return item;
      }
      case "tier": {
        const it = node.item;
        const item = new vscode.TreeItem(it.quality ?? "Tier", vscode.TreeItemCollapsibleState.None);
        item.id = `${key}tier:${it.path}`;
        item.description = it.path.slice("Items.".length);
        item.tooltip = it.path;
        item.iconPath = new vscode.ThemeIcon("circle-small-filled");
        item.contextValue = "edgehack.tier";
        item.command = { command: "edgehack.openQuickhack", title: "Open", arguments: [it.path] };
        return item;
      }
      case "action": {
        const a = node.action;
        const item = new vscode.TreeItem(a.name, vscode.TreeItemCollapsibleState.None);
        item.id = `${key}action:${a.path}`;
        item.description = a.path.slice(a.path.indexOf(".") + 1);
        item.tooltip = `${a.name}\n${a.category}\n${a.path}`;
        item.iconPath = await this.icon(a.icon, a.kind === "vehicle" ? VEHICLE_ICON : "device-desktop");
        item.contextValue = "edgehack.action";
        item.command = { command: "edgehack.openQuickhack", title: "Open", arguments: [a.path] };
        return item;
      }
      case "note": {
        const item = new vscode.TreeItem(node.text, vscode.TreeItemCollapsibleState.None);
        item.tooltip = node.text;
        item.iconPath = new vscode.ThemeIcon(node.by ?? "info");
        return item;
      }
    }
  }

  /** The family a node belongs to, for Clone and Modify. */
  static familyOf(node: Node | undefined): string | undefined {
    return node?.kind === "family" || node?.kind === "tier" ? node.family.key : undefined;
  }

  /** The record a node stands for, for Open in REDcode. */
  static recordOf(node: Node | undefined): string | undefined {
    if (!node) return undefined;
    if (node.kind === "family") return node.family.items[node.family.items.length - 1]?.path;
    if (node.kind === "tier") return node.item.path;
    if (node.kind === "action") return node.action.path;
    return undefined;
  }

  private icon(uiIcon: string | undefined, fallback: string): Promise<vscode.Uri | vscode.ThemeIcon> {
    return treeIcon(this.hub, uiIcon, fallback);
  }
}

/** A game icon for a tree row, or a theme icon when it cannot be had. */
export async function treeIcon(hub: Hub, uiIcon: string | undefined, fallback: string): Promise<vscode.Uri | vscode.ThemeIcon> {
  if (uiIcon) {
    try {
      const file = await hub.icons.file(await iconOf(hub.reader, uiIcon));
      if (file) return vscode.Uri.file(file);
    } catch {
      // the theme icon below
    }
  }
  return new vscode.ThemeIcon(fallback);
}

/** A quickhack document's row, in a project or on the Desk: its name, what it starts from, a click opens it. */
export async function docTreeItem(
  hub: Hub,
  entry: { file: string; doc?: QuickhackDoc; error?: string },
  idPrefix: string,
  contextValue: string,
  /** False: name the row from the catalog only if it is loaded, and leave the icon plain, so the row shows at once. */
  wait = true,
): Promise<vscode.TreeItem> {
  const open = { command: "vscode.openWith", title: "Open", arguments: [vscode.Uri.file(entry.file), EditorViewType] };
  if (!entry.doc) {
    const item = new vscode.TreeItem(path.basename(entry.file), vscode.TreeItemCollapsibleState.None);
    item.id = `${idPrefix}${entry.file}`;
    item.description = "cannot be read";
    item.tooltip = entry.error;
    item.iconPath = new vscode.ThemeIcon("warning");
    item.contextValue = `${contextValue}.broken`;
    item.command = open;
    return item;
  }
  const doc = entry.doc;
  const catalog = wait ? await hub.catalog().then((c) => c, () => undefined) : hub.catalogNow;
  const family = catalog?.families.find((f) => f.key === doc.family);
  const from = family?.name ?? doc.family;
  const item = new vscode.TreeItem(doc.name || from, vscode.TreeItemCollapsibleState.None);
  item.id = `${idPrefix}${entry.file}`;
  item.description = doc.newHack ? `new, from ${from}` : `changes ${from}`;
  item.tooltip = `${doc.name || from}\n${item.description}\n${entry.file}`;
  item.iconPath = wait || catalog ? await treeIcon(hub, doc.itemIcon ?? family?.icon, "zap") : new vscode.ThemeIcon("zap");
  item.contextValue = doc.newHack ? `${contextValue}.new` : `${contextValue}.change`;
  item.command = open;
  return item;
}
