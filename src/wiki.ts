// The EDGE wiki's pages on EDGEhack, in an editor tab (EDGEhack #6, as REDcode has): a book button on each EDGEhack
// view opens that view's section, one on EDGEhack's editor tabs opens the page on what the tab shows, and EDGEhack:
// Open the Wiki opens EDGEhack's front page. The pages show in a tab of the editor's integrated browser (the owner's
// word to EDGEkit, 2026-12-22: every EDGE tool's books open there), whose tab has its own Open in External Browser;
// in an editor without it, in VS Code's older Simple Browser (the wiki allows being framed); without that too, in the
// system browser. The map from views and tabs to pages is in wikiPages.ts.

import * as vscode from "vscode";
import { WikiHome, WikiPages, wikiPageForTab } from "./wikiPages";

export const WikiBase = "https://edgemodders.ai/wiki/";

/** Where a page opens, in this order: the integrated browser (its command takes the URL as text), the Simple Browser. */
export const WIKI_OPENERS = ["workbench.action.browser.open", "simpleBrowser.show"] as const;

/** Opens a wiki page (relative to the wiki's root) in an editor tab, or in the system browser when that cannot be done. */
export async function openWiki(page: string): Promise<void> {
  const url = WikiBase + page;
  for (const command of WIKI_OPENERS) {
    try {
      await vscode.commands.executeCommand(command, url);
      return;
    } catch {
      // not in this editor (an older VS Code, VSCodium, EDGEkit in a browser): the next way
    }
  }
  await vscode.env.openExternal(vscode.Uri.parse(url));
}

/** The active tab's view type, for its wiki page. */
function activeViewType(): string | undefined {
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  if (input instanceof vscode.TabInputCustom) return input.viewType;
  if (input instanceof vscode.TabInputWebview) return input.viewType;
  return undefined;
}

export function registerWiki(context: vscode.ExtensionContext): void {
  context.subscriptions.push(vscode.commands.registerCommand("edgehack.wiki", () => openWiki(WikiHome)));
  for (const [view, page] of Object.entries(WikiPages)) context.subscriptions.push(vscode.commands.registerCommand(`edgehack.wiki.${view}`, () => openWiki(page)));
  context.subscriptions.push(vscode.commands.registerCommand("edgehack.wiki.editor", () => openWiki(wikiPageForTab(activeViewType()))));
}
