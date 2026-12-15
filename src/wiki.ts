// The EDGE wiki's pages on EDGEhack, in an editor tab (EDGEhack #6, as REDcode has): a book button on each EDGEhack
// view opens that view's section, one on EDGEhack's editor tabs opens the page on what the tab shows, and EDGEhack:
// Open the Wiki opens EDGEhack's front page. The pages show in VS Code's own Simple Browser (the wiki allows being
// framed); without it, in the browser. The map from views and tabs to pages is in wikiPages.ts.

import * as vscode from "vscode";
import { WikiHome, WikiPages, wikiPageForTab } from "./wikiPages";

export const WikiBase = "https://edgemodders.ai/wiki/";

/** Opens a wiki page (relative to the wiki's root) in an editor tab, or in the browser when that cannot be done. */
export async function openWiki(page: string): Promise<void> {
  const url = WikiBase + page;
  try {
    await vscode.commands.executeCommand("simpleBrowser.show", url);
  } catch {
    await vscode.env.openExternal(vscode.Uri.parse(url));
  }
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
