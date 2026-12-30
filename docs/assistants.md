---
title: Assistants (MCP)
---

# <span class="y">Assistants</span> (MCP)

EDGEhack has an MCP server, so an AI assistant such as Claude Code can make and change quickhacks with you. It can find and read the game's quickhacks, make new ones, change their costs, texts and effects, write their scripts, pack the mod, and try it live in the running game. The server runs without VS Code, and reads the game from your own install through REDbridge.

## Connect an assistant

1. In VS Code, open EDGEhack's Desk view, then its **...** menu, and pick **Connect an Assistant (MCP)...**. The command palette has it too.
2. The list has a **Connect ...** row for each assistant EDGEhack finds on your PC: Claude Code, Codex, Claude Desktop, Gemini CLI, Cursor, Windsurf and OpenCode. Pick yours. EDGEhack registers itself for every session of it, in place of an older registration: through Claude Code's and Codex's own commands, and for the others by writing its entry into their own settings file. It says "EDGEhack is connected to ...".
3. Start a new session of it in the folder of your WolvenKit project. In Claude Code, `/mcp` lists `edgehack` with its eight tools.

| Row | Shows when | What it does |
|---|---|---|
| **Connect Claude Code** | Claude Code is on the PC: its `claude` command, or its settings in your user folder | Runs `claude mcp add --scope user edgehack ...`, after removing EDGEhack's earlier registration, also one made for the open folder only |
| **Connect Codex** | Codex is on the PC: its `codex` command, or its `.codex` folder | Runs `codex mcp add edgehack ...`, after removing EDGEhack's earlier one |
| **Connect Claude Desktop** | `%APPDATA%\Claude` is there | Writes EDGEhack's entry into `claude_desktop_config.json`. Quit Claude Desktop from its icon by the clock and start it again |
| **Connect Gemini CLI** | `.gemini` in your user folder | Writes it into `.gemini\settings.json`. Start a new session |
| **Connect Cursor** | `.cursor` in your user folder | Writes it into `.cursor\mcp.json`. Cursor takes it at its next start, or in its settings' MCP list |
| **Connect Windsurf** | `.codeium\windsurf` in your user folder | Writes it into `mcp_config.json` there. Refresh Windsurf's MCP list, or start it again |
| **Connect OpenCode** | `.config\opencode` in your user folder | Writes it into `opencode.json` there, in OpenCode's own shape. Start a new session |
| **Copy the ... command**, **Copy the ... entry** | With each assistant found | Copies the same registration: a line to paste in a terminal, or the entry to paste into the app's settings file yourself |
| **Copy a JSON entry** | Always | Copies the server's entry for another MCP client's settings file |
| **Reveal the server file** | Always | Shows `edgehack-mcp.cjs` in Explorer |

Each **Connect ...** row says how EDGEhack reaches that assistant now: **connected**, **connected in this folder only**, or **connected by the EDGE plugin**. In the last case the plugin already brings EDGEhack's tools to Claude Code, and EDGEhack adds nothing: a second registration beside it would run every tool twice. The row then has no copy row either. When the plugin carries EDGEhack and Claude Code has an entry of EDGEhack's own too, the row says **connected twice (EDGE plugin and own entry)**: every tool runs twice. Picking it changes nothing and offers **Copy the Remove Command**, the line that takes away the entry of its own and leaves the plugin's. EDGEhack never removes it itself, since some keep their own on purpose, such as a newer server than the plugin's.

Before EDGEhack writes into an app's settings file, it keeps the file as it was beside it (`<file>.<date and time>.edgehack-backup`), and every other entry in it stays. A file that is not plain JSON, such as one with comments, or one that cannot be written, is left as it is: EDGEhack says so and offers **Copy the Entry**, to add it yourself. EDGEhack finds these apps by their settings folder alone, without starting them, so an app removed with its folder left behind still has a row.

When an assistant's command is not on the PATH, EDGEhack also looks where its installers put it. If it is not there either (Claude Code's VS Code extension keeps its own), EDGEhack says so and offers **Copy the Command**, to run it where the assistant works. When Node 20 or later is not on the PATH, the server runs with VS Code's own Node, and EDGEhack says so: connect again if VS Code moves. If an assistant refuses the new registration after the old one was removed, EDGEhack says that it has none now.

VS Code's own chat (VS Code 1.101 and later, with its AI features on) is given the server by EDGEhack with no step of yours, and then the list's grey line says so. Claude Code does not read what EDGEhack gives the editor, in any editor, so it needs its **Connect** row. EDGEkit turns the editor's own chat off.

An installed EDGEhack refreshes the server file at each start. A development window (F5) leaves it alone, and puts it in place only when you pick a row in the list.

The server works in the project of the folder it starts in. A call can name another project. With no project, new quickhacks go on EDGEhack's Desk, as they do in the editor.

## What it can do

| Tool | What it does | Asks first |
|---|---|---|
| `hack_find` | Searches the game's quickhacks, and the quickhack documents in the project, on the Desk and in the EDGE Library | No |
| `hack_describe` | A game quickhack's tiers in plain words (RAM, upload, damage, duration, effects), or a document with what it changes, its warnings and its script | No |
| `hack_effects` | The status effects it can add, another quickhack's own effects, and what EDGEhack builds: damage over time, a stat change, a chance to apply | No |
| `hack_new` | A new quickhack from a game family (Clone and Modify), a document for changes to a family, or a Desk or Library quickhack added to the project | Yes |
| `hack_edit` | Changes a document, as the editor's page does: costs per tier or on every tier, texts, icons, cooldown, added effects, Get it, feature lines. Writes the mod files | Yes |
| `hack_script` | Writes a quickhack's scan check (`canUse`) or on-land function (`onLand`), which REDnode runs in the game | Yes |
| `hack_pack` | Packs the project into its packed folder, as REDcode's Pack does. It does not install the mod | Yes |
| `hack_try` | Try Live: the quickhack's records in the running game through REDnode, with no packing. `stop` puts the game back | Yes |

Claude Code asks you before every call of a tool marked **Asks first**, in every permission mode. Every answer names the document's file: open it in VS Code to see the change in EDGEhack's editor.

## What it needs

| Part | Why |
|---|---|
| REDbridge and .NET 10 | They read the game's files. REDcode or REDnode's Mod Manager fetch both. The server finds the newest copy |
| Cyberpunk 2077, game 2.5 | The server reads the game's quickhacks from your install. It finds Steam's, or the one REDcode or EDGEdeck is set to |
| REDnode 0.62.0 or later | Only for `hack_try`. Scripts run with REDnode 0.61.1 or later |

## Without VS Code

The same server is the npm package `@edgemodders/edgehack-mcp`, from EDGEhack's first release. Any MCP client runs it over stdio:

```
claude mcp add --scope user edgehack -- npx -y @edgemodders/edgehack-mcp
```

| Option | Variable | What it sets |
|---|---|---|
| `--project <folder or .cpmodproj>` | `EDGEHACK_PROJECT` | The WolvenKit project |
| `--bridge <REDbridge.exe or its folder>` | `REDBRIDGE_EXE` | REDbridge |
| `--game <folder>` | `EDGEHACK_GAME_PATH` | The game |

In the game, REDnode will start the server for its own assistant, REDagent, and share the game's REDbridge with it (H4.6). REDnode gives it a token for that start only, on 127.0.0.1.
