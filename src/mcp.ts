// EDGEhack's MCP server for assistants (H4.5) ships inside the extension (dist/mcp/edgehack-mcp.cjs, built by
// esbuild.mjs from packages/edgehack-mcp). On start an installed EDGEhack copies it to a fixed path in EDGEhack's own
// folder, so an assistant's registration survives updates and each update refreshes the file; an F5 window copies it
// only for a pick in Connect an Assistant. It also registers the server with VS Code's own MCP support where the
// editor has it (1.101 and later). "Connect an Assistant (MCP)..." connects each assistant found on the PC, or copies
// the command or a JSON entry for other clients (src/connect.ts, EDGEfx's pattern). Following EDGEmat's (src/mcp.ts
// there). No keys are passed: the server needs none.

import * as vscode from "vscode";
import { exec, execFile } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { type Assistant, type Run, SERVER, addLine, connect, findAssistants, stateOf, titled, withCommands } from "./connect";

type Log = (line: string) => void;

/** Where the server lives for assistants: the same path for every version of EDGEhack. */
export const serverFile = (): string => path.join(process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local"), "EDGEhack", "server", "edgehack-mcp.cjs");

/** Copies the bundled server to its fixed path when it is missing or differs. */
export function installServer(extensionPath: string, log: Log): void {
  const from = path.join(extensionPath, "dist", "mcp", "edgehack-mcp.cjs");
  const to = serverFile();
  try {
    if (!fs.existsSync(from)) return log(`MCP: no server in the extension at ${from}`);
    const bundled = fs.readFileSync(from);
    if (fs.existsSync(to) && fs.readFileSync(to).equals(bundled)) return;
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const temp = `${to}.${process.pid}.tmp`;
    fs.writeFileSync(temp, bundled);
    fs.renameSync(temp, to);
    log(`MCP: server updated at ${to}`);
  } catch (e) {
    log(`MCP: could not copy the server to ${to}: ${e instanceof Error ? e.message : String(e)}`);
  }
}

interface McpApi {
  registerMcpServerDefinitionProvider?: (id: string, provider: unknown) => vscode.Disposable;
}
type McpDefinition = new (label: string, command: string, args: string[], env: Record<string, string>, version?: string) => unknown;

const editorMcp = () => {
  const lm = (vscode as unknown as { lm?: McpApi }).lm;
  const Def = (vscode as unknown as { McpStdioServerDefinition?: McpDefinition }).McpStdioServerDefinition;
  return lm?.registerMcpServerDefinitionProvider && Def ? { lm, Def } : undefined;
};

/** Registers the server with the editor's own MCP support, when it has one. VS Code's binary runs it as Node. */
export function registerWithEditor(version: string, log: Log): vscode.Disposable[] {
  const api = editorMcp();
  if (!api) return [];
  try {
    return [
      api.lm.registerMcpServerDefinitionProvider!("edgehack.mcp", {
        provideMcpServerDefinitions: () => [new api.Def("EDGEhack", process.execPath, [serverFile()], { ELECTRON_RUN_AS_NODE: "1" }, version)],
      }),
    ];
  } catch (e) {
    log(`MCP: the editor's MCP support is here but refused the server, so agents in this editor won't see it: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

/** Node 20 or later on the PATH, for an assistant to run the server with; else VS Code's own binary as Node. */
function runner(): Promise<{ command: string; env: Record<string, string> }> {
  return new Promise((resolve) => {
    execFile("node", ["--version"], { windowsHide: true, timeout: 10000 }, (err, out) => {
      const major = Number(/^v(\d+)/.exec(String(out).trim())?.[1] ?? 0);
      resolve(!err && major >= 20 ? { command: "node", env: {} } : { command: process.execPath, env: { ELECTRON_RUN_AS_NODE: "1" } });
    });
  });
}

/**
 * "Connect an Assistant (MCP)...": a "Connect ..." row for each assistant found on the PC (Claude Code and Codex
 * through their own commands, five apps through their own settings file), a "Copy the ..." row for each, then the rows
 * for any MCP client, last. The owner's yes of 2026-12-26 and 27 for every EDGE tool, EDGEfx's main e7bebd5 the
 * pattern, with EDGEchat's point: a plugin that already carries the server is said, and nothing is added beside it.
 * The detection and the commands are in src/connect.ts. EDGEHACK_CONNECT_HOME points it at a scratch home folder, for
 * tests.
 */
export async function connectAssistant(context: vscode.ExtensionContext, out: vscode.OutputChannel): Promise<void> {
  const log: Log = (line) => out.appendLine(line);
  if (!fs.existsSync(path.join(context.extensionPath, "dist", "mcp", "edgehack-mcp.cjs"))) {
    void vscode.window.showErrorMessage("EDGEhack: the MCP server file is missing. Reinstall EDGEhack, then try again.");
    return;
  }
  const file = serverFile();
  const home = process.env.EDGEHACK_CONNECT_HOME || os.homedir();
  const folder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  const plain: Run = (line, cwd) =>
    new Promise((resolve) => exec(line, { windowsHide: true, timeout: 60000, ...(cwd ? { cwd } : {}) }, (err, stdout, stderr) => resolve({ ok: !err, out: `${stdout}${stderr}`.trim() })));
  const shell = await withCommands(home, plain);
  const [run, found] = await Promise.all([runner(), findAssistants(home, shell, folder)]);
  const editorsNode = run.command === process.execPath;
  // What the editor's own registration gives, said only where it is true: VS Code's own chat reads it, and only with
  // AI features on (EDGEkit turns them off: chat.disableAIFeatures). Claude Code never reads it, in any editor.
  const chatOn = !!editorMcp() && vscode.workspace.getConfiguration("chat").get<boolean>("disableAIFeatures") !== true;
  const inEditor = chatOn ? "VS Code's own chat already sees EDGEhack's tools. For any other assistant, pick one below." : "Pick how to connect an assistant to EDGEhack's tools.";
  type Row = vscode.QuickPickItem & { act: "connect" | "copy" | "json" | "reveal"; who?: Assistant };
  const rows: Row[] = [
    ...found.map((a): Row => ({
      label: `$(plug) Connect ${a.name}`,
      description: stateOf(a),
      detail: a.connected.plugin && (a.connected.user || a.connected.here)
        ? `Every tool runs twice: ${a.connected.plugin} and an entry of EDGEhack's own. Pick it for the line that removes the own entry, leaving the plugin's.`
        : a.connected.plugin
        ? `Nothing to do: the plugin brings EDGEhack's tools to ${a.name}. A second registration would run every tool twice.`
        : a.config
        ? `Writes EDGEhack's entry into ${a.config}, after keeping a copy of the file beside it. Every other entry stays.`
        : `Registers EDGEhack for every ${a.name} session, replacing an older registration. Then start a new ${a.name} session${a.id === "claude" ? " in your WolvenKit project's folder" : ""}.`,
      act: "connect", who: a,
    })),
    ...found.filter((a) => !a.connected.plugin).map((a): Row => a.config
      ? { label: `$(json) Copy the ${a.name} entry`, description: "to add it yourself", detail: `The same entry, to paste into ${path.basename(a.config)}.`, act: "copy", who: a }
      : { label: `$(terminal) Copy the ${a.name} command`, description: "to run it yourself", detail: "The same registration, as one line to paste in a terminal.", act: "copy", who: a }),
    { label: "$(json) Copy a JSON entry", description: "for other MCP clients", detail: "The server entry for a client's MCP settings file.", act: "json" },
    { label: "$(file) Reveal the server file", description: file, detail: "Any MCP client can run it with Node 20 or later.", act: "reveal" },
  ];
  const picked = await vscode.window.showQuickPick(rows, { title: "EDGEhack: Connect an Assistant (MCP)", placeHolder: inEditor });
  if (!picked) return;
  // Put in place only now, for the pick that uses it: an F5 window opening the list does not change the server the
  // modder's assistant runs (EDGEfab's b90ce1d).
  installServer(context.extensionPath, log);
  if (!fs.existsSync(file)) {
    void vscode.window.showErrorMessage(`EDGEhack: the MCP server could not be put at ${file}. The output says why.`);
    return;
  }
  const node = editorsNode ? " It runs with VS Code's own Node, since Node 20 or later isn't on the PATH: connect again if VS Code moves." : "";

  if (picked.act === "reveal") {
    await vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(file));
    return;
  }
  if (picked.act === "json") {
    await vscode.env.clipboard.writeText(JSON.stringify({ [SERVER]: { command: run.command, args: [file], ...(Object.keys(run.env).length ? { env: run.env } : {}) } }, null, 2));
    void vscode.window.showInformationMessage(`Copied the JSON entry for EDGEhack's server.${node}`);
    return;
  }
  const a = picked.who!;
  const line = addLine(a.id, run, file);
  if (picked.act === "copy") {
    await vscode.env.clipboard.writeText(line);
    void vscode.window.showInformationMessage(a.config ? `Copied. Add it to ${a.config}, then start ${a.name} again.${node}` : `Copied. Paste it in a terminal, then start a new ${a.name} session.${node}`);
    log(`MCP: ${line}`);
    return;
  }

  log(a.config ? `MCP: EDGEhack's entry for ${a.config}` : `MCP: ${line}`);
  const result = await connect(a, shell, run, file, folder);
  if (result.removed.length) log(`MCP: removed EDGEhack's earlier registration with ${a.name} (${result.removed.join(", ")})`);
  log(`MCP: ${result.said}`);
  if (result.ok) {
    void vscode.window.showInformationMessage(`${result.said}${node}`);
    return;
  }
  if (a.connected.plugin) {
    if (!result.copy) {
      void vscode.window.showInformationMessage(result.said);
      return;
    }
    // Connected twice: the modder's own entry is theirs to remove, so the line is only copied.
    if ((await vscode.window.showWarningMessage(titled(result.said), "Copy the Remove Command")) === "Copy the Remove Command") await vscode.env.clipboard.writeText(result.copy);
    return;
  }
  const copyIt = a.config ? "Copy the Entry" : "Copy the Command";
  const choice = await vscode.window.showWarningMessage(titled(result.said), copyIt, "Show Log");
  if (choice === copyIt) await vscode.env.clipboard.writeText(result.copy ?? line);
  if (choice === "Show Log") out.show();
}
