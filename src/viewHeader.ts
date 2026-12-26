// What EDGEhack's side bar views share for Search and Filter (the EDGE rule of 2026-12-20; the logic is in
// src/viewFilter.ts, with no VS Code): the header and the line above the rows, the Filter's box, and the rows the
// modder opened, which VS Code forgets once a filter or a search hides them (EDGEfx's finding, efccda6).
import * as vscode from "vscode";
import { RowMemory, viewState } from "./viewFilter";

/** Sets a view's header (its own words, such as the project's name, then "search · filter") and the line above its rows. */
export function showState(view: vscode.TreeView<unknown> | undefined, own: string | undefined, state: Parameters<typeof viewState>[0]): void {
  if (!view) return;
  const s = viewState(state);
  view.description = [own, s.description].filter(Boolean).join(" · ") || undefined;
  view.message = s.message;
}

/** Asks what to filter by, starting from the filter on now. Undefined: the box was closed, nothing changes. */
export function askFilter(where: string, now: string): Thenable<string | undefined> {
  return vscode.window.showInputBox({
    title: `Filter ${where}`,
    prompt: "Keeps the rows with every word, as typed, in their name or path. It adds none, and stays until cleared. Empty clears it.",
    value: now,
  });
}

/**
 * A row's open or folded state as the modder left it, kept by the view (RowMemory in src/viewFilter.ts holds the
 * rule): VS Code forgets it once a filter hides the row. A view calls `narrow` when its filter or search goes on or
 * off, `state` with no filter or search, and `narrowedState` with one.
 */
export class OpenRows<T> {
  private readonly memory = new RowMemory();

  constructor(private readonly keyOf: (node: T) => string | undefined) {}

  follow(view: vscode.TreeView<T>): vscode.Disposable {
    const keep = (open: boolean) => (e: vscode.TreeViewExpansionEvent<T>): void => this.memory.note(this.keyOf(e.element), open);
    return vscode.Disposable.from(view.onDidExpandElement(keep(true)), view.onDidCollapseElement(keep(false)));
  }

  narrow(on: boolean): void {
    this.memory.narrow(on);
  }

  /** With no filter or search: as the modder left it, or `open` if they never touched it. */
  state(key: string, open: boolean): vscode.TreeItemCollapsibleState {
    return expanded(this.memory.isOpen(key, open));
  }

  /** With a filter or a search: as the modder left it since it came on, or `byItself`, open where the matches are. */
  narrowedState(key: string, byItself: boolean): vscode.TreeItemCollapsibleState {
    return expanded(this.memory.isOpenNarrowed(key, byItself));
  }
}

const expanded = (open: boolean): vscode.TreeItemCollapsibleState => (open ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.Collapsed);
