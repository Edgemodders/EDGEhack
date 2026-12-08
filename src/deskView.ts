// The Desk view (H3.7): the quickhacks on the Desk, newest first (docs/design.md, "Views"). A click opens the
// editor. Each Desk quickhack has Add to Project, Add to Library and Remove; a new one also Duplicate. The open
// project's quickhacks are in the Project view (src/projectView.ts) since 2026-12-07.
import * as fs from "node:fs";
import * as path from "node:path";
import * as vscode from "vscode";
import type { Hub } from "./hub";
import { DeskItem, deskItems, deskRoot } from "./desk";
import type { ProjectDoc } from "./projectDocs";
import { docTreeItem } from "./quickhacksView";

type Node = { kind: "desk"; item: DeskItem };

export class DeskView implements vscode.TreeDataProvider<Node> {
  private readonly changed = new vscode.EventEmitter<Node | undefined>();
  readonly onDidChangeTreeData = this.changed.event;

  constructor(private readonly hub: Hub) {
    hub.onDidRefresh(() => this.refresh());
  }

  refresh(): void {
    this.changed.fire(undefined);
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
    // Empty, the view shows its welcome text.
    return node ? [] : deskItems().map((item) => ({ kind: "desk", item }));
  }

  async getTreeItem(node: Node): Promise<vscode.TreeItem> {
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
