// EDGEhack's entry point: the side bar's views (the Desk from H3.7, the Project view, the Library from H5,
// the Quickhacks view from H1), the quickhack page, and edgehack.openQuickhack, which any tool can call with any record
// of a quickhack (docs/design.md, "Opening a quickhack from anywhere").
import * as vscode from "vscode";
import { Hub } from "./hub";
import { QuickhacksView } from "./quickhacksView";
import { QuickhackPage } from "./page";
import { recordOfArg } from "./quickhack";
import { EDGEFX_ID, EditorViewType, edgefxRow, QuickhackEditor } from "./editor";
import { parseDoc, printDoc, type QuickhackDoc } from "./document";
import { withVisualChange } from "./visuals";
import { DeskView } from "./deskView";
import { LibraryView } from "./libraryView";
import { ProjectView } from "./projectView";
import { registerLibrary } from "./libraryCommands";
import { copyName, deskItems, deskRoot, duplicateDeskItem, deskNewHackProblem } from "./desk";
import { projectDocs, projectFilesOf, scriptEntries } from "./projectDocs";
import { writeScriptPackage } from "./scripts";
import { removeTexts } from "./projectFiles";
import { bridge, redcode } from "./redcode";
import { clearOpenAIKey, initKeys, setOpenAIKey, watchKeys } from "./openaiKey";
import { connectAssistant, installServer, registerWithEditor } from "./mcp";
import { registerWiki } from "./wiki";
import { askFilter } from "./viewHeader";
import * as path from "node:path";

/** An empty tree, so a view shows its welcome text until its phase fills it. */

