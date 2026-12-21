// What EDGEhack's side bar views share for Search and Filter (the EDGE rule of 2026-12-20; the logic is in
// src/viewFilter.ts, with no VS Code): the header and the line above the rows, the Filter's box, and the rows the
// modder opened, which VS Code forgets once a filter or a search hides them (EDGEfx's finding, efccda6).
import * as vscode from "vscode";
import { viewState } from "./viewFilter";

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

/** A row's open or folded state as the modder left it, kept by the view, since VS Code forgets it once a filter hides the row. */
export class OpenRows<T> {
  private readonly open = new Map<string, boolean>();

  constructor(private readonly keyOf: (node: T) => string | undefined) {}

  follow(view: vscode.TreeView<T>): vscode.Disposable {
    const keep = (open: boolean) => (e: vscode.TreeViewExpansionEvent<T>): void => {
      const key = this.keyOf(e.element);
      if (key) this.open.set(key, open);
    };
    return vscode.Disposable.from(view.onDidExpandElement(keep(true)), view.onDidCollapseElement(keep(false)));
  }

  /** The row's state: as the modder left it, or `open` if they never touched it. */
  state(key: string, open: boolean): vscode.TreeItemCollapsibleState {
    return (this.open.get(key) ?? open) ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.Collapsed;
  }
}
