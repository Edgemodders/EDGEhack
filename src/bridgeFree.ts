// REDcode's Stop REDbridge, the answering side (EDGEhack #7): REDcode asks every program on the PC with a REDbridge
// of its own to end it while it is not using it, since each holds about 1 GB. The one that asks writes
// free-request.json in %LOCALAPPDATA%\REDcode and makes the folder free\<id>; each that has a REDbridge ends it or
// keeps it, and puts its answer in that folder (REDcode's docs/api.md, "Stop REDbridge"). Taken from REDcode's
// extensions/redcode/src/bridgeRest.ts (`answerFree`, MIT, Edgemodders). Only EDGEhack's MCP server has a REDbridge
// of its own: inside VS Code, EDGEhack uses REDcode's, which REDcode answers for. No VS Code imports.
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

/** What became of one REDbridge, as REDcode reads it. */
export interface FreeAnswer {
  pid: number;
  tool: string;
  /** The window's workspace, or "assistant" for an MCP server. */
  where?: string;
  result: "freed" | "busy" | "documents";
}

interface FreeRequest {
  id: string;
  at: string;
  /** The process that asks. */
  pid: number;
}

/** A REDbridge that can be asked to end: EDGEhack's RedBridge. */
export interface Freeable {
  readonly pid: number | undefined;
  free(quietMs?: number): "freed" | "off" | "busy" | "documents";
}

/** REDcode's folder for it: %LOCALAPPDATA%\REDcode. */
export const freeDir = (env: NodeJS.ProcessEnv = process.env): string => path.join(env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local"), "REDcode");

/** Others keep a REDbridge used this short a time ago: it is likely in the middle of a longer job (REDcode's value). */
const QUIET_MS = 5000;

function write(file: string, value: unknown): void {
  const part = `${file}.${process.pid}.part`;
  fs.writeFileSync(part, JSON.stringify(value));
  fs.renameSync(part, file);
}

/**
 * Answers Stop REDbridge for `bridge` (undefined while there is none): reads free-request.json, leaves out one already
 * answered, one older than 10 seconds and one whose id is not only letters, digits, - and _, frees the bridge unless it
 * is busy, and writes `free\<id>\<pid>.json`. `check` is exposed for the tests; the watcher calls it.
 */
export function answerFree(bridge: () => Freeable | undefined, where: () => string | undefined, dir = freeDir()): { check(): void; dispose(): void } {
  let seen = "";
  const check = (): void => {
    let request: FreeRequest;
    try {
      request = JSON.parse(fs.readFileSync(path.join(dir, "free-request.json"), "utf8")) as FreeRequest;
    } catch {
      return;
    }
    if (!request.id || request.id === seen || !/^[\w-]+$/.test(request.id)) return;
    seen = request.id;
    if (!(Math.abs(Date.now() - Date.parse(request.at)) <= 10_000)) return;
    const one = bridge(), pid = one?.pid;
    if (!one || pid === undefined) return;
    const result = one.free(request.pid === process.pid ? 0 : QUIET_MS);
    if (result === "off") return;
    try {
      write(path.join(dir, "free", request.id, `${pid}.json`), { pid, tool: "EDGEhack", where: where(), result } satisfies FreeAnswer);
    } catch {
      // The folder is gone: the one that asked has stopped waiting.
    }
  };
  let watcher: fs.FSWatcher | undefined;
  try {
    fs.mkdirSync(dir, { recursive: true });
    watcher = fs.watch(dir, (_event, file) => {
      if (!file || file.toLowerCase() === "free-request.json") setTimeout(check, 50);
    });
    watcher.on("error", () => undefined);
    watcher.unref();
  } catch {
    // No watch: this REDbridge ends after its idle time only.
  }
  return { check, dispose: () => watcher?.close() };
}
