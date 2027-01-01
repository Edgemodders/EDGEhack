// #7: answering REDcode's Stop REDbridge (src/bridgeFree.ts), in a scratch folder with a stand-in bridge.
import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { answerFree, freeDir, type Freeable } from "../src/bridgeFree";

const scratch = () => fs.mkdtempSync(path.join(os.tmpdir(), "ehfree-"));
/** A stand-in bridge: answers what it is told, and notes the quiet time it was asked with. */
function standIn(pid: number | undefined, answer: ReturnType<Freeable["free"]>) {
  const asked: number[] = [];
  return { asked, bridge: { pid, free: (q = 0) => (asked.push(q), answer) } satisfies Freeable };
}
function ask(dir: string, id: string, pid = 12, at = new Date().toISOString()): void {
  fs.mkdirSync(path.join(dir, "free", id), { recursive: true });
  fs.writeFileSync(path.join(dir, "free-request.json"), JSON.stringify({ id, at, pid }));
}
const answer = (dir: string, id: string, pid: number) => JSON.parse(fs.readFileSync(path.join(dir, "free", id, `${pid}.json`), "utf8"));

test("the folder is REDcode's, under %LOCALAPPDATA%", () => {
  assert.equal(freeDir({ LOCALAPPDATA: "C:\\Users\\x\\AppData\\Local" }), path.join("C:\\Users\\x\\AppData\\Local", "REDcode"));
});

test("a quiet bridge is freed and says so, as EDGEhack's assistant; each request is answered once", () => {
  const dir = scratch();
  const s = standIn(4711, "freed");
  const a = answerFree(() => s.bridge, () => "assistant", dir);
  try {
    ask(dir, "12-1798700000000");
    a.check();
    assert.deepEqual(answer(dir, "12-1798700000000", 4711), { pid: 4711, tool: "EDGEhack", where: "assistant", result: "freed" });
    assert.deepEqual(s.asked, [5000], "another program asked: kept if used in the last 5 s");
    a.check();
    assert.equal(s.asked.length, 1, "the same request is not answered twice");
    assert.deepEqual(fs.readdirSync(path.join(dir, "free", "12-1798700000000")), ["4711.json"], "written through a temporary name, renamed");
  } finally {
    a.dispose();
  }
});

test("a busy bridge answers busy; none running, a stale request or a bad id gets no answer", () => {
  const dir = scratch();
  let s = standIn(4711, "busy");
  const a = answerFree(() => s.bridge, () => "assistant", dir);
  try {
    ask(dir, "a1");
    a.check();
    assert.equal(answer(dir, "a1", 4711).result, "busy");
    s = standIn(4711, "off");
    ask(dir, "a2");
    a.check();
    assert.deepEqual(fs.readdirSync(path.join(dir, "free", "a2")), [], "not running: nothing to say");
    s = standIn(undefined, "freed");
    ask(dir, "a3");
    a.check();
    assert.deepEqual(s.asked, [], "no process: not asked");
    s = standIn(4711, "freed");
    ask(dir, "a4", 12, new Date(Date.now() - 60_000).toISOString());
    a.check();
    assert.deepEqual(s.asked, [], "older than 10 s: left out");
    fs.writeFileSync(path.join(dir, "free-request.json"), JSON.stringify({ id: "../evil", at: new Date().toISOString(), pid: 12 }));
    a.check();
    assert.deepEqual(s.asked, [], "an id with more than letters, digits, - and _: left out");
    ask(dir, "a5", process.pid);
    a.check();
    assert.deepEqual(s.asked, [0], "asked by this very process: no quiet time");
  } finally {
    a.dispose();
  }
});

test("the folder gone: no answer, no error", () => {
  const dir = scratch();
  const s = standIn(4711, "freed");
  const a = answerFree(() => s.bridge, () => "assistant", dir);
  try {
    fs.writeFileSync(path.join(dir, "free-request.json"), JSON.stringify({ id: "gone", at: new Date().toISOString(), pid: 12 }));
    assert.doesNotThrow(() => a.check());
    assert.equal(fs.existsSync(path.join(dir, "free", "gone")), false);
  } finally {
    a.dispose();
  }
});
