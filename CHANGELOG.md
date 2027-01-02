# Changelog

What changed in each EDGEhack release, for players. Each release takes its notes from its section here: the GitHub release, the Marketplace's changelog tab and the version's changelog on the Nexus Mods page.

How to keep it (the Edgemodders convention):

- With each change a player would notice, add a line under **Unreleased**, in its group: **New**, **Changed**, **Fixed** or **Other**. One change per line. Leave out test-only changes.
- Before a release, rename **Unreleased** to `## <version> (<date>)` and start a new empty **Unreleased** above it.
- With the rename, write the section's **Nexus summary** under its heading: an HTML comment that starts `<!-- nexus` and ends `-->`, with one short plain line per change a player would notice, each starting `New:`, `Changed:`, `Fixed:`, `Other:` or `Needs:`, at most 120 characters and 12 lines, no markdown. Nexus shows each line as one entry in a small text field and cannot edit it once posted. The comment hides it on GitHub; the release workflow posts it with a "Full changelog" link and stops if it is missing or too long (EDGErepo's README, "Nexus changelogs").
- Links are full URLs, since the same text goes to GitHub.

## Unreleased

## 0.1.8 (2027-01-01)

<!-- nexus
Changed: The assistant server stops its REDbridge after 15 idle minutes, and when REDcode asks, to free memory
Other: REDcode's TweakDB view and other EDGE tools now offer EDGEhack for a quickhack's records
-->

**Changed**

