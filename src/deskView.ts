// The Desk view (H3.7): the quickhacks on the Desk, newest first (docs/design.md, "Views"). A click opens the
// editor. Each Desk quickhack has Add to Project, Add to Library and Remove; a new one also Duplicate. The open
// project's quickhacks are in the Project view (src/projectView.ts) since 2026-12-07.
import * as fs from "node:fs";
import * as path from "node:path";
import * as vscode from "vscode";
import type { Hub } from "./hub";
import { DeskItem, deskItems, deskRoot } from "./desk";
import type { ProjectDoc } from "./projectDocs";
import type { QuickhackDoc } from "./document";
import { docTreeItem } from "./quickhacksView";
import { Filter, filterEmptied } from "./viewFilter";
import { showState } from "./viewHeader";

type Node = { kind: "desk"; item: DeskItem } | { kind: "note"; text: string };

export class DeskView implements vscode.TreeDataProvider<Node> {
  private readonly changed = new vscode.EventEmitter<Node | undefined>();
  readonly onDidChangeTreeData = this.changed.event;
  /** Narrows the Desk by a quickhack's name, the family it is from, or its file (the EDGE rule of 2026-12-20). */
  readonly filter = new Filter();
  view?: vscode.TreeView<Node>;

  constructor(private readonly hub: Hub) {
    hub.onDidRefresh(() => this.refresh());
  }

  refresh(): void {
    this.changed.fire(undefined);
  }

  setFilter(text: string): void {
    this.filter.set(text);
    void vscode.commands.executeCommand("setContext", "edgehack.filtering.desk", this.filter.on);
    this.refresh();
  }

  /** Follows the Desk's folder. */
  async watch(): Promise<vscode.Disposable> {
    const root = deskRoot();
    fs.mkdirSync(root, { recursive: true });
    const fire = (): void => this.refresh();
    const desk = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(vscode.Uri.file(root), "**"));
    desk.onDidCreate(fire);
    desk.onDidChange(fire);
    desk.onDidDelete(fire);
    return desk;
  }

  getChildren(node?: Node): Node[] {
    if (node) return [];
    const items = deskItems();
    const kept = items.filter((i) => this.filter.keeps(...docNames(this.hub, i.doc), i.file));
    showState(this.view, undefined, { filter: this.filter.on ? this.filter.text : undefined, shown: kept.length, of: items.length });
    // A Desk the filter emptied says so; an empty Desk shows its welcome text.
    if (items.length && !kept.length) return [{ kind: "note", text: filterEmptied(this.filter.text, "quickhack on the Desk") }];
    return kept.map((item) => ({ kind: "desk", item }));
  }

  async getTreeItem(node: Node): Promise<vscode.TreeItem> {
    if (node.kind === "note") return noteItem(node.text);
    const item = await docTreeItem(this.hub, node.item, "desk:", "edgehack.desk");
    item.tooltip = `${item.tooltip ?? ""}\nOn the Desk: no mod files until it goes into a project.`;
    return item;
  }

  /** The project's document a row (the Project view's), path or URI names. */
  static projectDocOf(arg: unknown): ProjectDoc | undefined {
    const node = arg as { kind?: string; entry?: ProjectDoc } | undefined;
    if (node && typeof node === "object" && node.kind === "doc" && node.entry) return node.entry;
    const file = typeof arg === "string" ? arg : arg instanceof vscode.Uri ? arg.fsPath : undefined;
    if (!file || !file.endsWith(".quickhack.json")) return undefined;
    return { file };
  }

  /** The Desk item a node or a document's file stands for. */
  static itemOf(arg: unknown): DeskItem | undefined {
    const node = arg as Node | undefined;
    if (node && typeof node === "object" && node.kind === "desk") return node.item;
    const file = typeof arg === "string" ? arg : arg instanceof vscode.Uri ? arg.fsPath : undefined;
    if (!file) return undefined;
    return deskItems().find((i) => path.resolve(i.file) === path.resolve(file));
  }
}

/** A document's names for the filter: its own, its family's key, and the family's name as the row shows it once the catalog is read. */
export function docNames(hub: Hub, doc: QuickhackDoc | undefined): (string | undefined)[] {
  if (!doc) return [];
  return [doc.name, doc.family, hub.catalogNow?.families.find((f) => f.key === doc.family)?.name];
}

/** The row a view shows where the filter left it empty, with the funnel's icon. */
export function noteItem(text: string): vscode.TreeItem {
  const item = new vscode.TreeItem(text, vscode.TreeItemCollapsibleState.None);
  item.tooltip = text;
  item.iconPath = new vscode.ThemeIcon("filter");
  return item;
}
