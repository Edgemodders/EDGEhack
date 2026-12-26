// The Library view (H5; design, "H5 Library: plan"): the EDGE Library's quickhacks, in the modder's own
// folders, showing only the folders that hold quickhacks and the way to them. A click opens the editor;
// each item has Add to Project, Copy to the Desk, Reveal in File Explorer and Remove from Library. With no
// Library root, or none of its items quickhacks, the view shows its welcome text.
import * as path from "node:path";
import * as vscode from "vscode";
import type { Hub } from "./hub";
import { itemOfFile, libraryConfigFile, libraryItems, readLibraryRoot, type LibraryItem } from "./library";
import { docTreeItem } from "./quickhacksView";
import { docNames, noteItem } from "./deskView";
import { Filter, filterEmptied } from "./viewFilter";
import { OpenRows, showState } from "./viewHeader";

type Node = { kind: "folder"; rel: string } | { kind: "item"; item: LibraryItem } | { kind: "note"; text: string };

export class LibraryView implements vscode.TreeDataProvider<Node> {
  private readonly changed = new vscode.EventEmitter<Node | undefined>();
  readonly onDidChangeTreeData = this.changed.event;
  private items: LibraryItem[] = [];
  private watcher: vscode.FileSystemWatcher | undefined;
  private watchedRoot: string | undefined;
  /** Narrows the Library by a quickhack's name, its family, its file or its folder (the EDGE rule of 2026-12-20). */
  readonly filter = new Filter();
  readonly rows = new OpenRows<Node>((n) => (n.kind === "folder" ? n.rel : undefined));
  view?: vscode.TreeView<Node>;

  constructor(private readonly hub: Hub) {
    hub.onDidRefresh(() => this.refresh());
  }

  refresh(): void {
    this.follow();
    this.changed.fire(undefined);
  }

  setFilter(text: string): void {
    this.filter.set(text);
    void vscode.commands.executeCommand("setContext", "edgehack.filtering.library", this.filter.on);
    this.rows.narrow(this.filter.on);
    this.refresh();
  }

  private keeps(i: LibraryItem): boolean {
    return this.filter.keeps(i.asset.name, ...docNames(this.hub, i.doc), i.file, i.place);
  }

  /** Follows the root's file, so a root set by any EDGE tool shows here, and the root's quickhacks. */
  watch(): vscode.Disposable {
    const file = libraryConfigFile();
    const config = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(vscode.Uri.file(path.dirname(file)), path.basename(file)));
    const fire = (): void => this.refresh();
    config.onDidCreate(fire);
    config.onDidChange(fire);
    config.onDidDelete(fire);
    this.follow();
    return new vscode.Disposable(() => {
      config.dispose();
      this.watcher?.dispose();
    });
  }

  private follow(): void {
    const root = readLibraryRoot();
    if (root === this.watchedRoot) return;
    this.watcher?.dispose();
    this.watcher = undefined;
    this.watchedRoot = root;
    if (!root) return;
    const w = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(vscode.Uri.file(root), "**/{asset.json,*.quickhack.json}"));
    const fire = (): void => this.changed.fire(undefined);
    w.onDidCreate(fire);
    w.onDidChange(fire);
    w.onDidDelete(fire);
    this.watcher = w;
  }

  getChildren(node?: Node): Node[] {
    const root = readLibraryRoot();
    if (!root) {
      showState(this.view, undefined, { shown: 0, of: 0 });
      return [];
    }
    if (!node) this.items = libraryItems(root);
    if (node && node.kind !== "folder") return [];
    // Only the quickhacks the filter keeps, and the folders on the way to them.
    const kept = this.items.filter((i) => this.keeps(i));
    if (!node) {
      showState(this.view, undefined, { filter: this.filter.on ? this.filter.text : undefined, shown: kept.length, of: this.items.length });
      if (this.items.length && !kept.length) return [{ kind: "note", text: filterEmptied(this.filter.text, "quickhack in the Library") }];
    }
    const at = node?.kind === "folder" ? node.rel : "";
    const under = (place: string) => at === "" || place === at || place.startsWith(`${at}/`);
    const folders = new Set<string>();
    for (const i of kept) {
      if (!under(i.place) || i.place === at) continue;
      const rest = at ? i.place.slice(at.length + 1) : i.place;
      folders.add(at ? `${at}/${rest.split("/")[0]}` : rest.split("/")[0]);
    }
    return [
      ...[...folders].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" })).map((rel): Node => ({ kind: "folder", rel })),
      ...kept.filter((i) => i.place === at).map((item): Node => ({ kind: "item", item })),
    ];
  }

  async getTreeItem(node: Node): Promise<vscode.TreeItem> {
    if (node.kind === "note") return noteItem(node.text);
    // Each filter's rows have ids of their own, so the plain view's folders come back as the modder left them.
    const key = this.filter.on ? `f:${this.filter.text}|` : "";
    if (node.kind === "folder") {
      const item = new vscode.TreeItem(node.rel.split("/").pop()!, this.filter.on ? this.rows.narrowedState(node.rel, true) : this.rows.state(node.rel, true));
      item.id = `${key}lib-folder:${node.rel}`;
      item.iconPath = vscode.ThemeIcon.Folder;
      item.contextValue = "edgehack.libraryFolder";
      return item;
    }
    const { item: lib } = node;
    const row = await docTreeItem(this.hub, { file: lib.file, doc: lib.doc, error: lib.error }, `${key}lib:`, "edgehack.library");
    if (lib.doc) {
      row.label = lib.asset.name || (typeof row.label === "string" ? row.label : lib.doc.family);
      row.description = `${row.description ?? ""} · v${lib.asset.version}`;
    }
    row.tooltip = `${row.tooltip ?? ""}\nIn the EDGE Library${lib.place ? `, ${lib.place}` : ""}, version ${lib.asset.version}. Add to Project takes it into a project.`;
    return row;
  }

  /** The Library item a row, a document's path or a URI names. */
  static itemOf(arg: unknown): LibraryItem | undefined {
    const node = arg as Node | undefined;
    if (node && typeof node === "object" && node.kind === "item") return node.item;
    const file = typeof arg === "string" ? arg : arg instanceof vscode.Uri ? arg.fsPath : undefined;
    return file ? itemOfFile(readLibraryRoot(), file) : undefined;
  }
}
