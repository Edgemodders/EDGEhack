// Which page of the EDGE wiki covers which part of EDGEhack (no VS Code imports). Pages are relative to the wiki's
// root, https://edgemodders.ai/wiki/; anchors are the wiki's own heading ids, so keep those headings' names. Check
// them on the live wiki with `npm run check:wiki` whenever the wiki's EDGEhack pages change (EDGEhack #6, as REDcode's).

/**
 * Each view's wiki page, by the end of its view id (`edgehack.<view>`); each has a command `edgehack.wiki.<view>` in
 * package.json, shown on that view's title bar.
 */
export const WikiPages: Record<string, string> = {
  desk: "edgehack/desk-library.html#the-desk",
  project: "edgehack/desk-library.html#the-project-group",
  library: "edgehack/desk-library.html#the-library-view",
  quickhacks: "edgehack/install.html#where-it-shows",
};

export const WikiHome = "edgehack/index.html";

/** Each editor tab's page, by its view type (the custom editor's or a panel's). */
const ByViewType: Record<string, string> = {
  // A quickhack's document (`*.quickhack.json`) in the editor.
  "edgehack.quickhack.editor": "edgehack/editor.html",
  // A game quickhack's read-only page, with Edit... and Clone and Modify...
  "edgehack.quickhack": "edgehack/editor.html#two-kinds-of-quickhack",
};

/**
 * The wiki page for an editor tab, by its view type (VS Code may prefix a panel's, as `mainThreadWebview-<type>`).
 * EDGEhack's front page for anything else.
 */
export function wikiPageForTab(viewType: string | undefined): string {
  const type = viewType?.replace(/^.*?(edgehack\.)/, "$1") ?? "";
  return ByViewType[type] ?? WikiHome;
}
