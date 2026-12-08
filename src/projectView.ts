// The Project view (2026-12-07, the EDGE tools' Project view, as EDGEwave's and EDGEdirector's): the open REDcode
// project's quickhacks, read from the project's own folder (source/raw/edgehack/*.quickhack.json), each opening out
// to the files EDGEhack wrote for it, then the files they share. A document's row is the same as on the Desk's and
// the Quickhacks view's old Project groups (the `edgehack.doc.*` context values), so Open, Add to Library, Refresh
// from Library and Remove from Project take it unchanged. With no project, or one with no quickhack, the view's
// welcome text says which; what is listed lives in src/projectTree.ts.
import * as path from "node:path";
import * as vscode from "vscode";
import type { Hub } from "./hub";
import { docTreeItem } from "./quickhacksView";
import { bridge, redcode } from "./redcode";
import type { ProjectRef } from "./types";
import { newerInLibrary, readLibraryRoot } from "./library";
import { projectQuickhacks, sharedFiles, type ProjectFileRow, type ProjectQuickhack } from "./projectTree";
import { textsFileFor } from "./projectFiles";

type Node =
  | { kind: "doc"; entry: ProjectQuickhack; newer?: { from?: number; to: number }; twin?: boolean }
  | { kind: "file"; row: ProjectFileRow; parent: string }
  | { kind: "shared"; files: ProjectFileRow[] };

export class ProjectView implements vscode.TreeDataProvider<Node> {
  private readonly changed = new vscode.EventEmitter<Node | undefined>();
  readonly onDidChangeTreeData = this.changed.event;
  private project: ProjectRef | undefined;
  private watcher: vscode.FileSystemWatcher | undefined;
  private timer: NodeJS.Timeout | undefined;
  /** The project's texts file, asked of REDbridge once per project, off the listing's path: REDbridge may take
   * 30 s or more to start, and the view lists the quickhacks without waiting for it. */
  private texts: { dir: string; file?: string; asked: boolean } | undefined;
  private awaitingCatalog = false;
  view?: vscode.TreeView<Node>;

  constructor(private readonly hub: Hub) {
    hub.onDidRefresh(() => this.refresh());
  }