export function activate(context: vscode.ExtensionContext): void {
  const log = vscode.window.createOutputChannel("EDGEhack");
  initKeys(context, (line) => log.appendLine(line));
  // The OpenAI key in REDcode's Keys (EDGEhack #3): its changes heard, and EDGEhack's own copy moved there once.
  void watchKeys().then((d) => context.subscriptions.push(...d), (e: unknown) => log.appendLine(`OpenAI: key changes not watched: ${e instanceof Error ? e.message : String(e)}`));
  // The wiki's book buttons on each view and editor tab, and EDGEhack: Open the Wiki (EDGEhack #6).
  registerWiki(context);
  const hub = new Hub(context.extensionUri, context.globalStorageUri, log);
  const quickhacks = new QuickhacksView(hub);
  const view = vscode.window.createTreeView("edgehack.quickhacks", { treeDataProvider: quickhacks, showCollapseAll: true });
  quickhacks.view = view;

  const editor = new QuickhackEditor(hub);
  const desk = new DeskView(hub);
  const deskTree = vscode.window.createTreeView("edgehack.desk", { treeDataProvider: desk });
  desk.view = deskTree;
  editor.onDeskChanged = () => desk.refresh();
  // The Project view (2026-12-07): the open REDcode project's quickhacks and their files.
  const projectView = new ProjectView(hub);
  const projectTree = vscode.window.createTreeView("edgehack.project", { treeDataProvider: projectView, showCollapseAll: true });
  projectView.view = projectTree;
  void projectView.watch().then((d) => context.subscriptions.push(d), (e: unknown) => log.appendLine(`Project: not watched: ${e instanceof Error ? e.message : String(e)}`));
  // The EDGE Library (H5): its view, and its commands in libraryCommands.ts.
  const library = new LibraryView(hub);
  const libraryTree = vscode.window.createTreeView("edgehack.library", { treeDataProvider: library });
  library.view = libraryTree;
  // Each view keeps the rows the modder opened, which VS Code forgets once a filter or a search hides them.
  context.subscriptions.push(quickhacks.rows.follow(view), projectView.rows.follow(projectTree), library.rows.follow(libraryTree));
  // A Library item's new version marks the project's copy as newer.
  context.subscriptions.push(library.onDidChangeTreeData(() => projectView.refresh()));
  void desk.watch().then((d) => context.subscriptions.push(d), (e: unknown) => log.appendLine(`Desk: not watched: ${e instanceof Error ? e.message : String(e)}`));
  const failed = (err: unknown): void => void vscode.window.showErrorMessage(err instanceof Error ? err.message : String(err));

  const open = async (arg?: unknown): Promise<void> => {
    let target = recordOfArg(arg);
    if (!target) {
      target = await vscode.window.showInputBox({ title: "Open a Quickhack", prompt: "A quickhack's record, such as Items.OverheatLvl2Program or QuickHack.OverheatHack" });
      if (!target) return;
    }
    try {
      const catalog = await hub.catalog();
      const key = catalog.families.some((f) => f.key === target) ? target : await hub.keyOf(target);
      if (!key) {
        void vscode.window.showInformationMessage(`${target} is not a quickhack. EDGEhack opens quickhack items, their actions (any tier, Boss, Chimera or Spread), their crafting specs, and device and vehicle hacks.`);
        return;
      }
      await QuickhackPage.show(hub, key, target.startsWith("Items.") ? target : undefined);
    } catch (e) {
      void vscode.window.showErrorMessage(e instanceof Error ? e.message : String(e));
    }
  };

  // The MCP server for assistants (H4.5): copied where a Claude Code registration finds it, and offered to
  // the editor's own agents where VS Code has MCP support. Refreshed by an installed EDGEhack at each start, never by
  // an F5 window, whose work in progress would then run in the modder's assistant (EDGEfx's e7bebd5, EDGEfab's
  // b90ce1d). Connect an Assistant puts it in place for a pick that uses it, in either.
  if (context.extensionMode !== vscode.ExtensionMode.Development) installServer(context.extensionPath, (line) => log.appendLine(line));
  const version = String((context.extension.packageJSON as { version?: string }).version ?? "");

  context.subscriptions.push(
    log,
    view,
    deskTree,
    projectTree,
    vscode.commands.registerCommand("edgehack.project.refresh", () => projectView.refresh()),
    // Reveal in File Explorer and Copy Path, on the Project view's rows.
    vscode.commands.registerCommand("edgehack.project.reveal", async (arg?: unknown) => {
      const file = ProjectView.fileOf(arg);
      if (file) await vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(file));
    }),
    vscode.commands.registerCommand("edgehack.project.copyPath", async (arg?: unknown) => {
      const file = ProjectView.fileOf(arg);
      if (file) await vscode.env.clipboard.writeText(file);
      return file;
    }),
    ...registerWithEditor(version, (line) => log.appendLine(line)),
    vscode.commands.registerCommand("edgehack.connectAssistant", () => connectAssistant(context, log)),
    // Clone and Modify straight onto the Desk, whether a project is open or not.
    vscode.commands.registerCommand("edgehack.desk.new", async (key?: string, name?: string) => {
      try {
        let family = typeof key === "string" ? key : undefined;
        if (!family) {
          const catalog = await hub.catalog();
          const pick = await vscode.window.showQuickPick(
            catalog.families.map((f) => ({ label: f.name, description: f.category, key: f.key })),
            { title: "Clone Quickhack", placeHolder: "The game's quickhack to start from" },
          );
          family = pick?.key;
        }
        if (!family) return undefined;
        return await editor.makeNew(family, name, true);
      } catch (err) {
        failed(err);
        return undefined;
      }
    }),
    vscode.commands.registerCommand("edgehack.desk.addToProject", async (arg?: unknown) => {
      try {
        const item = DeskView.itemOf(arg);
        if (!item) return undefined;
        const file = await editor.addToProject(item.file);
        projectView.refresh();
        desk.refresh();
        return file;
      } catch (err) {
        failed(err);
        return undefined;
      }
    }),
    vscode.commands.registerCommand("edgehack.desk.duplicate", async (arg?: unknown, given?: string) => {
      try {
        const item = DeskView.itemOf(arg);
        if (!item?.doc) return undefined;
        const keys = (await hub.catalog()).families.map((f) => f.key);
        const root = deskRoot();
        const name =
          given ??
          (await vscode.window.showInputBox({
            title: `Duplicate ${item.doc.name ?? item.doc.family}`,
            prompt: "The copy's name, as players see it.",
            value: copyName(root, keys, item.doc),
            validateInput: (text) => (text ? deskNewHackProblem(root, keys, item.doc!.family, text) : undefined),
          }));
        if (!name) return undefined;
        const copy = duplicateDeskItem(root, keys, item, name);
        desk.refresh();
        await vscode.commands.executeCommand("vscode.openWith", vscode.Uri.file(copy.file), "edgehack.quickhack.editor");
        return copy.file;
      } catch (err) {
        failed(err);
        return undefined;
      }
    }),
    // To the Recycle Bin, not deleted for good, after asking.
    vscode.commands.registerCommand("edgehack.desk.remove", async (arg?: unknown, confirmed?: boolean) => {
      try {
        const item = DeskView.itemOf(arg);
        if (!item) return false;
        const shown = item.doc?.name || item.doc?.family || item.folder;
        if (confirmed !== true) {
          const choice = await vscode.window.showWarningMessage(`Move ${shown} off the Desk, to the Recycle Bin?`, { modal: true, detail: "A copy you added to a project stays in the project." }, "Move to Recycle Bin");
          if (choice !== "Move to Recycle Bin") return false;
        }
        for (const tab of vscode.window.tabGroups.all.flatMap((g) => g.tabs)) {
          const uri = (tab.input as { uri?: vscode.Uri } | undefined)?.uri;
          if (uri && uri.fsPath.startsWith(item.folder)) await vscode.window.tabGroups.close(tab);
        }
        if (!(await toRecycleBin([item.folder], `Move ${shown} off the Desk`))) return false;
        desk.refresh();
        return true;
      } catch (err) {
        failed(err);
        return false;
      }
    }),
    vscode.commands.registerCommand("edgehack.project.remove", async (arg?: unknown, confirmed?: boolean) => {
      try {
        const entry = DeskView.projectDocOf(arg);
        const project = (await redcode()).project();
        if (!entry || !project) return false;
        const id = path.basename(entry.file).replace(/\.quickhack\.json$/, "");
        const files = projectFilesOf(project, id);
        const shown = entry.doc?.name || entry.doc?.family || id;
        if (confirmed !== true) {
          const list = files.map((f) => path.relative(project.dir, f).split(path.sep).join("/"));
          const choice = await vscode.window.showWarningMessage(
            `Remove ${shown} from ${project.name}?`,
            { modal: true, detail: `These go to the Recycle Bin:\n${list.join("\n")}\n\nIts texts are taken out of the project's onscreens file${entry.doc?.scripts ? ", and it out of the mod's REDnode package; its script file stays" : ""}.${onTheDesk(entry.doc) ? " A copy on the Desk stays." : ""}` },
            "Remove from Project",
          );
          if (choice !== "Remove from Project") return false;
        }
        for (const tab of vscode.window.tabGroups.all.flatMap((g) => g.tabs)) {
          const uri = (tab.input as { uri?: vscode.Uri } | undefined)?.uri;
          if (uri && files.some((f) => uri.fsPath === f || uri.fsPath.startsWith(f + path.sep))) await vscode.window.tabGroups.close(tab);
        }
        if (!(await toRecycleBin(files, `Remove ${shown} from ${project.name}`))) return false;
        try {
          await removeTexts(project, await bridge(), id);
        } catch (err) {
          void vscode.window.showWarningMessage(`EDGEhack removed ${shown}, but not its texts from the onscreens file: ${err instanceof Error ? err.message : String(err)}`);
        }
        // The mod's REDnode package without it (H3c.3). Its script file is the modder's and stays.
        try {
          writeScriptPackage(project, await scriptEntries(project, (key) => hub.family(key), undefined, id));
        } catch (err) {
          void vscode.window.showWarningMessage(`EDGEhack removed ${shown}, but could not write the mod's REDnode package again: ${err instanceof Error ? err.message : String(err)}`);
        }
        hub.log.appendLine(`Removed ${id} from ${project.name}: ${files.join(", ")}`);
        projectView.refresh();
        return true;
      } catch (err) {
        failed(err);
        return false;
      }
    }),
    libraryTree,
    library.watch(),
    ...registerLibrary(context, hub, editor, desk, library),
    vscode.commands.registerCommand("edgehack.openQuickhack", open),
    // The same, as REDcode's TweakDB view menu entry: a separate id so the palette shows only one.
    vscode.commands.registerCommand("edgehack.openQuickhackFromREDcode", open),
    editor.register(),
    vscode.commands.registerCommand("edgehack.editQuickhack", async (key?: string) => {
      try {
        if (key) await editor.edit(key);
      } catch (err) {
        void vscode.window.showErrorMessage(err instanceof Error ? err.message : String(err));
      }
    }),
    // From the page with a family's key, from the view with its node; a name skips the question.
    vscode.commands.registerCommand("edgehack.newQuickhack", async (from?: unknown, name?: string) => {
      try {
        const key = typeof from === "string" ? from : QuickhacksView.familyOf(from as never);
        if (!key) return undefined;
        const file = await editor.makeNew(key, name);
        projectView.refresh();
        return file;
      } catch (err) {
        void vscode.window.showErrorMessage(err instanceof Error ? err.message : String(err));
        return undefined;
      }
    }),
    // Search decides what is in the Quickhacks view; Filter narrows what each view shows (the EDGE rule of
    // 2026-12-20, src/viewFilter.ts). A text given as an argument skips the box, for the smoke test. The magnifier is
    // filled while a search is on, as the funnel for a filter (the owner's rule for every EDGE tool, 2026-12-28, with
    // EDGEweb's shared icon font media/edge-search-filled.ttf): two commands, one box.
    ...["edgehack.quickhacks.search", "edgehack.quickhacks.searchOn"].map((command) =>
      vscode.commands.registerCommand(command, async (given?: unknown) => {
        const text = typeof given === "string" ? given : await vscode.window.showInputBox({
          title: "Search Quickhacks",
          prompt: "Loose words, parts of names or what a quickhack does, such as fire, blind or shock: each must begin a word of its names, texts or effects. Empty clears it.",
          value: quickhacks.searchText,
        });
        if (text !== undefined) quickhacks.setSearch(text);
      }),
    ),
    vscode.commands.registerCommand("edgehack.quickhacks.clearSearch", () => quickhacks.setSearch("")),
    ...(
      [
        ["quickhacks", "Quickhacks", quickhacks],
        ["desk", "the Desk", desk],
        ["project", "the Project", projectView],
        ["library", "the Library", library],
      ] as const
    ).flatMap(([id, where, v]) => [
      // The funnel is filled while a filter is on (the owner's rule for every EDGE tool, 2026-12-25): two commands, one box.
      ...[`edgehack.${id}.filter`, `edgehack.${id}.filterOn`].map((command) =>
        vscode.commands.registerCommand(command, async (given?: unknown) => {
          const text = typeof given === "string" ? given : await askFilter(where, v.filter.text);
          if (text !== undefined) v.setFilter(text);
        }),
      ),
      vscode.commands.registerCommand(`edgehack.${id}.clearFilter`, () => v.setFilter("")),
    ]),
    vscode.commands.registerCommand("edgehack.quickhacks.refresh", () => hub.refresh()),
    // Visuals (H7): a quickhack's effect opens in EDGEfx, or in REDcode without it.
    vscode.commands.registerCommand("edgehack.openEffect", async (file: string, gamePath: string) => {
      if (vscode.extensions.getExtension(EDGEFX_ID)) await vscode.commands.executeCommand("edgefx.openEffect", edgefxRow(file, gamePath));
      else await vscode.commands.executeCommand("vscode.open", vscode.Uri.file(file));
    }),
    // On an effect in EDGEfx's Project view: pick one of the project's quickhacks to play it when it lands.
    vscode.commands.registerCommand("edgehack.playOnLand", async (node?: { project?: { file?: string; path?: string; kind?: string } }) => {
      try {
        const fx = node?.project;
        if (!fx?.path || fx.kind !== "effect") return;
        const project = (await redcode()).project();
        if (!project) throw new Error("Open the REDcode project the effect is in first.");
        const docs = projectDocs(project).filter((d): d is typeof d & { doc: QuickhackDoc } => !!d.doc);
        if (!docs.length) {
          void vscode.window.showInformationMessage("This project has no quickhacks yet. Make one in EDGEhack (Clone and Modify), then play the effect on it.");
          return;
        }
        const catalog = hub.catalogNow;
        const nameOf = (d: QuickhackDoc) => d.name || catalog?.families.find((f) => f.key === d.family)?.name || d.family;
        const pick = await vscode.window.showQuickPick(
          docs.map((d) => ({ label: nameOf(d.doc), description: d.doc.visuals?.[0] ? `plays ${d.doc.visuals[0].effect} now` : d.doc.newHack ? "new quickhack" : "a change to the game's", d })),
          { title: `Play ${fx.path} when a quickhack lands`, placeHolder: "The quickhack that plays it" },
        );
        if (!pick) return;
        const uri = vscode.Uri.file(pick.d.file);
        const text = await vscode.workspace.openTextDocument(uri);
        const next = withVisualChange(parseDoc(text.getText()), { effect: fx.path });
        const edit = new vscode.WorkspaceEdit();
        edit.replace(uri, new vscode.Range(text.positionAt(0), text.positionAt(text.getText().length)), printDoc(next));
        await vscode.workspace.applyEdit(edit);
        await vscode.commands.executeCommand("vscode.openWith", uri, EditorViewType);
        // The save first and the effect by its file name: a folded notification shows only its start (EDGEweb's run, 2026-12-28).
        void vscode.window.showInformationMessage(`Save ${pick.label} to keep it: it plays ${fx.path.split(/[\\/]/).pop()} on land.`);
      } catch (err) {
        failed(err);
      }
    }),
    vscode.commands.registerCommand("edgehack.openInREDcode", (node: unknown) => {
      const record = QuickhacksView.recordOf(node as never);
      if (record) void vscode.commands.executeCommand("redcode.openTweakRecord", record);
    }),
    // setOpenAIKey says where the key was saved: REDcode's Keys, or VS Code's secret storage with an older REDcode.
    vscode.commands.registerCommand("edgehack.setOpenAIKey", () => setOpenAIKey()),
    vscode.commands.registerCommand("edgehack.clearOpenAIKey", () => clearOpenAIKey()),
  );
}