- The assistant server (`@edgemodders/edgehack-mcp`), run outside VS Code, ends its REDbridge after 15 minutes without a call, and when REDcode's **Stop REDbridge** asks, and starts it again at the next call. Each REDbridge holds about 1 GB. Inside VS Code, EDGEhack uses REDcode's REDbridge, as before (EDGEhack #7).

**Other**

- EDGEhack tells the other EDGE tools which records it opens: quickhack items and quickhack actions, people's, devices' and vehicles'. So REDcode's TweakDB view opens such a record in EDGEhack with a click, and its **Open In...** and EDGEdb list EDGEhack for them (EDGEhack #8).

## 0.1.7 (2026-12-31)

<!-- nexus
New: Visuals: an effect made in EDGEfx plays on the enemy when your quickhack lands, with a Stop beside Play
New: Search the game's quickhacks by what they do ("fire", "blind"), and Filter every view by name
New: Connect an Assistant has a row for each assistant app it finds on your PC
Changed: One clear button for a search and a filter; the funnel and magnifier fill while one is on
Changed: Folded rows stay folded through a filter; the Desk's + is Clone Quickhack
Changed: Buttons answer as in every EDGE tool; wiki books open in the editor's own browser
Fixed: The project's game-format texts file opens in REDcode's editor, not as a binary file
Fixed: The vehicle hacks' row has an icon, and the page's dropdowns use the page's font
Needs: REDnode 0.105.1 or later in the player's game for a mod with a visual
-->

**New**

- **Search...** in the Quickhacks view: loose words, parts of names or what a quickhack does ("fire", "blind", "shock" find the hacks that burn, blind or shock), in its texts and effects as well as its names. Its hits stay in the view until **Clear the Search**.
- **Filter...** on the Desk, the Project and the Library, as the Quickhacks view had: it keeps the rows with every word as typed in their name or path, adds none, and stays until **Clear the Filter**.
- **Visuals** on the quickhack's page: pick an effect made in EDGEfx in the same project to play when the quickhack lands, on the target or at the spot, for its own length or as long as the hack's effect, and whether it ends at the target's death. The Project view shows the effect under its quickhack, and EDGEfx's Project view gets **Play When a Quickhack Lands...**. After Pack and Play the effect plays in the game when the quickhack lands, through the mod's REDnode package, after the quickhack's own On land script if it has one: players need REDnode 0.105.1 or later, as for a script.
- In EDGEkit, a book at the top of EDGEhack's side bar opens EDGEhack's wiki front page. It is only in the copy on Open VSX, where EDGEkit gets EDGEhack: VS Code does not offer buttons there, so the Marketplace's copy leaves it out, and VS Code shows no error for it.

**Changed**

- Buttons answer as in EDGEfx: yellow when pointed at, a short flash on each click, flat (the EDGE tools' shared `media/buttons.css`). The keyboard's place on a button is a thin cyan outline, not the yellow that means switched on.
- Search and Filter work the same in every EDGE tool's side bar: a line above the rows says what each one keeps and how many, and a list either one empties says which. One clear button, with the icon the EDGE tools use: with both on, it clears the filter first, then the search.
- The Quickhacks view's Filter narrows a quickhack to the tiers it keeps ("lvl4" shows only the Lvl4 tiers), and its funnel stays on the title bar so a filter can be changed without clearing it.
- Folders and quickhacks you opened in a view are open again after a filter or a search is cleared. One you fold while filtering stays folded, even when you change the filter's words or clear it, until a new filter finds something inside it.
- The funnel is filled while a filter is on, as in every EDGE tool.
- **Add Effect...**'s box for the status effects says Filter, as every box that narrows a list does in the EDGE tools.
- The Desk's **+** is called **Clone Quickhack**, where it said Clone and Modify on the Desk, and so is the box that asks the new quickhack's name.
- The command palette lists **Clear the Filter** while a view's filter is on, and no longer lists three Refresh commands it could not tell apart (each view's own Refresh button stays).
- After **Play When a Quickhack Lands...**, the message starts with the save it needs, so it shows whole when folded.
- The Quickhacks view's magnifier is filled while a search is on, as the funnel is while a filter is on.
- **Visuals**' **Play** is followed by a **Stop** beside it, which ends what EDGEfx plays in the game: a looping effect went on burning.
- **Connect an Assistant**'s Claude Code row says "connected twice (EDGE plugin and own entry)", short enough to show whole.
- The wiki's books open the page in a tab of the editor's integrated browser, which has its own Open in External Browser. An editor without one uses its Simple Browser as before.
- **Connect an Assistant (MCP)...** has a **Connect** row for each assistant on your PC: Claude Code and Codex through their own commands, and Claude Desktop, Gemini CLI, Cursor, Windsurf and OpenCode by EDGEhack's entry in their own settings file, after keeping a copy of the file beside it. Each row says whether it is connected already. When the EDGE plugin already brings EDGEhack to Claude Code, nothing is added beside it, and an entry of your own as well is shown as connected twice, with the line that removes it to copy.

**Fixed**

- **Add a line** shows its click like every other button, though the page draws its lines anew at once.
- **Add to Project**, **Pack and Play** and **Try Live** keep their fill when pointed at.
- The tiers' names in the Numbers table light up when pointed at and pressed, as the other buttons do.
- The Project view's texts file opens in REDcode's editor, where VS Code showed it as a binary file.
- The tier names in the Numbers table say what a click does: it shows that tier in the sections below, and Try Live gives V that tier.
- The Quickhacks view's Vehicles row and vehicle hacks have an icon (a speedometer): the car they asked for is in no editor's icon set, so EDGEkit showed none.
- The page's dropdowns use the page's font, not a smaller Arial.
- The status effects list's last line says to filter, as its box does.

## 0.1.5 (2026-12-17)

<!-- nexus
New: A Project view lists the open project's quickhacks, each with the files EDGEhack wrote for it
New: A book button on every EDGEhack view and editor tab opens that page of the wiki
New: Show a quickhack's files in File Explorer, or copy their paths, from the Project view
Changed: The Desk lists only the Desk's quickhacks, and the Quickhacks view only the game's
Changed: Remove offers Delete Permanently when the Recycle Bin refuses the files
Changed: EDGEhack's texts stay out of EDGEquest's files when both work in one project
Changed: More assistants ask before each change to your quickhacks
-->

**New**

- **The wiki from each view:** a book button on the title bar of every EDGEhack view (Desk, Project, Library, Quickhacks) opens that view's page of the EDGE wiki in an editor tab, through VS Code's Simple Browser (or the browser when that cannot be done). The same button on EDGEhack's editor tabs opens the page on what the tab shows: the editor, or a game quickhack's read-only page. **EDGEhack: Open the Wiki** opens EDGEhack's front page. A view's buttons show when the pointer is over the view, as VS Code shows every view's buttons (EDGEhack #6).
- A **Project** view in EDGEhack's side bar, between the Desk and the Library: the open REDcode project's quickhacks, read from the project's own folder (`source/raw/edgehack/*.quickhack.json`), so a quickhack put there by hand or by another tool shows too. Each opens out to the files EDGEhack wrote for it (its TweakXL file, its own icons, their texture and atlas), and **Shared files** lists the project's texts, the script new quickhacks need and the mod's REDnode package. A click opens a quickhack in the editor, or a file in VS Code; Remove from Project, Add to Library and Refresh from Library are where they were, with **Reveal in File Explorer** and **Copy Path** on every row. It says when no project is open, or when the project has no quickhack, and follows REDcode's open project.

**Changed**

- The open project's quickhacks moved from the Desk's and the Quickhacks view's **Project** groups to the Project view. The Desk lists only the Desk's quickhacks, and the Quickhacks view only the game's.
- Remove from Project and the Desk's Remove offer **Delete Permanently** when the Recycle Bin refuses the files, as on a network share or a subst drive. Before, nothing was removed. The Remove question says a copy on the Desk stays only when there is one.
- In a project another tool made files in (EDGEquest's `.edgequest/*.made.json` lists them), EDGEhack keeps its texts in an onscreens file of its own, `source/archive/<mod>/edgehack/onscreens.en-us.json`, loaded by its own `<mod>.edgehack.archive.xl`, and never writes EDGEquest's files. Before, it added its texts to the quest's onscreens file, so EDGEquest's make kept that file as changed by hand. Texts it wrote there before are taken out at the next save (EDGEhack #4).
- The MCP server's `hack_new`, `hack_edit` and `hack_script` are marked as tools that change files (`destructiveHint: true`), so assistants that ask from annotations, such as Codex, ask before each call as Claude Code already did (EDGEhack #5).

## 0.1.3 (2026-11-22)

<!-- nexus
Changed: Generate's OpenAI key lives in REDcode's Keys, the key store every EDGE tool shares
Changed: A key kept in VS Code's secret storage moves to REDcode's Keys by itself, once
Changed: After Don't Allow, Generate says how to undo it instead of asking for the key again
Changed: Generate's errors show in the Generate box, just above Generate
Needs: REDcode 0.10.16 or later and REDbridge 0.18.0 or later for the shared key store
-->

**Changed**

- Generate's OpenAI key is in REDcode's **Keys**, the key store every EDGE tool shares ([#3](https://github.com/Edgemodders/EDGEhack/issues/3)). REDcode asks once whether EDGEhack may read it, and with no key set asks for it in its own password box, saved for every tool. A key EDGEhack kept in VS Code's secret storage moves there by itself, once. **Set the OpenAI Key** opens REDcode's box; **Clear the OpenAI Key** points to REDcode's Keys, where Remove Key is. With a REDcode older than the store, the key stays in VS Code's secret storage as before. `OPENAI_API_KEY` in the environment still wins. After **Don't Allow**, Generate says how to undo it (Forget Tool Permissions for Keys in REDcode's Keys) instead of opening the password box again, with a REDcode that has `keys.status`. Needs REDcode 0.10.16 and REDbridge 0.18.0.
- Generate's errors, such as OpenAI refusing the key, show in the Generate box under what the icon shows, just above Generate, instead of at the top of the page.

## 0.1.2 (2026-11-11)

<!-- nexus
Changed: New name, EDGEhack: Cyberpunk 2077 Game Mod Editor, and a description saying it edits the game's quickhacks
-->

**Changed**

- EDGEhack's name in the extension lists is now "EDGEhack: Cyberpunk 2077 Game Mod Editor", and its description and Marketplace page say plainly that it is a mod editor for the video game Cyberpunk 2077, where quickhacks are in-game abilities, and not a security or hacking tool. Nothing else changed.

## 0.1.1 (2026-11-11)

**Changed**

- Generate's OpenAI key is kept in VS Code's own encrypted secret storage, for EDGEhack only, and asked for once the first time you Generate; `OPENAI_API_KEY` in the environment still wins. EDGEhack no longer reads or writes the EDGE tools' shared key store, so a key saved there by another EDGE tool is asked for again. **EDGEhack: Set the OpenAI Key...** and **Clear the OpenAI Key...** work on EDGEhack's own copy.

**Other**

- The VS Code Marketplace refused 0.1.0 and 0.1.1 ("suspicious content", with no reason given); both are on GitHub and Open VSX, and 0.1.1 on Nexus Mods. The Marketplace listing is being sorted out.

## 0.1.0 (2026-11-11)

The first release, for game 2.5. A preview: every part below passed its tests, in the game where it changes the game. Guide: https://edgemodders.ai/wiki/edgehack/

**New**

- **The Quickhacks view:** the game's quickhacks by category, family and tier, with their icons, then device and vehicle hacks, with a filter. **Open in EDGEhack** on any record in REDcode's TweakDB view, and **EDGEhack: Open a Quickhack...**, open any record of a quickhack.
- **A quickhack in plain words:** every tier's texts, icons, RAM, upload time, cooldown, duration and damage, its effects, and what scales each number in the game.
- **Edit** a game quickhack: its name, description, wheel text, icons, RAM, upload, duration, damage and cooldown, for one tier or every tier at once (**All tiers**). Your numbers are kept as numbers, so they survive game patches.
- **Clone and Modify:** a new quickhack beside the game's, with its own records, cooldown and action name, which enemies take. Its **Get it** sells and crafts each tier the way the game's tier it started from is.
- **Add Effect:** another quickhack's effect, which follows that quickhack's tiers (**Copy Existing**); any status effect, on the target or on V (**Status Effects**); or one EDGEhack builds (**Make New**): a damage over time, a stat change while hacked, or a chance to apply. Poison and bleed are kept off machines.
- **Icons of your own:** **Upload** a picture for the Item, Wheel and Status icons, fitted to the game's size, or **Generate** one with OpenAI's GPT Image from your words, with your own OpenAI key. **Generate All** draws all three with one glyph.
- **Scripts:** a quickhack's own logic in JavaScript, which REDnode (0.61.1 or later) runs in the game: a scan check that decides per person whether it is usable, and a function when it lands.
- **Feature lines:** bullets of your own in the item's tooltip, from a tier up.
- **Try Live:** a quickhack's changes in the running game through REDnode (0.62.0 or later), with no packing, after you allow EDGEhack in the game; a new quickhack's tier goes in V's backpack, and **Stop** puts the game back.
- **The Desk:** quickhacks you work on outside a project, with **Add to Project**, **Duplicate** and **Remove**.
- **The EDGE Library:** **Add to Library** keeps a quickhack for good, in folders of your own, in the Library every EDGE tool shares; the **Library** view opens, adds to a project, copies to the Desk and removes them, and **Refresh from Library** takes a newer version into a project.
- **Assistants:** an MCP server, `@edgemodders/edgehack-mcp` on npm, lets Claude Code make and change quickhacks with you (**EDGEhack: Connect an Assistant (MCP)...**); REDagent gets the same tools in the game through REDnode. Every change asks you first.
- **Remove from Project** takes a quickhack's document and mod files out of a project (to the Recycle Bin), and its texts out of the onscreens file.