  /** One refresh for a burst of changes, such as a save writing several files. */
  refresh(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.changed.fire(undefined);
    }, 250);
  }

  /** Follows REDcode's open project and the files in its source folder. */
  async watch(): Promise<vscode.Disposable> {
    let changes: vscode.Disposable | undefined;
    try {
      const api = await redcode();
      this.follow(api.project());
      changes = api.onDidChangeProject((p) => this.follow(p));
    } catch {
      // No REDcode, or too old: the view says no project is open.
      this.follow(undefined);
    }
    return new vscode.Disposable(() => {
      changes?.dispose();
      this.watcher?.dispose();
      if (this.timer) clearTimeout(this.timer);
    });
  }

  private follow(project: ProjectRef | undefined): void {
    this.project = project;
    this.watcher?.dispose();
    this.watcher = undefined;
    void vscode.commands.executeCommand("setContext", "edgehack.projectOpen", !!project);
    if (this.view) this.view.description = project?.name;
    if (project) {
      const w = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(vscode.Uri.file(project.dir), "source/**"));
      const fire = (): void => this.refresh();
      w.onDidCreate(fire);
      w.onDidChange(fire);
      w.onDidDelete(fire);
      this.watcher = w;
    }
    this.refresh();
  }

  async getChildren(node?: Node): Promise<Node[]> {
    const project = this.project;
    if (!project) return [];
    if (node?.kind === "doc") return node.entry.files.map((row) => ({ kind: "file", row, parent: node.entry.file }));
    if (node?.kind === "shared") return node.files.map((row) => ({ kind: "file", row, parent: "shared" }));
    if (node) return [];
    const docs = projectQuickhacks(project);
    const root = readLibraryRoot();
    const newer = new Map<string, { from?: number; to: number }>();
    if (root) {
      try {
        for (const n of newerInLibrary(project, root)) newer.set(path.resolve(n.file).toLowerCase(), { from: n.entry.version, to: n.item.asset.version });
      } catch {
        // the Library cannot be read: no marks
      }
    }
    // Two documents with the same name (a copy made by hand) are told apart by their file names.
    const names = new Map<string, number>();
    for (const d of docs) if (d.doc) names.set(d.doc.name ?? "", (names.get(d.doc.name ?? "") ?? 0) + 1);
    const out: Node[] = docs.map((entry) => ({
      kind: "doc",
      entry,
      newer: newer.get(path.resolve(entry.file).toLowerCase()),
      twin: !!entry.doc && (names.get(entry.doc.name ?? "") ?? 0) > 1,
    }));
    // Empty, the view's welcome text says the project has no quickhack and where they are looked for.
    if (!docs.length) return out;
    const shared = sharedFiles(project, this.textsFile(project));
    if (shared.length) out.push({ kind: "shared", files: shared });
    return out;
  }

  /**
   * The texts file as REDbridge last named it. Each listing asks again in the background, since a save may make
   * the file or move EDGEhack's texts into a file of its own (#4), and lists again only when the answer changed.
   */
  private textsFile(project: ProjectRef): string | undefined {
    if (this.texts?.dir !== project.dir) this.texts = { dir: project.dir, asked: false };
    const t = this.texts;
    if (!t.asked) {
      t.asked = true;
      void (async () => {
        try {
          const rel = (await textsFileFor(project, await bridge(), false)).file;
          const file = rel ? path.join(project.dir, rel) : undefined;
          if (this.texts !== t) return;
          t.asked = false;
          if (file !== t.file) {
            t.file = file;
            this.refresh();
          }
        } catch {
          // REDbridge not running: the texts file is left out until a later listing finds it
          if (this.texts === t) t.asked = false;
        }
      })();
    }
    return t.file;
  }

  async getTreeItem(node: Node): Promise<vscode.TreeItem> {
    if (node.kind === "shared") {
      const item = new vscode.TreeItem("Shared files", vscode.TreeItemCollapsibleState.Expanded);
      item.id = "project-shared";
      item.description = `${node.files.length}`;
      item.tooltip = "Files every quickhack of the project shares: the texts, the script new quickhacks need, the mod's REDnode package";
      item.iconPath = new vscode.ThemeIcon("files");
      return item;
    }
    if (node.kind === "file") {
      const r = node.row;
      const item = new vscode.TreeItem(r.label, vscode.TreeItemCollapsibleState.None);
      item.id = `project-file:${node.parent}:${r.file}`;
      item.description = r.rel;
      item.tooltip = `${r.label}\n${r.file}`;
      item.resourceUri = vscode.Uri.file(r.file);
      item.iconPath = r.folder ? vscode.ThemeIcon.Folder : vscode.ThemeIcon.File;
      item.contextValue = r.folder ? "edgehack.projectFolder" : "edgehack.projectFile";
      item.command = r.folder
        ? { command: "revealFileInOS", title: "Reveal in File Explorer", arguments: [vscode.Uri.file(r.file)] }
        : { command: "vscode.open", title: "Open", arguments: [vscode.Uri.file(r.file)] };
      return item;
    }
    // Listed at once: names and icons come with the game's catalog, which waits for REDbridge (its start and
    // TweakDB, 15 s or more), and the view lists again when it is loaded.
    const item = await docTreeItem(this.hub, node.entry, "project-doc:", "edgehack.doc", false);
    if (!this.hub.catalogNow && !this.awaitingCatalog) {
      this.awaitingCatalog = true;
      this.hub.catalog().then(
        () => this.refresh(),
        () => undefined,
      ).finally(() => (this.awaitingCatalog = false));
    }
    if (node.entry.files.length) item.collapsibleState = vscode.TreeItemCollapsibleState.Collapsed;
    if (node.twin) item.description = `${item.description ?? ""} · ${path.basename(node.entry.file)}`;
    if (node.newer) {
      item.description = `${item.description ?? ""} · newer in the Library (v${node.newer.to})`;
      item.tooltip = `${item.tooltip ?? ""}\nThe EDGE Library has version ${node.newer.to}; this project took ${node.newer.from ?? "an older one"}. Refresh from Library takes it again.`;
      item.contextValue = `${item.contextValue}.newer`;
    }
    return item;
  }

  /** The file a row stands for, for Reveal in File Explorer and Copy Path. */
  static fileOf(arg: unknown): string | undefined {
    const node = arg as Node | undefined;
    if (node && typeof node === "object") {
      if (node.kind === "doc") return node.entry.file;
      if (node.kind === "file") return node.row.file;
    }
    if (typeof arg === "string") return arg;
    if (arg instanceof vscode.Uri) return arg.fsPath;
    return undefined;
  }
}
