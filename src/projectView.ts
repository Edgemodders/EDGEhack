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
import { docNames, noteItem } from "./deskView";
import { Filter, filterEmptied, narrowBranch } from "./viewFilter";
import { OpenRows, showState } from "./viewHeader";

type Node =
  /** `files` and `whole`: the files the filter keeps, and whether that is all of them. */
  | { kind: "doc"; entry: ProjectQuickhack; files: ProjectFileRow[]; whole: boolean; newer?: { from?: number; to: number }; twin?: boolean }
  | { kind: "file"; row: ProjectFileRow; parent: string }
  | { kind: "shared"; files: ProjectFileRow[]; whole: boolean }
  | { kind: "note"; text: string };

const SHARED = "Shared files";
/** REDcode's editor for game-format files under another name (`.json`, `.csv`, `.xbm`), its view type `redcode.cr2wOption`. */
const REDCODE_CR2W_OPTION = "redcode.cr2wOption";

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
  /** Narrows the view by a quickhack's name, its family, or the path of it or a file written for it (the EDGE rule of 2026-12-20). */
  readonly filter = new Filter();
  readonly rows = new OpenRows<Node>((n) => (n.kind === "doc" ? n.entry.file : n.kind === "shared" ? "shared" : undefined));
  view?: vscode.TreeView<Node>;

  constructor(private readonly hub: Hub) {
    hub.onDidRefresh(() => this.refresh());
  }

  setFilter(text: string): void {
    this.filter.set(text);
    void vscode.commands.executeCommand("setContext", "edgehack.filtering.project", this.filter.on);
    this.rows.narrow(this.filter.on);
    this.changed.fire(undefined);
  }

  /** Part of each row's id, so the plain view's rows come back as the modder left them after a filter. */
  private get stateKey(): string {
    return this.filter.on ? `f:${this.filter.text}|` : "";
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
    if (!project) {
      showState(this.view, undefined, { shown: 0, of: 0 });
      return [];
    }
    if (node?.kind === "doc") return node.files.map((row) => ({ kind: "file", row, parent: node.entry.file }));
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
    const fileWords = (f: ProjectFileRow) => [f.label, f.rel];
    const out: Node[] = [];
    for (const entry of docs) {
      const kept = narrowBranch(this.filter, [...docNames(this.hub, entry.doc), path.relative(project.dir, entry.file)], entry.files, fileWords);
      if (!kept) continue;
      out.push({
        kind: "doc",
        entry,
        files: kept.children,
        whole: kept.whole,
        newer: newer.get(path.resolve(entry.file).toLowerCase()),
        twin: !!entry.doc && (names.get(entry.doc.name ?? "") ?? 0) > 1,
      });
    }
    showState(this.view, project.name, { filter: this.filter.on ? this.filter.text : undefined, shown: out.length, of: docs.length });
    // Empty, the view's welcome text says the project has no quickhack and where they are looked for.
    if (!docs.length) return out;
    const shared = narrowBranch(this.filter, [SHARED], sharedFiles(project, this.textsFile(project)), fileWords);
    if (shared?.children.length) out.push({ kind: "shared", files: shared.children, whole: shared.whole });
    if (!out.length) return [{ kind: "note", text: filterEmptied(this.filter.text, "quickhack or file of the project") }];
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
    const key = this.stateKey;
    if (node.kind === "note") return noteItem(node.text);
    if (node.kind === "shared") {
      const item = new vscode.TreeItem(SHARED, this.filter.on ? this.rows.narrowedState("shared", true) : this.rows.state("shared", true));
      item.id = `${key}project-shared`;
      item.description = `${node.files.length}`;
      item.tooltip = "Files every quickhack of the project shares: the texts, the script new quickhacks need, the mod's REDnode package";
      item.iconPath = new vscode.ThemeIcon("files");
      return item;
    }
    if (node.kind === "file") {
      const r = node.row;
      const item = new vscode.TreeItem(r.label, vscode.TreeItemCollapsibleState.None);
      item.id = `${key}project-file:${node.parent}:${r.file}`;
      item.description = r.rel;
      item.tooltip = `${r.label}\n${r.file}`;
      item.resourceUri = vscode.Uri.file(r.file);
      item.iconPath = r.folder ? vscode.ThemeIcon.Folder : vscode.ThemeIcon.File;
      item.contextValue = r.folder ? "edgehack.projectFolder" : "edgehack.projectFile";
      // A game-format file under a text name (the onscreens texts) opens in REDcode's editor, as REDcode's own Project
      // view does; VS Code's text editor shows it only as a binary file.
      item.command = r.folder
        ? { command: "revealFileInOS", title: "Reveal in File Explorer", arguments: [vscode.Uri.file(r.file)] }
        : r.edgefx
          ? { command: "edgehack.openEffect", title: "Open in EDGEfx", arguments: [r.file, r.edgefx] }
          : r.cr2w
            ? { command: "vscode.openWith", title: "Open", arguments: [vscode.Uri.file(r.file), REDCODE_CR2W_OPTION] }
            : { command: "vscode.open", title: "Open", arguments: [vscode.Uri.file(r.file)] };
      if (r.edgefx) {
        item.iconPath = new vscode.ThemeIcon("flame");
        item.tooltip = `${r.label}\n${r.file}\nThe effect is EDGEfx's file: EDGEhack only names it, and never changes or removes it.`;
      }
      return item;
    }
    // Listed at once: names and icons come with the game's catalog, which waits for REDbridge (its start and
    // TweakDB, 15 s or more), and the view lists again when it is loaded.
    const item = await docTreeItem(this.hub, node.entry, `${key}project-doc:`, "edgehack.doc", false);
    if (!this.hub.catalogNow && !this.awaitingCatalog) {
      this.awaitingCatalog = true;
      this.hub.catalog().then(
        () => this.refresh(),
        () => undefined,
      ).finally(() => (this.awaitingCatalog = false));
    }
    // A quickhack the filter kept for some of its files opens, so the files it kept are seen.
    if (node.files.length) item.collapsibleState = this.filter.on ? this.rows.narrowedState(node.entry.file, !node.whole) : this.rows.state(node.entry.file, false);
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