export function deactivate(): void {}

/**
 * Moves files and folders to the Recycle Bin. A drive with none (a network share, a subst drive) refuses the move:
 * then one question offers to delete them for good. False when the player keeps them.
 */
async function toRecycleBin(files: string[], what: string): Promise<boolean> {
  let permanent = false;
  for (const f of files) {
    const uri = vscode.Uri.file(f);
    try {
      await vscode.workspace.fs.delete(uri, { recursive: true, useTrash: !permanent });
    } catch (err) {
      if (permanent) throw err;
      if (err instanceof vscode.FileSystemError && err.code === "FileNotFound") continue; // gone already
      const choice = await vscode.window.showWarningMessage(
        `${what}: the Recycle Bin is not available for these files`,
        { modal: true, detail: `${f}\n\n${err instanceof Error ? err.message : String(err)}\n\nThis happens on network and subst drives. Delete them permanently instead? They cannot be brought back.` },
        "Delete Permanently",
      );
      if (choice !== "Delete Permanently") return false;
      permanent = true;
      await vscode.workspace.fs.delete(uri, { recursive: true, useTrash: false });
    }
  }
  return true;
}

/** A Desk copy of the same quickhack (same name and family), for the Remove question. */
function onTheDesk(doc: { name?: string; family?: string } | undefined): boolean {
  if (!doc) return false;
  try {
    return deskItems().some((d) => d.doc && d.doc.family === doc.family && (d.doc.name ?? "") === (doc.name ?? ""));
  } catch {
    return false;
  }
}
