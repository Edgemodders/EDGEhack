---
title: Tests
---

# <span class="y">Tests</span>

Every test run on EDGEhack: how to run it again, what to expect, and what it showed. Each phase ends with a hand test by the owner ([design, "Phases"](design.html#phases)); new tests are added here when they are first run, and their later runs' results too.

Last updated 2026-12-21.

A step whose result is something to look at (the owner's rule, 2026-12-07) says **Look:** with one yes or no question. When EDGEweb's session runs a test by script, it takes a picture at that step and the owner answers the question on the night's results page; the answer is recorded here in the owner's words.

## At a glance

| Test | Kind | Phase | Last run | Result |
|---|---|---|---|---|
| [Type check, build and unit tests](#type-check-build-and-unit-tests) | Automated, also on GitHub (Check) | H0 to H5, K4d | 2026-11-22 | Pass, 188 tests |
| Quickhack names against game 2.5 | By script, read only | H0 | 2026-11-04 | All 92 quickhack items read: 18 families a player sees and the Cyberdeck item; 7 internal items with other names left out, as they should be |
| [H1 outside VS Code](#h1-outside-vs-code) | By script, read only, the real REDbridge on game 2.5 | H1 | 2026-11-04 | Pass: 18 families with every tier, 63 device and 4 vehicle hacks, 36 icons, no problems |
| [H1 Read](#h1-read) | By hand, installed .vsix | H1 | 2026-11-04 | Pass, all 18 steps (EDGEhack 0.0.3) |
| [H2c Edit](#h2c-edit) | By hand, then in the game | H2 | 2026-11-05 | Pass, Parts A and B (EDGEhack 0.0.4). The Hacking tab's upload and duration differ from the inventory's: the game's own doing |
| [H3.1 and H3c.1 Spikes](#h31-and-h3c1-spikes) | By hand, in the game | H3, H3c | 2026-12-04 | Pass, all steps, on game 2.5: a new quickhack beside Overheat, both functions, a status effect from a function, and On land for an enemy the hack spread to |
| [H3.3 New](#h33-new) | By hand, then in the game | H3 | 2026-11-06 | Pass |
| [H8.1 Netrunner bench spike](#h81-netrunner-bench-spike) | In the game, with a REDnode app and EDGEhack's redscript | H8 | 2027-01-02 | Written (app 0.1.0); the stand-in check passes; not run in the game |
| [#7 and #8: REDbridge freed, and the records EDGEhack opens](#7-and-8-redbridge-freed-and-the-records-edgehack-opens) | Unit tests, an end-to-end script; then by script in an editor (EDGEweb's) | EDGEhack #7, #8 | 2027-01-01 | **Passed by EDGEweb's run** (EDGEhack 0.1.8, 6000afd, REDcode 0.10.20), all 4 steps |
| [H7.3 Visuals, the playing](#h73-visuals-the-playing) | Step 1 in the editor; the rest in the game after Pack and Play | H7 | 2026-12-30 | **Passed by EDGEweb's run** (EDGEhack 0.1.7, 81160de, REDnode 0.107.0), all 6 steps, steps 2 to 6 in the game |
| [Stop, the filled magnifier and the short twice](#stop-the-filled-magnifier-and-the-short-twice) | By script (EDGEweb's), step 3 with the game | The owner's yes, 2026-12-29 | 2026-12-30 | **Passed by EDGEweb's run** (EDGEhack 0.1.7, ab29495), all 3 steps, step 3 in the game |
| [Six fixes from EDGEweb's run of 2026-12-28](#six-fixes-from-edgewebs-run-of-2026-12-28) | By script in an editor (EDGEweb's); one look | EDGEweb's findings | 2026-12-28 | **Passed by EDGEweb's run** (EDGEhack 0.1.7, d1e33ab), all 6 steps; step 3's words corrected |
| [Connect an Assistant, a row for each assistant found](#connect-an-assistant-a-row-for-each-assistant-found) | Unit tests with a scratch home; by hand, writing the owner's real settings | The EDGE tools' pattern, 2026-12-26 and 27 | 2026-12-30 | **Passed** (EDGEhack 0.1.7): steps 1 and 2 by EDGEweb's run, step 6 (Claude Desktop) by the owner; steps 3, 4, 5, 7 and 8 skipped, not tried (the owner has none of those apps) |
| [The filled funnel and folded rows](#the-filled-funnel-and-folded-rows) | By hand in the F5 window, or by script | The EDGE views' rules, 2026-12-25 | 2026-12-28 | **Passed** (EDGEhack 0.1.7, 35c211e): all 8 steps by EDGEweb's script, which the owner accepted as the pass on 2026-12-28 |
| [H7.3 Visuals, the editor's part](#h73-visuals-the-editors-part) | By hand in the F5 window; step 4 with the game | H7 | 2026-12-29 | **Passed** (EDGEhack 0.1.7, 35c211e): steps 1 to 8 by EDGEweb's runs (step 4 in the game on 2026-12-29), step 9's Look by the owner ("Yes") |
| [The book in the side bar's header](#the-book-in-the-side-bars-header) | By hand in VS Code, then by script in EDGEkit and VS Code (EDGEweb's) | The EDGE tools' header book, 2026-12-22 | 2026-12-28 | **Passed by EDGEweb's run** (EDGEhack 0.1.7: steps 1, 2 and 4 in EDGEkit on 35c211e, step 3 in VS Code on d1e33ab), after the owner's steps 3 and 4 on 2026-12-22 |
| [H7.1 Visuals spike](#h71-visuals-spike) | By hand, in the game, with a REDnode app | H7 | 2026-12-23 | **Pass, all 12 steps** (app 0.1.1, REDnode 0.102.2): at the spot, attached to Chest (follows), moved by the app, ends with the burn or a set time, a death seen, a drone, a spread, a save load |
| [Button states](#button-states) | By script (EDGEweb's), then by hand in the F5 window | The EDGE buttons, 2026-12-19 | 2026-12-23 | **Passed** (EDGEhack 0.1.6, 9bab916): all 5 steps by the owner, after EDGEweb's script run found three faults, fixed in 71e2ca1 |
| [Search and Filter](#search-and-filter) | By script in an editor (EDGEweb's), the Quickhacks view with the game's TweakDB | The EDGE views' rule | 2026-12-23 | **Passed** (EDGEhack 0.1.6): all 14 steps by the owner on 3b63ee6, then the recheck of the one clear button and the texts file on 9bab916 |
| [The wiki from each view (#6)](#the-wiki-from-each-view-6) | By hand in VS Code, no game; its pages checked by script | EDGEhack #6 | 2026-12-14 | **Passed** 2026-12-14 by EDGEweb's script (EDGEhack 0.1.5 in a scratch EDGEkit profile), all 8 steps. `npm run check:wiki` passed, 17 of 17 |
| [Project view](#project-view) | By script in an editor, no game | EDGE Project views | 2026-12-12 | **Passed** (EDGEhack 0.1.4, f9f7c42 and b0868a4): every step as expected by script on the fixed build; the owner answered step 6's Look "Yes" on 2026-12-12 |
| [Shared keys (#3)](#shared-keys-3) | By hand, F5 with REDcode main and REDbridge 0.18.0, an OpenAI key | K4d | 2026-11-22 | **Pass**, all 5 steps and 2b (owner) |
| [0.1.1 The key in VS Code's secret storage](#011-the-key-in-vs-codes-secret-storage) | By hand, in VS Code | H6 | 2026-11-11 | Pass, all 4 steps (EDGEhack 0.1.1) |
| [H6.1 The last game check](#h61-the-last-game-check) | In the game, with REDagent | H6 | 2026-11-11 | Pass, all 5 steps (EDGEhack 0.0.31, REDnode 0.63.0, REDagent 0.4.3): one ask for one request's changes, and Try Live's note on a new quickhack |
| [H5 Library](#h5-library) | By hand in VS Code, then in the game | H5 | 2026-11-11 | Pass, all 10 steps (EDGEhack 0.0.31, dev PC). The first try at step 2 put the quickhack in the Library's top folder: the folder picker took the click that answered the Library's place question (fixed the same day) |
| [H4.5 The MCP server](#h45-the-mcp-server) | An MCP client script on the real REDbridge and game, then by hand with Claude Code | H4 | 2026-12-04 | Pass: the script's 33 checks, the hand test's steps 1 to 7 with Claude Code (EDGEhack 0.0.30, 2026-11-11), and step 8, Try Live (EDGEhack 0.1.3, REDnode 0.86.0, 2026-12-04) |
| [H4.4 The core outside VS Code](#h44-the-core-outside-vs-code) | Automated: unit tests, the smoke test, and a script on the real REDbridge and game with no VS Code | H4 | 2026-11-11 | Pass: 162 unit tests, 135 smoke checks, all 11 checks of the script |
| [H4.3 Try Live](#h43-try-live) | By hand, then in the game | H4 | 2026-11-11 | Pass, steps 1 to 6 and 8 (EDGEhack 0.0.29, REDnode 0.62.1, dev PC); step 7, a name written in EDGEhack, shows only after Pack and Play, as the page says |
| [H3d Feature lines](#h3d-feature-lines) | By hand, then in the game | H3d | 2026-11-11 | Pass, all 8 steps (EDGEhack 0.0.28, on the dev PC) |
| [H4.1 Try Live spike](#h41-try-live-spike) | In the game | H4 | 2026-11-11 | Pass, in two runs (REDnode 0.61.1, then 0.61.2 for names): every change shows live, a quickhack made live works, all of it undone when the spike stops |
| [H3c.4 Together](#h3c4-together) | By hand, then in the game | H3c | 2026-11-11 | Pass, all 9 steps (EDGEhack 0.0.27, REDnode 0.61.1, on the laptop): Pack and Play installs the mod's REDnode package, and REDnode runs its script |
| [H3c.3 Scripts](#h3c3-scripts) | By hand, in VS Code | H3c | 2026-11-11 | Pass, all 9 steps (EDGEhack 0.0.26, on the laptop), with two fixes in 0.0.27 |
| [H3b.3 Generate: progress notification](#h3b3-generate-progress-notification) | By hand, in VS Code | H3b | 2026-11-11 | Pass, all 4 steps (EDGEhack 0.0.25, on the laptop) |
| [H3b.3 Generate](#h3b3-generate) | By hand, then in the game | H3b | 2026-11-11 | Pass, all 10 steps (EDGEhack 0.0.24, on the laptop) |
| [H3.7c Remove from Project](#h37c-remove-from-project) | By hand, in VS Code | H3 | 2026-11-10 | Pass, all 6 steps (EDGEhack 0.0.20) |
| [H3b.2 Upload](#h3b2-upload) | By hand, then in the game | H3b | 2026-11-10 | Pass, all 10 steps (EDGEhack 0.0.19, with REDcode's test build from main e9b5e7b) |
| [H3b.1 Own icons spike](#h3b1-own-icons-spike) | By hand, in the game | H3b | 2026-11-10 | Pass, steps 1 to 6: our item card, wheel glyph and status symbol all showed |
| [H3.7b Desk icons](#h37b-desk-icons) | By hand, in VS Code | H3 | 2026-11-10 | Pass, all 5 steps (EDGEhack 0.0.18) |
| [H3.7 Desk](#h37-desk) | By hand, in VS Code | H3 | 2026-11-10 | Pass, all 10 steps (EDGEhack 0.0.16). The owner asked for a trash can on each entry and a plus on Add to Project's icon: H3.7b |
| [H3.6b Get it](#h36b-get-it) | By hand in VS Code, then in the game | H3 | 2026-11-10 | Pass, Parts A and B (EDGEhack 0.0.15) |
| [H3.6a Get it spike](#h36a-get-it-spike) | By hand, in the game, with a hand-written file and REDnode's Console | H3 | 2026-11-09 | Pass: a vendor shows a new schematic on an existing save at once, buying teaches it, crafting makes the new hack; a crafting cost set from another file does not take |
| [H3.5 Build one](#h35-build-one) | By hand in VS Code, then in the game | H3 | 2026-11-09 | Pass, the drone check too |
| [H3.5 Attack features spike](#h35-attack-features-spike) | By hand, in the game, with a hand-written file and REDnode's Console | H3 | 2026-11-07 | Done: findings for the build |
| [H3.4b Machines](#h34b-machines) | By hand, then in the game | H3 | 2026-11-07 | Pass (EDGEhack 0.0.9): a drone and an android took only the burn, with no poison or bleed icon; humans the burn, poison and bleed |
| [H3.4b Machines spike](#h34b-machines-spike) | By hand, in the game, with REDnode's Console | H3 | 2026-11-07 | An immunity did nothing; a check on the damage effector stopped the damage on a drone, not on a human |
| [H3.4 Add Effect](#h34-add-effect) | By hand, then in the game | H3 | 2026-11-07 | Pass, Parts A and B (EDGEhack 0.0.6). The poison beside a burn is ended by Contagion Epic's passive, a game rule, now a note; a drone took the poison and the bleed |
| [Smoke test](#smoke-test) | Automated: real VS Code, REDbridge and game; a stand-in REDcode | H2, H3 | 2026-11-07 | Pass, every check (EDGEhack 0.0.9) |
| [H2a Spike](#h2a-spike) | By hand, in the game | H2 | 2026-11-04 | Pass: name, icons, RAM up and down, upload, damage and duration all worked |
| [H2d Spike](#h2d-spike) | By hand, in the game | H2 | 2026-11-04 | The line works and fits, but the game's own lines show `{float_0}` and repeat the bullets: on hacks marked by EDGEhack only |
| [H2d Spike, second version](#h2d-spike-second-version) | By hand, in the game | H2 | 2026-11-04 | No line on any hack. The owner dropped the player's line; not looked into |

## Waiting for a hand test

- [H8.1 Netrunner bench spike](#h81-netrunner-bench-spike) (Current Tests EH16): written 2027-01-02, in the game; it needs its zip installed through EDGEdeck first (the owner's word).

## H8.1 Netrunner bench spike

In the game, no EDGEhack needed. The app **EDGEhack bench spike** 0.1.0 (`E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H8_spike`, zip `EDGEhack_H8_spike-0.1.0.zip`: the app under `red4ext\plugins\REDnode\apps\edgehack-bench-spike`, and EDGEhack's shared `r6\scripts\EDGEhack\NewQuickhacks.reds`) answers what decides whether the bench can work ([design, "H8 The Netrunner bench: plan"](design.html#h8-the-netrunner-bench-plan)), on the game's Overheat (Rare). Each crafted copy is a record of its own, cloned live from `Items.OverheatLvl2Program` with an action of its own (`Items.EHBenchSpikeCopy<n>`, `QuickHack.EHBenchSpikeCopy<n>Hack`), made again at every start of the app from `copies.json` in its data folder, before a save loads. It changes V's inventory and the fact `edgehack_bench_spike_copies` only when its buttons say so.

**Checked outside the game (2027-01-02):** against a stand-in REDnode (scratchpad `h8/run.mjs`): the app loads, makes and keeps a copy, clones and sets its records, defines its landing, and every button runs, the immersive bench crafting one; 14 checks pass. What the game does with each is what the steps find.

**Before:** REDnode 0.107.4 or later in the game (immersive mode), with Codeware. EDGEdeck installs the zip (a write into the game folder: the owner's word). A save with V able to use quickhacks, a cyberdeck with a free slot, a crafting bench nearby, and enemies to scan. F10, switch on **EDGEhack bench spike**.

| # | Do | Should see |
|---|---|---|
| 1 | Press **Netrunner level** | The log gives a level. **Look:** does it match the Netrunner skill on V's Character screen? |
| 2 | **Give 60 components**, then **Take 30 components** | V has 60 more Rare quickhack components, then 30 fewer, said in the log |
| 3 | Name **Blue Spark**, kind **Own action name**, no effect; **Make and give** | Every step of the copy says ok. **Look:** in the inventory's quickhacks, is there a copy named **Blue Spark**, or does it say Overheat? |
| 4 | Put Blue Spark in the cyberdeck; scan an enemy and upload it | It is in the quickhack wheel, and the log says `LANDED copy #1 "Blue Spark"` with its own item and action. **Look:** what name does the wheel show? |
| 5 | Name **Poison Spark**, kind **Overheat's action name**, effect `BaseStatusEffect.ContagionPoisonLvl2`; **Make and give**; slot it and upload it | Whether it shows in the wheel at all, and whether the log says copy #2 landed and the poison was added (it keeps Overheat's action name, so the game may treat it as Overheat) |
| 6 | **Teach its schematic** (for the last copy); open a crafting bench's quickhack tab | **Look:** is the copy listed, and can it be crafted? |
| 7 | With the crafting bench's quickhack tab open, press **Read the crafting menu** (F10 over the menu) | The log lists widget paths that look like the middle panel, for a later native panel |
| 8 | Close the crafting menu. **Open the bench (immersive)**; name it, pick an effect, **Craft here** | Only the bench window shows, REDnode's launcher hidden. It takes the extra components and gives V the copy |
| 9 | Open the crafting bench's menu, then **Open the bench (immersive)** again | Whether the bench shows over the crafting menu. REDnode's docs say a game menu ends immersive mode |
| 10 | **Write the fact**; save; quit to the main menu; load that save | The log says `LOADED`, the fact matches the copies, and V still has each copy. **Look:** do the copies keep their names in the inventory? |
| 11 | Quit the game, start it again, load the save | The same as step 10: the app made the copies' records again before the load |
| 12 | **Forget all copies**; quit, start again and load | The case of the bench removed: what becomes of the copies in V's inventory (gone, the game's plain Overheat, or something broken). Say what you see |

After: REDcode's or EDGEdeck's uninstall of the spike's mod takes the app and the script out; step 12 leaves no copies kept.

### Results

| Run | Result |
|---|---|
| 2027-01-02, by Claude: written | The stand-in check passes (14). Not run in the game |

## #7 and #8: REDbridge freed, and the records EDGEhack opens

EDGEhack 0.1.8, no game (REDbridge reads the game's files). At the owner's yes of 2027-01-01 to both requests.

- **#7 (from REDcode, asked for by the owner on 2026-12-31):** each REDbridge holds about 1 GB. Inside VS Code EDGEhack uses REDcode's, which REDcode already stops. The assistant server, run outside VS Code, starts its own: `RedBridge` (`src/redbridge.ts`) now ends it after `idleMs` without a call (15 minutes in the server) and on `free()`, and starts it again at the next call; `src/bridgeFree.ts` answers REDcode's **Stop REDbridge** (`free-request.json` and `free\<id>\<pid>.json` in `%LOCALAPPDATA%\REDcode`, REDcode's docs/api.md), taken from REDcode's `answerFree`.
- **#8 (from the EDGEmods session, with the owner's yes):** `edgemodders.opens` in package.json claims items of type `ItemType.Prt_Program` and object actions with `isQuickHack` (people's, devices' and vehicles') for `edgehack.openQuickhack`, as REDcode's API page shows. The menu entry on REDcode's TweakDB records stays, for records not claimed.

**By script, 2027-01-01:** 236 unit tests pass, 6 new: the idle end and the restart, `free()` (off, busy during a call and within the quiet time, freed), the Stop REDbridge answer (freed as EDGEhack's assistant, once per request, busy, none running, a stale request, a bad id, asked by the process itself, the folder gone), and the `opens` declaration against the catalog's tests. End to end (scratchpad `free-e2e.mjs`): the built server with the real REDbridge 0.23.0 and the game, `LOCALAPPDATA` pointed at a scratch folder so no other program was asked: `hack_find` started its REDbridge; a request written after 5.5 s was answered `{"tool":"EDGEhack","where":"assistant","result":"freed"}` in `free\<id>\<pid>.json`, the process had ended, and `hack_describe` started it again and answered. PASS.

**Build:** `npm run package` (0.1.8), or F5 with **Run EDGEhack**; REDcode 0.10.20 or later for **Stop REDbridge** and Open In...

| # | Do | Should see |
|---|---|---|
| 1 | In REDcode's TweakDB view, filter `Items.OverheatProgram` and click the record | It opens in EDGEhack's read-only page for Overheat (the claim's click). Its tooltip says EDGEhack opens it |
| 2 | Right-click `QuickHack.OverheatHack`, then a device hack's action (such as the camera's `DeviceAction.TakeControlCameraClassHack`; corrected 2027-01-01, the step named one that does not exist) | **Open In...** lists EDGEhack for both |
| 3 | Right-click a record EDGEhack does not claim, such as a quickhack's status effect (`BaseStatusEffect.OverheatLevel2`) | **Open in EDGEhack** is still in the menu |
| 4 | Start EDGEhack's assistant server outside VS Code (`node <server file> --project <a scratch project>` from an MCP client), make one call, wait 5 s, then run **REDcode: Stop REDbridge** | REDcode's message counts EDGEhack's assistant's REDbridge as stopped; the next call starts it again |

### Results

| Run | Result |
|---|---|
| 2027-01-01, by Claude: the build | Type check, build and unit tests pass (236, 6 new); the end-to-end check of #7 passes (above). Steps 1 to 4 not run |
| 2027-01-01, 12:10 to 12:14, EDGEweb's run on 6000afd (REDcode 0.10.20 9081db6, REDbridge 0.25.0, a VS Code test copy, a scratch LOCALAPPDATA) | **All 4 steps passed by EDGEweb's run. The test has passed.** 1: `Items.OverheatProgram`'s tooltip says "Click opens it in EDGEhack: Cyberpunk 2077 Game Mod Editor"; the click opened EDGEhack's read-only Overheat page, 6 tiers (picture looked at). 2: on `QuickHack.OverheatHack` and the camera's `DeviceAction.TakeControlCameraClassHack`, **Open In...** lists EDGEhack first and REDcode's record page second. 3: `BaseStatusEffect.OverheatLevel2` keeps **Open in EDGEhack**, with no Open In... 4: the server (node, on a copy of a project) answered `hack_find` in 16.4 s, starting its REDbridge; 6 s later **REDcode: Stop REDbridge** said "1 REDbridge stopped, 2.1 GB freed", the server's REDbridge process was gone, and `hack_describe` started a new one and answered in 16.6 s |

## H7.3 Visuals, the playing

EDGEhack 0.1.7, then the game. Built on 2026-12-30 at the owner's yes, before 0.1.7, now that REDnode's `playEffect` is out (REDnode #76, closed 2026-12-27, released in REDnode 0.105.1). The mod's REDnode package (`main.mjs`) defines every quickhack of the project with a script or a visual; On land runs the quickhack's own onLand first, if it has one, then plays the visual on the target with `target.playEffect`: where the row says, for its own length or as long as the hack's main effect lasts on that tier (the modder's duration or the game's), ending at death as the row says, and only from the tier it starts at. A failure in either is logged in the mod's log, never thrown. A package with a visual requires REDnode `>=0.105.1`. A visual whose effect the project lacks is left out, with the page's warning. `visualEntry` in `src/visuals.ts`, `mainSource` in `src/scripts.ts`, `scriptEntries` in `src/projectDocs.ts`; the page's note now says how it plays.

**By script, 2026-12-30:** 229 unit tests pass, 3 new: `visualEntry` (no visual, a missing effect, the defaults, a later first tier, the modder's and the game's durations), the package for a quickhack with only a visual (`requires` `>=0.105.1`, a missing script file keeping the visual), and `main.mjs` run against a stand-in REDnode (the modder's onLand first, the tier's length, nothing below the first tier, a failing onLand not stopping the visual, an older REDnode and a failed play said in the log). The smoke test passes. Not run in the game.

**Build:** F5 with **Run EDGEhack**, or `npm run package`. **The window needs:** REDcode with REDbridge, a REDcode project open, EDGEfx with an effect in that project (Blue Fire, **Add to Project** from its Desk), and a quickhack made by Clone and Modify from Overheat in the project, with **Visuals**' **On land** set to Blue Fire. **The game:** REDnode 0.105.1 or later, a save loaded, enemies near. Step 2's Pack and Play installs the mod into the game: a write into the game folder, so it needs the owner's word (or the owner's own hands).

| # | Do | Should see |
|---|---|---|
| 1 | Save the quickhack (Ctrl+S) | The message says the mod's REDnode package was written. In the project, `source/resources/red4ext/plugins/REDnode/apps/<mod>/main.mjs` names the quickhack with `visual: { "effect": "<mod>\\fx\\blue_fire.effect", ... }`, and `rednode-app.json` requires REDnode `>=0.105.1` |
| 2 | With the game closed, REDcode's **Pack and Install** (or **Pack and Play**, then its **Install for Next Start**); start the game and load a save | REDcode packs and installs the mod: the effect in its archive, and the mod's REDnode package. With the game running, Pack and Play swaps in only the archive (REDcode's changelog), so the package needs the install and a start. After the test, REDcode's **Uninstall** takes the mod out again; EDGEhack removes nothing itself. Whether a changed `main.mjs` takes without a restart in steps 4 to 6 is unverified: restart between them |
| 3 | In the game, upload the quickhack on an enemy | When it lands, Blue Fire plays on the enemy's chest and follows them as they move. **Look:** does the effect play on the enemy when the hack lands? |
| 4 | Back in the editor: **Where** At the spot it landed, **How long** As long as the hack's main effect lasts; save, Pack and Play; upload it again | The fire stays where the enemy stood, about 1 m up, and ends when the hack's effect would (its tier's duration) |
| 5 | **At death** Ends after, `3`; save, Pack and Play; upload it and kill the enemy while it plays | The fire goes about 3 s after the death |
| 6 | **Tiers** from Rare; save, Pack and Play; upload the Common tier, then the Rare tier | No fire for Common; the fire for Rare |

**One install for steps 3 to 6 (2026-12-30):** four quickhacks from Overheat in the same project, each with Blue Fire on land: A with the defaults, B at the spot for the hack's length, C ending 3 s after death, D from Rare. Save each, one Pack and Install with the game closed, give V all four in the game (REDnode's Console, `game.player.addItem`), then steps 3 to 6 on A, B, C and D with no restart between them. REDcode's **Uninstall** after.

### Results

| Run | Result |
|---|---|
| 2026-12-30, by Claude: the build | Type check, build and unit tests pass (229, 3 new). The smoke test passes (real VS Code, REDbridge 0.23.0, the game; a stand-in REDcode). Not run in the game |
| 2026-12-30, EDGEweb's run on 81160de (main at 4b49fc0), a scratch project | **Step 1 passed by EDGEweb's run:** a quickhack from Overheat (Blaze) with Blue Fire; the save said "EDGEhack added 3 files to the project: …/apps/hackvisuals/main.mjs, …/rednode-app.json, …/quickhacks.d.ts"; main.mjs names Blaze with `visual {"effect":"hackvisuals\\fx\\blue_fire.effect","where":"target","atDeath":1,"tiers":["own",…]}`, and rednode-app.json requires rednode `>=0.105.1`. Steps 2 to 6 wait for the owner's word on writing the test mod into the game folder |
| 2026-12-30, 19:20 to 19:45, EDGEweb's run in the game (81160de, REDnode 0.107.0, a test session on; the owner's yes to installing the test mod), one install (four quickhacks A to D) | **Steps 2 to 6 passed by EDGEweb's run. The test has passed.** 2: Pack and Install with the game closed; after the start all four quickhacks in the scanner's list. 3 (A, defaults): the fire at the enemy's chest when the hack lands, following them walking and running; the effect loops, so it ended at REDnode's 30 s limit for "its own length". 4 (B, at the spot, the hack's length): the enemy runs on, the fire stays, and ends with the burn, about 5 s. 5 (C, 3 s after death): still burning 1.0 and 2.2 s after the death, gone at 4.3 s. 6 (D, from Rare): Common gives the burn and no fire, Rare the fire. Nothing in the mod's log. (EDGEweb's Blue Fire clone was never recoloured, so it burned orange: the file, not a fault.) The test mod is still in the game; EDGEweb runs REDcode's Uninstall at the next closing. Seen beside it: "its own length" on a looping effect lasts 30 s, much longer than the hack |

## Stop, the filled magnifier and the short twice

EDGEhack 0.1.7, the game only for step 3. At the owner's yes to all four on 2026-12-29: **Stop** beside **Visuals**' **Play** once it was pressed (EDGEweb's run of EH10 step 4: a looping effect plays on, and the page had no Stop), running EDGEfx's `edgefx.stop`; the Quickhacks view's magnifier filled while a search is on (the owner's rule for every tool, 2026-12-28, with EDGEweb's shared font `media/edge-search-filled.ttf`, 23d438b6, and the twin command `edgehack.quickhacks.searchOn`, kept out of the palette); and Connect an Assistant's twice state shortened to "connected twice (EDGE plugin and own entry)", the plugin named in the row's line below. Unit tests in `test/visuals.test.ts`, `test/viewFilter.test.ts` (with the font in the repo and the VSIX carrying `media/`) and `test/connect.test.ts`; 226 pass. `npm run package` carries the font; the smoke test passes.

**Build:** F5 with **Run EDGEhack**, or `npm run package` for EDGEkit. Step 2 on a made-up settings folder (`EDGEHACK_CONNECT_HOME`) with the EDGE plugin carrying `edgehack` and an entry of its own in `.claude.json`. Step 3 with the game running and a save loaded, EDGEfx installed, and a project quickhack whose Visuals plays a looping effect.

| # | Do | Should see |
|---|---|---|
| 1 | Quickhacks: **Search...** `fire`; then **Clear the Search** | While the search is on, the magnifier on the title bar is filled (solid), the size of the outline one, in the theme's colour; after Clear, the outline again. The command palette lists **EDGEhack: Search...** once |
| 2 | **Connect an Assistant (MCP)...** | Claude Code's row says **connected twice (EDGE plugin and own entry)**, whole, and its line below names plugin:edge:edgehack |
| 3 | Open the quickhack, **Visuals**, **Play**; wait for the effect; then **Stop** | After Play, a **Stop** button beside it. Stop ends the effect in the game, and the Stop button goes |

### Results

| Run | Result |
|---|---|
| 2026-12-29, by Claude: the build | Type check, build and unit tests pass (226). `npm run package` carries `media/edge-search-filled.ttf`. The smoke test passes (real VS Code, REDbridge 0.23.0, the game; a stand-in REDcode). The steps are not run |
| 2026-12-30, EDGEweb's run on ab29495 (packaged from a worktree, in EDGEkit) | **Steps 1 and 2 passed by EDGEweb's run.** Step 1: the outline magnifier, then the filled one (edge-search-filled, U+E001, 16 px, the theme's colour) while a search is on, the outline again after Clear, in the same place; the palette lists **EDGEhack: Search...** once. Step 2: the row whole, "connected twice (EDGE plugin and own entry)", its line naming plugin:edge:edgehack. Step 3 needs the game: on EDGEweb's list for its next game session |
| 2026-12-30, 18:02 to 18:05, EDGEweb's run in the game (ab29495, REDnode 0.106.3, a test session on) | **Step 3 passed by EDGEweb's run:** Visuals with blue_fire.effect, **Play**: the archive swapped in 192 ms, the fire burns about 3 m in front of V, **Stop** shows beside Play (and EDGEfx's own "Stop blue_fire" in the status bar). Stop about 80 s later: the fire goes, and the Stop button too; Play stays. **The test has passed**, all 3 steps by EDGEweb's runs. Seen beside it: the note under Visuals still says it plays once REDnode's playEffect is out (REDnode #76), which closed on 2026-12-27 |

## Six fixes from EDGEweb's run of 2026-12-28

EDGEhack 0.1.7, no game for steps 1 to 5. EDGEweb's script found these beside its run of 35c211e; the owner said to fix all six on 2026-12-28. A unit test in `test/viewFilter.test.ts` holds the command palette's rule (each Clear the Filter while its view's filter is on, no look-alike Refresh entries).

**Build:** F5 with **Run EDGEhack**, or the packaged copy (`npm run package`) in EDGEkit. Steps 3 and 5 are best seen in EDGEkit, where the car showed no icon.

| # | Do | Should see |
|---|---|---|
| 1 | Desk view's **+**, pick Overheat | The name box is titled **Clone Quickhack: Overheat**. Escape |
| 2 | Open a quickhack, **Add Effect...**, the **Status Effects** tab, nothing typed | The list ends with "N more. Filter to narrow them." |
| 3 | Quickhacks view: the **Vehicles** row, opened | The **Vehicles** row has an icon (a speedometer), in EDGEkit too. Each vehicle hack shows the game's own picture, and the speedometer only where the game has none (wording corrected 2026-12-28: it said every hack had the speedometer) |
| 4 | Open a quickhack made by Clone and Modify; look at a dropdown (an added effect's Who, or Visuals' On land) beside a text box | **Look:** is the dropdown's text the same font and size as the text box's? |
| 5 | Command palette, type `EDGEhack: `. Then **Filter...** on the Desk with any word and look again; then **Clear the Filter** and look again | No **Refresh** entry. While the Desk's filter is on, **EDGEhack: Clear the Filter** is listed, and running it clears that filter; after, it is gone |
| 6 | In EDGEfx's Project view, right-click an effect, **Play When a Quickhack Lands...**, pick a quickhack | The message begins "Save <quickhack> to keep it" and shows whole while folded |

### Results

| Run | Result |
|---|---|
| 2026-12-28, by Claude: the build | Type check, build and unit tests pass (226). The smoke test passes (real VS Code, REDbridge 0.23.0, the game; a stand-in REDcode). The steps are not run |
| 2026-12-28, EDGEweb's run on d1e33ab, in EDGEkit | **Passed by EDGEweb's run, all 6 steps.** Step 4's Look judged by EDGEweb from the picture: every dropdown and text box has the same font. Step 3: the Vehicles row has the speedometer, and its four hacks (Emergency Brake, Floor It, Self-destruct, Take Control) the game's own pictures, as the tree means; only the step's words were off, corrected the same day. Listed in the dashboard's `nextRelease.byRun` |

## Connect an Assistant, a row for each assistant found

EDGEhack 0.1.7, no game. The owner's yes of 2026-12-26 for every EDGE tool, with EDGEfx as the pattern: a **Connect ...** row for each assistant found on the PC, then the rows for any client; and EDGEchat's point, that a plugin already carrying the server is said and nothing is added beside it. Then the owner's yes of 2026-12-27, said again in this chat on 2026-12-28: Claude Desktop, Gemini CLI, Cursor, Windsurf and OpenCode, by an entry written into their own settings file after a backup, every other entry kept. `src/connect.ts` is EDGEfx's main e7bebd5 with the names changed; `connectAssistant` in `src/mcp.ts` follows EDGEfx's. Since this build an F5 window no longer copies the server file at start, only when a row is picked; an installed EDGEhack still refreshes it at each start. Details in [Assistants](assistants.html#connect-an-assistant).

**By script, 2026-12-28:** 9 unit tests in `test/connect.test.ts`, with a scratch home folder and stand-in commands, never the real settings: what is found, connected for every session, in this folder only, through a plugin or twice; what each connect runs and in what order; the five apps' files written with a backup and every other entry kept, OpenCode's own shape; a file that is not plain JSON, read-only or a folder left as it was; each refusal. `EDGEHACK_CONNECT_HOME` points the list at a scratch home for a script that opens it.

**Build:** F5 with **Run EDGEhack**, or the packaged copy. Steps 1 and 2 run on a made-up settings folder (`EDGEHACK_CONNECT_HOME`) where the EDGE plugin carries `edgehack` and Claude Code has an entry of EDGEhack's own too, so its row says connected twice. On the owner's PC, since 2026-12-30, only the plugin's copy is left (the owner removed the hand-added one), so there Claude Code's row says **connected by the EDGE plugin (plugin:edge:edgehack)** and picking it adds nothing. Steps 3 to 8 write the owner's real settings. The owner has Claude Code and Claude Desktop only (their word on REDcode's Current Tests page, 2026-12-30: no Codex, Gemini CLI, Cursor, Windsurf or OpenCode), so of those only step 6 is theirs; the others are skipped, not tried.

| # | Do | Should see |
|---|---|---|
| 1 | Desk view's **...** menu, **Connect an Assistant (MCP)...** (on the made-up settings folder) | A **Connect** row for each assistant there (Claude Code, and any of Codex, Claude Desktop, Gemini CLI, Cursor, Windsurf, OpenCode); a copy row for each but one the plugin connects; then **Copy a JSON entry** and **Reveal the server file**. **Connect Claude Code** says "connected twice (EDGE plugin and own entry)", whole, and its line below names plugin:edge:edgehack (shortened on 2026-12-29: the longer words were cut) |
| 2 | **Connect Claude Code** | A warning that every tool runs twice and nothing was changed, with **Copy the Remove Command**. Copy it and paste it into a text file: one line, `claude mcp remove --scope user edgehack` (or two lines, with no `&&`). Whether to run it is yours |
| 3 | If you have Codex: **Connect Codex** | "EDGEhack is connected to Codex." In a terminal, `codex mcp list` lists `edgehack` |
| 4 | Open the list again | **Connect Codex** says connected |
| 5 | Start a new Codex session in your project's folder and ask "Find Overheat in the game's quickhacks" | **Look:** does it answer from EDGEhack's tools? |
| 6 | If you have Claude Desktop: **Connect Claude Desktop**; quit it from its icon by the clock and start it again; ask it the same | The message says where the entry went and names the copy it kept. **Look:** does Claude Desktop answer from EDGEhack's tools? |
| 7 | If you have OpenCode: **Connect OpenCode**, then a new OpenCode session, the same question | **Look:** does it answer? Its `opencode.json` still has its other entries |
| 8 | Any of Gemini CLI, Cursor or Windsurf you use: its **Connect** row, then the same question there | **Look:** does it answer? |

### Results

| Run | Result |
|---|---|
| 2026-12-28, by Claude: the build | Type check, build and unit tests pass (226, 9 new in `test/connect.test.ts`). The hand steps are not run |
| 2026-12-28, EDGEweb's run on d1e33ab, in EDGEkit, a made-up settings folder (`EDGEHACK_CONNECT_HOME`) | **Steps 1 and 2 passed by EDGEweb's run:** connected twice said, and the remove line copied, not run. Seen beside it: at that width the Claude Code row's state is cut at its end. Steps 3 to 8 write real assistants' settings and stay the owner's |
| 2026-12-30, the owner's word (on REDcode's Current Tests page, passed on by EDGEweb) | **Steps 3, 4, 5, 7 and 8 skipped, not tried:** the owner has no Codex, Gemini CLI, Cursor, Windsurf or OpenCode ("I Don't have Codex, we can skip"; "I don't have any of those, we can skip"). They are not passed: those apps' rows rest on the unit tests alone. Step 6, Claude Desktop, is left for the owner. Also since that day the owner's Claude Code has only the EDGE plugin's copy of EDGEhack's server |
| 2026-12-30, the owner | **Step 6 passed:** "EH12 passes" (Connect Claude Desktop). **The test has passed**: steps 1 and 2 by EDGEweb's run, step 6 by the owner, steps 3, 4, 5, 7 and 8 skipped, not tried (the owner has none of those apps) |

## The filled funnel and folded rows

EDGEhack 0.1.7, in VS Code; the Quickhacks view needs the game's TweakDB. Two rules for every EDGE tool's side bar views, the owner's answers on EDGEweb's results page (2026-12-25), built at the owner's yes in this session the same day: the funnel is filled (`$(filter-filled)`) while a filter is on, and a row folded while filtering stays folded, even when the filter's words change or it is cleared, until a new filter finds something inside it. `RowMemory` in `src/viewFilter.ts` (as REDcode's openRows.ts, 1d6be04, with a default per row; a unit test in `test/viewFilter.test.ts`); the twin commands `edgehack.<view>.filterOn`.

**Build:** F5 with **Run EDGEhack** (it builds first).

| # | Do | Should see |
|---|---|---|
| 1 | In Quickhacks, **Filter...** `rare` | The funnel is filled (solid). Families are open on their Rare tiers |
| 2 | Fold **Overheat** by hand. Then **Filter...** again (the filled funnel) and change the words to `rare heat` | Overheat stays folded |
| 3 | **Clear the Filter** | The funnel is an outline again. Overheat is folded in the whole tree |
| 4 | **Filter...** `lvl4` | Overheat opens again, to show its Lvl4 tiers: a new filter that finds something inside it |
| 5 | **Clear the Filter** | Overheat is folded again, as you left it in step 2 |
| 6 | Desk, Project and Library: **Filter...** with any word, then **Clear the Filter** | Each funnel is filled while the filter is on, an outline after |
| 7 | Open a quickhack, **Add Effect...**, the **Status Effects** tab | Its box says **Filter by name, tag or type** (the owner's rule of 2026-12-26: a box that narrows rows is a Filter), and typing in it narrows the list as before |
| 8 | Point at the **+** on the Desk view's title bar; then press it | Its tooltip says **Clone Quickhack** (the owner, 2026-12-26: "Clone and Modify on the Desk" was wordy and did not say what is cloned). The box it opens is titled **Clone Quickhack** too. Close it with Escape |

### Results

| Run | Result |
|---|---|
| 2026-12-28, EDGEweb's script: 35c211e packaged with `npm run package` (0.1.7), EDGEfx a74091b, REDcode fb1efd2, in EDGEkit, the game closed | **All 8 steps as expected**, the fold steps twice. The rule also held for the Damage Hack group and for a row of the Project view; with a search and a filter both on there is one Clear, the filter first. Seen beside it: after the Desk's **+**, the name box is still titled "Clone and Modify Overheat, on the Desk". Whether a script's run passes this test is the owner's call |
| 2026-12-28, the owner | **Passed.** The owner, asked whether the script's run passes it: "Yes, the script runs pass EH9 and EH11". The test has passed |

## H7.3 Visuals, the editor's part

EDGEhack 0.1.7, in VS Code; the game only for step 4. H7 (design, "H7 Visuals from EDGEfx: agreed"): an effect made in EDGEfx plays when the quickhack lands. This first part is everything but the playing, which waits on REDnode's `playEffect` (REDnode #76), at the owner's word to start now (2026-12-24): the document's `visuals`, the page's **Visuals** section, the row in the Project view, **Play When a Quickhack Lands...** in EDGEfx's Project view, and `hack_edit`'s `visual` change. Until #76, a visual is kept in the document and written into no mod file. Logic in `src/visuals.ts` (no VS Code; `test/visuals.test.ts`, 6 tests).

**Build:** in the EDGEhack repo, F5 with **Run EDGEhack** (it builds 0.1.7). **The window needs:** EDGEfx installed, REDcode with REDbridge and the game's TweakDB, a REDcode project open with a quickhack made by Clone and Modify, and two effects of EDGEfx's in that project (in EDGEfx: Blue Fire on its Desk, **Add to Project**; and one more, such as a copy of sparks).

| # | Do | Should see |
|---|---|---|
| 1 | Open the quickhack and scroll to **Visuals**, after Scripts | **On land:** a dropdown at **None**, listing the project's two effects by name and game path. The note under it says it plays once REDnode's playEffect is out (REDnode #76) |
| 2 | Pick Blue Fire | **Where** (On the target, following them), **How long** (Its own length), **At death** (Ends after, 1 s), **Tiers** (Common and up), and **Open** and **Play** beside the dropdown. The tab shows the unsaved dot |
| 3 | **Open** | Blue Fire's page opens in EDGEfx |
| 4 | With the game running and a save loaded, **Play** | EDGEfx plays Blue Fire in front of V, as its own Play Live does. Skip this step without the game |
| 5 | **At death**: Plays on to its end; then back to Ends after, and type `3` | Plays on hides the seconds box; Ends after brings it back at 1; it keeps the 3 |
| 6 | Save (Ctrl+S). In EDGEhack's Project view, open the quickhack's row | A row **Visual on land: blue_fire (EDGEfx)** with a flame icon, after its other files. Clicking it opens Blue Fire in EDGEfx |
| 7 | In EDGEfx's Project view, right-click the other effect | **Play When a Quickhack Lands...** in the menu. Choose it and pick the quickhack: its editor shows the visual now naming that effect, with the other choices kept, and a message says to save to keep it |
| 8 | Set **On land** back to **None**, and save | The choices go; in the Project view the visual's row goes |
| 9 | Look at the Visuals section with an effect picked | **Look:** does it say plainly what plays, where, for how long and what happens at death? |

### Results

| Run | Result |
|---|---|
| 2026-12-24, by Claude: the build | Type check, build and unit tests pass (216, 6 new in `test/visuals.test.ts`). The smoke test passes, all 152 checks (real VS Code, REDbridge 0.23.0, the restored game; a stand-in REDcode), so the pages still draw and work with the new section; it has no Visuals checks of its own yet. The hand steps are not run yet |
| 2026-12-28, EDGEweb's script on 35c211e (the set-up as in the filled funnel's run; "Blaze" cloned from Overheat, Blue Fire and Big Sparks in the project) | **Steps 1, 2, 3, 5, 6, 7 and 8 as expected** (`"atDeath": 3` is saved). Step 9's picture is on the owner's results page with its question. Step 4 needs the game: not run. Seen once at step 7: the notification is cut while folded ("...when it lands. Save it to ke..."), hiding the part that matters (fixed in 9754fa7) |
| 2026-12-28, the owner, on EDGEweb's Overnight Results page: step 9's Look | To "Does it say plainly what plays, where, for how long and what happens at death?" the owner answered: "Yes". Only step 4, with the game, is left |
| 2026-12-29, EDGEweb's run in the game (EDGEhack 0.1.7 at 35c211e, EDGEfx f911039, REDnode 0.105.3) | **Step 4 passed by EDGEweb's run:** Play beside On land put the effect on the ground in front of V about 2 seconds later, as EDGEfx's own Play Live does (its project's blue_fire is a plain copy of the game's fire, so it burned orange: the file, not a fault). **The test has passed.** Seen beside it: a looping effect goes on burning after Play, and the page has no Stop; EDGEfx's **Stop What Plays in the Game** ends it |

## The book in the side bar's header

EDGEhack 0.1.6, no game. Asked for across the EDGE tools by the owner through EDGEkit's session and EDGEweb (2026-12-21 and 22): a book in the header at the top of EDGEhack's side bar opens EDGEhack's wiki front page, as **EDGEhack: Open the Wiki** does. A side bar with several views shows only the "..." menu there in VS Code; the menu that header takes (`viewContainer/title`) is VS Code's proposed API, which EDGEkit's main (6b5845e, out with its next release) allows for the EDGE tools, each on its own container only. EDGEhack asks for no proposed API (`enabledApiProposals`), so packaging and publishing are unchanged. The owner chose it on 2026-12-22, knowing VS Code shows no book there. A unit test in `test/wikiPages.test.ts` holds the entry to EDGEhack's own container.

Step 4 (2026-12-22, the owner's word to EDGEkit, passed on by EDGEweb): every book opens its page in the editor's integrated browser first (`WIKI_OPENERS` in `src/wiki.ts`). Steps 3 and 4 run in VS Code, so the owner can run them by hand now.

**Changed on 2026-12-25 (the owner's word for the ten tools, 2026-12-24, as REDcode's ca5ec7a):** the entry is no longer in package.json, since VS Code showed it as an error at every F5. `tools/package-extension.mjs` (`npm run package`) writes it into the packaged copy only, `edgehack-<version>.vsix` in the repo's root, and puts package.json back byte for byte; that copy goes to Open VSX, where EDGEkit gets its extensions, and to EDGEkit's local builds. The Marketplace, GitHub and Nexus get the plain copy the release workflow packages. So F5 shows no header book in EDGEkit either: steps 1 and 2 need the packaged copy.

**Build:** for steps 1 and 2, `npm run package` (it builds, then writes `edgehack-<version>.vsix` with the book), install that file into EDGEkit's next release (Extensions view, **...**, **Install from VSIX...**), then **Developer: Reload Window**. EDGEkit keeps its built-in copy of a tool over an installed one of the same version, so the packaged copy's version must be above EDGEkit's built-in EDGEhack (EDGEkit's findings, 2026-12-22). F5 in VS Code for steps 3 and 4.

| # | Do | Should see |
|---|---|---|
| 1 | In EDGEkit with the packaged copy installed, open EDGEhack's side bar | A book in the header at the top of the side bar, beside the "..." menu, its tooltip "Open the Wiki" |
| 2 | Click it | The wiki's EDGEhack front page opens in a tab of the integrated browser, with its own **Open in External Browser** |
| 3 | In VS Code (F5, **Run EDGEhack**), open EDGEhack's side bar | No book in that header; each view's book is there as before. Help > Toggle Developer Tools, Console: no error naming `viewContainer/title` (since 2026-12-25; passed on 2026-12-22 with the one error it then had) |
| 4 | In VS Code, click the Desk view's book. Then open a quickhack (click **Overheat** in the Quickhacks view, or one on the Desk) and click the book at the top right of the editor area, in the row of buttons level with the tab's name (beside split editor and the "..." menu) | Each opens its page in a tab of the integrated browser (2026-12-22: every book opens there first, through `workbench.action.browser.open`; an editor without it uses the Simple Browser, then the system browser). Tell me if it opens in the Simple Browser or the system browser instead, and the editor's version |

### Results

| Run | Result |
|---|---|
| 2026-12-22, the owner, VS Code 1.151.1, F5 on 7a4157e | **Steps 3 and 4 pass.** Step 4: the views' books opened their pages in the integrated browser ("It all works"). The editor tab's book was not clear from the step's words, so the step now says where it is. Its first click showed only "Activating Extension" and nothing else: the window's log has the extension host unresponsive from 19:23:15 to 19:24:09, so no extension's command ran (which extension blocked it is not known: VS Code kept no profile; Developer: Show Running Extensions names one if it happens again). Clicked again after it recovered, it opened the page: "It works now". Step 3, read from the window's renderer log: no book in the side bar's header, and one error, "viewContainer/title is a proposed menu identifier", as expected. Steps 1 and 2 wait on EDGEkit's next release |
| 2026-12-28, EDGEweb's script, the packaged copy of 35c211e (0.1.7) in EDGEkit | **Steps 1 and 2 as expected**, and no log line names `viewContainer/title`. Step 4 also held there. Step 3 needs VS Code: not run again since the 2026-12-25 change |
| 2026-12-28, EDGEweb's run on d1e33ab, VS Code 1.151.1 | **Step 3 as expected:** only "..." in the side bar's header, each view's book in place, no log line naming `viewContainer/title`. **The test has passed**, by EDGEweb's runs (steps 1 to 4) and the owner's of 2026-12-22 (steps 3 and 4 before the change). Listed in `nextRelease.byRun` |

## H7.1 Visuals spike

In the game, no EDGEhack needed. The app **EDGEhack visuals spike** 0.1.1 (`E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H7_spike\red4ext\plugins\REDnode\apps\edgehack-visuals-spike`) plays an effect each time the game's Overheat lands on a person, through REDnode's `quickhacks.define` and `onLand` and the game's own "play effect" operation, as EDGEfx's app plays one. It answers what the **Visuals** section should offer ([design, "H7 Visuals from EDGEfx: agreed"](design.html#h7-visuals-from-edgefx-agreed)):

| Question | Steps |
|---|---|
| Does an effect play where the hack landed, as the upload completes? | 3 |
| Can it be attached to a person, and to which slot? | 4 |
| Does the app moving it with the person look right, if attaching does not work? | 5 |
| Can it end when the hack's effect (the burn) ends, or after a set time? | 6, 7 |
| What does a death do to it? | 8 |
| The same on a machine? | 9 |
| One for each person a spread reaches? | 10 |
| Is anything left after a save loads? | 11 |

The effect is by default `edgefx\try\playing.effect`: EDGEfx's **Play Live** puts the effect it tries there, so any effect made in EDGEfx can be used with no packing. Nothing is written to a file; what the app spawns goes when it stops.

**Before:** the game folder restored (Steam's verify, then EDGEdeck's Deploy: it lost its files on 2026-12-20), REDnode 0.78.1 or later with Codeware 1.14 or later, EDGEfx's app installed in the game (EDGEfx's **Install App**) and allowed to swap archives. Add `E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H7_spike\red4ext\plugins\REDnode\apps` to REDnode's **Development folders** (F10, the gear, **Developer mode** on), so nothing goes into the game folder. Overheat (any tier) in V's cyberdeck; a save near enemies, people and at least one drone or mech. No other package may define Overheat's functions: switch off REDnode's own sample **Quickhack test** (`apps\quickhack-test`, installed in the game on 2026-12-22) in REDnode's Mod Manager, and any project's REDnode package with a script on a change to Overheat; the log says so if one is still on.

| # | Do | Should see |
|---|---|---|
| 1 | In VS Code (any window), click **EDGEfx's own icon** in the activity bar at the far left (not EDGEhack's). In its **Effects** view find and open an effect (type `lib fire medium` and open `lib_fire_medium`), or open one of yours from EDGEfx's Desk. Pick one that does not look like Overheat's burn (a blue copy made with **Colour...**, sparks, steam). On that effect's page press **Play Live** (EDGEfx's button; EDGEhack's **Try Live** on a quickhack's page is not part of this test). The first time, press **Install App**, then **Play Live** again, and **Allow** in the game. Then **Stop** there | It played in front of V. It is now the game's `edgefx\try\playing.effect` |
| 2 | F10, open **EDGEhack visuals spike** | Its log: "ready", then "Overheat (all six tiers) defined" |
| 3 | Leave the settings as they are (At the spot, 1 m, its own length). Upload Overheat on a person standing still | The log: "#1 plays edgefx\try\playing.effect on … (human, tier …), at the spot". **Look:** does the effect show where the person stood (1 m above their feet), as the upload completes? |
| 4 | **Where**: Attached, **Slot**: Chest. Upload Overheat on a person who is moving (in a fight). If it does not move with them, try Head, then Spine3, then the others, one upload each | The log says what the game answered for each slot. **Look:** does the effect move with the person? Say which slots did |
| 5 | **Where**: Moved with the person by the app. Upload on a moving person | The log says how many times a second it followed. **Look:** does it keep up with the person smoothly? |
| 6 | **Where**: the one that worked best. **How long**: As long as the burn. Upload | The log: "ended: the burn ended, at … s". **Look:** does the effect end about when the burning does? |
| 7 | **How long**: A set time, **The set time** 3 s. Upload | The log: "ended: 3 s, as set", 3 s after "plays" |
| 8 | **How long**: Its own length. Upload on a person, then kill them while it plays (attached or followed) | The log: "the person died at … s". **Look:** does the effect stay on the body, stay where it was, or vanish? |
| 9 | Upload on a drone, a mech or an android | The log names its kind. **Look:** does it play as on a person? |
| 10 | If V can spread Overheat (the Spillover perk with Overclock active, Copy-Paste, or a cyberdeck's ability), upload it into a group. Skip if not | A "plays … reached by spread" line for each person it reached, each with an effect of its own |
| 11 | Upload on a person (its own length), and load a save while it plays | **Look:** is anything of it left where it played, and does the log show an error? |
| 12 | **Stop all**, then switch the app off in REDnode's Mod Manager | Every effect gone |

No Test timer marks: the owner does not press **Mark** after steps (2026-12-23). The app's log times each landing, end and death, and Claude reads it through REDnode.

**By script, 2026-12-21:** the app run outside the game against a stand-in for REDnode's package (the session's scratchpad `h7/run.mjs`): a landing at the spot ended after its set time, one attached ended when the burn did, one followed logged a death and ended, a landing with the app not armed was only logged; each effect started was killed and its object removed.

### Results

| Run | Result |
|---|---|
| 2026-12-23, the owner, dev PC, REDnode 0.102.2, Codeware 1.22.4, app 0.1.0 | **Steps 1 to 3 pass.** The app defined Overheat and played the effect on each landing, 29 to 31 ms after it. The first try played the orange fire EDGEfx had tried last, which could not be told from Overheat's own burn; with a Blue Fire copy from EDGEfx's Desk tried live in its place, the blue fire showed at the spot, at the burn's height (1 m above the feet, as set). Found: the first landing's effect ended after 21 s as "the person left the world", though the same person (9013250) took the next upload 4 minutes later: one lookup of the person (`world.entity`) came back empty while they were there. **0.1.1** (the same day) waits for a second of missed lookups before it counts a person as gone, logs the first miss, and the follow mode waits through a miss in place of stopping. Steps 4 to 12 to run on 0.1.1 |
| 2026-12-23, the owner, app 0.1.1 | **Step 4 passes:** attached to the slot **Chest**, the blue fire followed the person when they ran ("the blue fire followed them around"). The game's `AttachToSlot` returns nothing (logged as null), so only the eye tells. No missed lookups. Step 5 (the app moving it) skipped: attaching works, and it was the fallback |
| 2026-12-23, the owner, app 0.1.1 (the log 17:23 to 17:26) | **Steps 5 to 8 pass** ("Step 1-7 worked"). 5: the app moved the effect 10 to 12 times a second (once 53), on up to four people at once (#2 to #5), and it looked right. 6: "As long as the burn" ended with it, at 4.5 s and 1.9 s. 7: a set time (15 s) ended on time. 8: the death was seen at 2.9 s, and the blue fire kept burning on the body until the set time ended, as the spike lets it (it only logs a death). So whether a visual ends at its target's death is for the design to decide. A dead body is still found by the person lookup, so 0.1.0's early end (#1) was a passing miss |
| 2026-12-23, the owner, app 0.1.1 (the log 17:31 to 17:33) | **Steps 9 to 12 pass; the spike passes, all 12 steps.** 9: on a drone (#10, "drone, mechanical") it played as on a person and saw its death at 2.4 s. 10: a spread gave the person reached its own effect (#11, "reached by spread") beside the one hacked (#12), at the same moment. 11: a save loaded while both played: both ended with it, nothing left where they played, no error. 12: Stop all, then off. The owner: "all worked as written. nothing weird or unusual" |

## Button states

EDGEhack 0.1.6, the editor's pages; no game needed for steps 1 to 5. The EDGE tools' buttons answer as EDGEfx's do (the owner, 2026-12-19): EDGEfx's `media/buttons.css`, taken as it is, after the page's own styles, and its click flash. 395dc00 took the file at EDGEfx's 06cac81; 2026-12-21 takes it again at f48c8db (sha256 `014031eb…a5`), for the cyan keyboard focus ring (the owner, n1219-q2) and the main button's "on" ring.

**Build:** `npm run build`, then F5 with **Run EDGEhack**. A Desk clone of Overheat (the Desk's **+**, **Clone Quickhack**), and the game's own Overheat page.

| # | Do | Should see |
|---|---|---|
| 1 | On the Desk clone's page, click **Add a line** (Texts) | A new line box, and the button shows its press for a tenth of a second, on the button that stands there after the page drew its lines again |
| 2 | Point at **Add to Project**, then **Try Live** | Each stays filled, with a yellow border and a thin yellow ring; back as it was when the pointer leaves |
| 3 | Point at a tier's name in the Numbers table (Uncommon, Rare), then hold the mouse button on one | Pointed at: yellow words, a yellow border and a faint fill. Held: a stronger fill. The tier picked stays yellow |
| 4 | Press Tab until a button has the keyboard on it | A thin cyan outline set off by a small gap, never the yellow |
| 5 | The game's own Overheat page: point at a tier button, hold it, click it | As before: yellow border and words with a faint fill, a stronger fill while held, yellow after the click |

### Results

| Run | Result |
|---|---|
| 2026-12-20, by script, EDGEweb's session (2a4056a, with 395dc00; a development build in EDGEkit, the REDnode HUD theme) | 33 as expected, 5 not, 2 not run (Try Live held and clicked: it sends to the game; Generate held and clicked: paid). Not as expected: **Add a line** showed no flash, since the page draws its lines anew 4 to 15 ms after the click and the new button never got it; a tier's name in the Numbers table did not change when pointed at or held (its own rule outweighed the shared file's); **Try Live** and **Add to Project** lost their fill when pointed at (they did not carry `main`). The owner's Look, "Do EDGEhack's buttons answer as EDGEfx's do?", is on that night's results page |
| 2026-12-21, by Claude: the fixes | The flash goes on to the button that takes the clicked one's place within its 0.1 s (`media/editor.js`); the Numbers table's tier names get the shared states in their own rule (`media/page.css`); Add to Project, Pack and Play, Try Live and Stop carry `main` (`src/editorHtml.ts`, a unit test in `test/desk.test.ts`); EDGEfx's file taken again. Unit tests 208 pass. Not run on screen: steps 1 to 5 to run again |
| 2026-12-23, the owner, F5 on 9bab916 | **Pass, all 5 steps** ("EH8 all pass"), step 5's Look too: EDGEhack's buttons answer as EDGEfx's do. **The test has passed.** The owner asked what the tier names in the Numbers table are for, since clicking one seemed to do nothing: a click picks the tier the page's lower sections show (the game's records, Get it) and the tier Try Live gives V, all out of sight below; only the header's yellow shows where it is clicked. To make plain on the page |
| 2026-12-26, the owner, on EDGEweb's Overnight Results page: the Look from EDGEweb's run of 2026-12-20 | To "Do EDGEhack's buttons answer as EDGEfx's do?" the owner answered: "Yes" |
| 2026-12-23, by Claude: the tier names' tooltip (at the owner's yes) | Each tier name in the Numbers table has a tooltip, "Show Rare in the sections below; Try Live gives V Rare" (`src/editorHtml.ts`, a unit test in `test/desk.test.ts`; 210 tests pass). To check by hand: point at a tier name in the editor's Numbers table and read its tooltip |
| 2026-12-28, EDGEweb's script on 35c211e, in EDGEkit | **The tooltip as expected:** all six tier names have it. It is a native tooltip, so the script read it from the title attribute. Whether a script's run passes this check is the owner's call |
| 2026-12-28, the owner | **Passed.** "Yes, the script runs pass EH9 and EH11". The tier names' tooltip has passed |

## Search and Filter

EDGEhack 0.1.6, in VS Code; the Quickhacks view needs REDbridge and the game's TweakDB. The EDGE tools' rule for their side bar views (the owner's word, 2026-12-20; EDGEweb's CLAUDE.md, Conventions, "Search and Filter"): **Search decides what is in the view; Filter narrows whatever the view shows.** Only the Quickhacks view has a Search, since only there is something beyond names to search (each quickhack's texts and effects). Every view has a Filter. The logic is `src/viewFilter.ts` (unit tests in `test/viewFilter.test.ts`, 9, one of them holding package.json to the rule); the views use `src/viewHeader.ts` for the header, the line above the rows and the rows kept open.

| View | Before (0.1.5) | Now (0.1.6) |
|---|---|---|
| Quickhacks | **Filter** (no "..."), which turned into **Clear the Filter** while on; its mark in the header only; a filter matching a record name kept every tier of a family | **Search...** and **Filter...**, each with its Clear beside it while on; the funnel stays; a family keeps only the tiers the filter matches |
| Desk | No Filter, no Search | **Filter...** |
| Project | No Filter, no Search | **Filter...**: a quickhack kept by its own name with all its files, or opened with only the files the filter keeps |
| Library | No Filter, no Search | **Filter...**: the quickhacks it keeps and the folders on the way to them |

**Build:** in the EDGEhack repo, `npm install`, `npm run build`, then F5 with **Run EDGEhack**, or `npm run package` for `edgehack-0.1.6.vsix`. **The window needs:** REDcode with REDbridge and the game (for the Quickhacks view; the counts below are game 2.5's: 18 families, 63 device and 4 vehicle hacks, 85 in all); a scratch REDcode project with two quickhacks made by Clone and Modify (one from Overheat, one from Reboot Optics); two quickhacks on the Desk; a Library with a folder `Fire` holding one quickhack and one quickhack at its top.

| # | Do | Should see |
|---|---|---|
| 1 | Point at each view's title bar | Quickhacks: a magnifier (**Search...**), a funnel (**Filter...**), Refresh, the book. Desk, Project and Library: a funnel (**Filter...**) among their buttons, and no magnifier. No button says Find. No Clear button yet |
| 2 | In Quickhacks, fold **Covert Hack** and open **Overheat**. Then **Filter...**, type `lvl4`, Enter | Every family that has a Lvl4 record stays, each open, showing only its tiers whose record holds `lvl4` (Legendary and Legendary++), described "2 of 6 tiers" or the like. The header says `filter`; the line above the rows says `Filter "lvl4": <n> of 85`. The funnel is still there, with **Clear the Filter** (REDcode's clear icon, `$(clear-all)`) beside it |
| 3 | **Filter...** again | The box opens holding `lvl4`. Replace it with `optics reboot`, Enter: only Reboot Optics, folded, with all its tiers ("<n> tiers") |
| 4 | **Filter...**, `zzzz` | One row with a funnel icon: `No quickhack has every word of "zzzz" in its name or path. Clear the Filter to see them all again.` The line above says `Filter "zzzz": 0 of 85` |
| 5 | **Clear the Filter** | The whole tree is back with **Covert Hack** still folded and **Overheat** still open, as left in step 2. No line above the rows; the header is empty; no Clear button |
| 6 | **Search...**, `fire` | The first time, "Reading the quickhacks for the search" in the view, a few seconds. Then the quickhacks that burn (Overheat among them), though "fire" is in none of their names. The header says `search`; the line above says `Search "fire": <n> found`; the clear button (the same icon as Clear the Filter), its tooltip **Clear the Search** |
| 7 | With the search on, **Filter...**, `rare` | Only the Rare tiers of the search's hits. The header says `search · filter`; the line above says `Search "fire": <n> found · Filter "rare": <k> of <n>`. Still one clear button, its tooltip now **Clear the Filter** |
| 8 | Press the clear button | The filter goes and the search's hits stay, all their tiers; the line above says `Search "fire": <n> found`. The button stays, its tooltip now **Clear the Search**. (To clear the search and keep the filter: **Search...** with the box emptied, or **EDGEhack: Clear the Search** in the palette) |
| 9 | Press it again; then **Search...**, `zzzz` | The whole tree, no clear button. Then one row with a magnifier icon: `The search for "zzzz" found nothing. Search with other words, or Clear the Search.` Then the clear button |
| 10 | Command palette, type `EDGEhack: ` | **EDGEhack: Search...** is listed; **EDGEhack: Clear the Search** only while a search is on; no Filter or Clear the Filter entries (each view's is on its title bar) |
| 11 | Desk: **Filter...** with part of one Desk quickhack's name; then `zzzz` | First, only that quickhack, with `Filter "<words>": 1 of 2` above it. Then a row `No quickhack on the Desk has every word of "zzzz"...`, not the empty Desk's welcome text. **Clear the Filter**: both back |
| 12 | Project: open the Overheat quickhack's row. **Filter...** `tweakxl`; then `reboot`; then `texts`; then **Clear the Filter** | `tweakxl`: both quickhacks open, each showing only **TweakXL records**; no Shared files. `reboot`: only the Reboot Optics quickhack, folded, all its files. `texts`: only **Shared files**, open, with **Texts (onscreens)**. The header keeps the project's name before `filter`. After Clear: the Overheat row open again, the other folded, as before |
| 13 | Library: fold **Fire**. **Filter...** `fire`; then the name of the quickhack at the top; then `zzzz`; then **Clear the Filter** | `fire`: the folder open with everything in it. The top one's name: only it. `zzzz`: a row `No quickhack in the Library has every word...`. After Clear: **Fire** folded, as left |
| 14 | With a search and a filter on in Quickhacks, look at the line above the rows and the header | **Look:** do the line above the rows and the short header say plainly what the search and the filter each keep? |

### Results

| Run | Result |
|---|---|
| 2026-12-21, by Claude: the build | Type check, build and unit tests pass (208, 9 new). The smoke test was not run: the owner's game folder lost its files on the night of 2026-12-20 (EDGEweb's notice), and the Quickhacks view and the smoke test read the game's TweakDB. The hand steps above are not run yet |
| 2026-12-23, the owner, F5 on 3b63ee6 (before the change below, so with two clear buttons) | **All 14 steps pass**, step 14's Look too. Two changes asked for. (1) The clear buttons wore icons of EDGEhack's own (a filled funnel, a magnifier with a slash): the EDGE tools have shown users one icon for clearing a search or a filter, REDcode's `$(clear-all)`, so every clear takes it, and Quickhacks has one clear button: with a filter on it clears the filter and stays, then clears the search (the owner's design). (2) Found beside it: in step 12, **Texts (onscreens)** opened in VS Code's text editor as "binary or an unsupported text encoding": that `.json` is a game-format (CR2W) file, so it now opens in REDcode's editor, as REDcode's own Project view does (`isCr2wText` in `src/projectTree.ts`). Steps 6 to 9 rewritten for the one button; steps 2, 6 to 9 and 12's click to run again |
| 2026-12-23, the owner, F5 on 9bab916: the recheck (Current Tests EH7, six steps) | **Pass** ("EH7 all works"): one clear button with REDcode's icon, its tooltip Clear the Filter with a filter on (alone or with a search), which clears the filter, stays and becomes Clear the Search, then goes; the same icon on the Desk, Project and Library; **Texts (onscreens)** opens in REDcode's editor. The owner confirmed `$(clear-all)` and the one button for every EDGE tool the same day (EDGEweb's CLAUDE.md, fec4186). **The test has passed** |

## The wiki from each view (#6)

EDGEhack 0.1.5, in VS Code only: no game. EDGEhack #6, as REDcode has (its WK1 to WK7). A book button on each EDGEhack view's title bar, and on EDGEhack's editor tabs, opens the wiki page on it in an editor tab, through VS Code's Simple Browser, or in the browser when that cannot be done. **EDGEhack: Open the Wiki** opens EDGEhack's front page. The map from views and tabs to pages is `src/wikiPages.ts`:

| Where | Page |
|---|---|
| Desk view | The Desk and the Library, at The Desk |
| Project view | The Desk and the Library, at The Project group (the wiki has no heading for the Project view yet) |
| Library view | The Desk and the Library, at The Library view |
| Quickhacks view | Install and set up EDGEhack, at Where it shows |
| The editor (a `.quickhack.json` document) | The EDGEhack editor, at the top |
| A game quickhack's read-only page | The EDGEhack editor, at Two kinds of quickhack |
| **EDGEhack: Open the Wiki** | EDGEhack's front page |

**Check, passed** (`npm run check:wiki`, 2026-12-14, 17 of 17): the page for each kind of editor tab (the editor, the read-only page, a panel type with VS Code's prefix, a tab with no page, no tab), a page for every view, then every page and heading the buttons can open, on the live wiki. Run it again when the wiki's EDGEhack pages change. The unit tests (`test/wikiPages.test.ts`, 3) check that every view in package.json has a page, a command, a button on its title bar and no palette entry.

**Build:** in the EDGEhack repo, `npm install`, `npm run build`, then F5 with **Run EDGEhack** (or `npm run package` for `edgehack-0.1.5.vsix`). **The window needs:** an internet connection; REDcode with REDbridge running for steps 6 and 7 (the Quickhacks view reads the game). A REDcode project open or not: Edit... works either way.

| # | Do | Expect |
|---|---|---|
| 1 | Open EDGEhack's side bar and point at the Desk view's title bar | A book icon at the right end of its buttons, its tooltip "Open the Desk in the Wiki" |
| 2 | Click it | An editor tab opens on the wiki's "The Desk and the Library" page, at The Desk |
| 3 | The same on the Project, Library and Quickhacks views | Tooltips "Open the Project View in the Wiki", "Open the Library in the Wiki", "Open Quickhacks in the Wiki"; they open The Project group and The Library view on the same page, and the Install page at Where it shows |
| 4 | Command palette: type `EDGEhack: Open the Wiki` | One entry; it opens the wiki's EDGEhack front page in an editor tab. No view's own wiki command is listed in the palette |
| 5 | In the tab, follow a link to another wiki page | It opens in the same tab |
| 6 | In the Quickhacks view, open People, then Damage Hack, and click **Overheat**; point at the read-only page's tab title bar, then click the book | Its tooltip "Open This Editor in the Wiki"; the wiki's "The EDGEhack editor" page at Two kinds of quickhack |
| 7 | On Overheat's page press **Edit...**; in the editor that opens, click the book on its tab title bar | The wiki's "The EDGEhack editor" page, at its top |
| 8 | Open any other file, such as a `.yaml` or a `.md` | No book icon in that tab's title bar |

### Results

| Run | Result |
|---|---|
| 2026-12-14, by Claude: the build | Type check, build and unit tests pass (199, 3 new); `npm run check:wiki` passes, 17 of 17; the smoke test passes (152 checks, REDbridge 0.23.0, game 2.51), so the extension still starts with the new commands. The hand steps above are not run yet |

### The wiki from each view: results (2026-12-14)

**Passed, all 8 steps**, run by EDGEweb's script on `edgehack-0.1.5.vsix` (steps read at 94737fc), in a trial EDGEkit with a scratch profile (its built-in EDGEhack 0.1.2 has no wiki commands, so the buttons show 0.1.5 ran), EDGEkit's REDcode with a scratch REDbridge 0.23.0, no project, no game. Tooltips read by real hovers; each page opened scrolled to its heading; the palette lists one entry; a link followed in the tab stays in that tab; no book on a `.md` or `.yaml` tab.

Seen, not faults: each press opens another tab rather than reusing one (as REDcode's does); on the Project and Quickhacks views the book sits before Collapse All (VS Code orders a view's buttons by group), on the Desk last before More Actions; in EDGEkit the page shows in EDGEkit's own browser tab with an address bar, and is paused while a notification is up (EDGEkit's behaviour).

## Project view

EDGEhack 0.1.4, in VS Code only: no game. The EDGE tools' Project view (2026-12-07, as EDGEwave's and EDGEdirector's): the open REDcode project's quickhacks, each with the files EDGEhack wrote for it, and the files they share. The project's quickhacks leave the Desk's and the Quickhacks view's **Project** groups.

**Build:** in the EDGEhack repo, `npm install`, `npm run build`, then `npm run package` for `edgehack-0.1.4.vsix` (or F5, **Run EDGEhack**). A bare `npx vsce package` fails on the README's SVG badge: `npm run package` packages the Marketplace README. **The window needs:** REDcode 0.10.10 or later with REDbridge running (the Quickhacks view and the texts file need it), EDGEhack 0.1.4, and a REDcode project to open: a scratch copy of any project, since steps 4 and 9 change its files. A project that already has EDGEhack quickhacks shows more at step 3; a new one works too.

| # | Do | Expect |
|---|---|---|
| 1 | With no folder open, open EDGEhack's side bar | Four views in this order: **Desk**, **Project**, **Library**, **Quickhacks**. Project says "No REDcode project is open…" with **Open REDcode's Side Bar**. The Quickhacks view has no **Project:** group, only People, Devices and Vehicles |
| 2 | Open the scratch REDcode project (File > Open Folder, the folder with its `.cpmodproj`) | The Project view's title shows the project's name. With no `source/raw/edgehack/*.quickhack.json` in it, the view says "This project has no quickhacks yet. EDGEhack looks for them in source/raw/edgehack/*.quickhack.json." |
| 3 | In the Quickhacks view, right-click **Overheat** > **Clone and Modify...**, name it `Project View Test` | The quickhack opens in the editor. Within a second the Project view lists **Project View Test**, "new, from Overheat", with an arrow, and a **Shared files** group under it, with a count |
| 4 | Expand **Project View Test** | Its files: **TweakXL records** (`source/resources/r6/tweaks/<mod>/<id>.yaml`). Own icons and their texture and atlas show only once it has own icons |
| 5 | Expand **Shared files** | **Texts (onscreens)** (when REDbridge is running), **New quickhacks' script** (`source/resources/r6/scripts/EDGEhack/NewQuickhacks.reds`); **REDnode package (scripts)** only once a quickhack has a script |
| 6 | Click **TweakXL records**; then hover it and click the folder icon on its right | The YAML opens in a VS Code tab. **Look:** after the folder icon, is a File Explorer window open on the tweaks folder, with the quickhack's `.yaml` file selected? |
| 7 | Right-click **Project View Test** | **Add to Library**, **Reveal in File Explorer**, **Copy Path**, **Remove from Project...**; the trash can is also on the row on hover. **Copy Path**, then paste somewhere: the document's full path, ending `.quickhack.json` |
| 8 | Close the editor tab, then click **Project View Test** | The editor opens again |
| 9 | In File Explorer, copy the `.quickhack.json` in `source/raw/edgehack` to a new name in the same folder, such as `by_hand.quickhack.json` | Within a second the Project view lists a second row for it, with no other step: the view reads the project's folder, not EDGEhack's own record. The two rows have the same name, so each also shows its file name after its description |
| 10 | Delete `by_hand.quickhack.json` in File Explorer, then press **Remove from Project...** on **Project View Test** and confirm | Its row goes after each; with no quickhack left the view says the project has none. The Remove question says "A copy on the Desk stays" only when the Desk has one. On a drive with no Recycle Bin (a network share, a subst drive), a second question offers **Delete Permanently** |
| 11 | Close the folder (File > Close Folder) | The Project view says no project is open again |
| 12 | (EDGEhack #4) Open a fresh scratch copy of a project EDGEquest made (it has `.edgequest/*.made.json` and EDGEquest's `onscreens.json`), note the modified times of EDGEquest's `onscreens.json` and `.archive.xl`, then Clone and Modify **Overheat** as in step 3 | **Shared files** > **Texts (onscreens)** is EDGEhack's own `source/archive/<mod>/edgehack/onscreens.en-us.json`, not EDGEquest's; `source/resources/<mod>.edgehack.archive.xl` names it under `localization: onscreens: en-us:`; EDGEquest's `onscreens.json` and `.archive.xl` keep their modified times. In a copy where EDGEhack 0.1.4 before this fix wrote its texts into EDGEquest's file, saving the quickhack takes them out of it |

### Results

| Run | Result |
|---|---|
| 2026-12-07, by script, dev PC: the unit tests and the smoke test (real VS Code and REDbridge 0.23.0, a stand-in REDcode) | Unit tests pass (191, 3 new in `test/projectTree.test.ts`). The smoke test passes with 5 new checks: the side bar's views are Desk, Project (named after the project), Library, Quickhacks; the Quickhacks view has no Project group; the Project view lists the new quickhack, the change to a game one, and the shared files. The hand steps above are not run yet |
| 2026-12-07, by script, EDGEweb's session, the trial window (4efd410, packaged with `npm run package`; REDcode main ea60d2f, REDbridge 0.23.0, a scratch copy of EDGEquest_Q2, no key) | **Partly as expected**: steps 1 to 8 and 11 as expected; step 6's Look read from the window itself (the tweaks folder, the `.yaml` selected), its picture on the owner's page; step 9 as expected, but the two rows could not be told apart; step 10's first half as expected, its second half failed on a subst drive with no Recycle Bin ("Failed to move ... to the recycle bin") and passed with the same folder opened by its real path. Also seen: the first listing of a project with a quickhack took 15 to 45 s (the rows waited for the game's catalog, that is REDbridge's start and TweakDB); the Remove question said "A copy on the Desk stays" with an empty Desk; in that project the texts file is EDGEquest's own `onscreens.json`, which EDGEhack also writes (who owns it: to settle with EDGEquest). Fixed the same night, below |
| 2026-12-08, by Claude: the fixes | The view lists a project's quickhacks at once, named from the family key with a plain icon until the catalog is loaded, then lists them again; the texts file is asked of REDbridge in the background. Rows with the same name show their file names. Remove from Project and the Desk's Remove offer **Delete Permanently** when the Recycle Bin refuses. "A copy on the Desk stays" only with one there. Unit tests (191) and the smoke test pass. Steps 3, 9 and 10 to run again |
| 2026-12-08, by Claude: EDGEhack #4 | EDGEhack never writes an onscreens file or `.xl` listed in a project's `.edgequest/*.made.json`. Beside EDGEquest's texts it makes its own file (empty, from EDGEquest's) and an `.xl` of its own; its texts written into EDGEquest's file before are taken out at the next save or remove. Unit tests 196 (5 new in `test/textsFile.test.ts`) and the smoke test pass. Step 12 added, not run. Unverified in the game: that ArchiveXL loads the second `.xl`'s onscreens beside EDGEquest's |
| 2026-12-08, by script, EDGEweb's session, the trial window (f9f7c42, `npm run package`, unit tests 196; the same REDcode, REDbridge and scratch EDGEquest_Q2 copies) | **As expected** for steps 3, 9, 10 and 12 and both findings. Step 3: the row 0.5 s after Enter, with Overheat's icon (the catalog was already loaded, since Overheat is right-clicked from it); Shared files 2 at 0.8 s. Step 9: the rows read "new, from Overheat · by_hand.quickhack.json" and "… · edgequest_q2_project_view_test.quickhack.json"; with one deleted, the other dropped its file name. Step 10 on the subst drive: the second question with Delete Permanently and Cancel; Cancel removed nothing; Delete Permanently removed the document and the YAML, took the texts out, the view said the project has none, no error. Finding (a): a project with quickhacks lists them at the first read (about 3 s after a reload, 6 s after a cold start) with a plain icon, Overheat's icon about 14 s later; "no quickhacks yet" never showed. Finding (c): the Remove question no longer mentions the Desk. Step 12 on a fresh copy: the texts file is `source/archive/EDGEquest_Q2/edgehack/onscreens.en-us.json`, named by `source/resources/EDGEquest_Q2.edgehack.archive.xl`; EDGEquest's `onscreens.json` and `eq_test.archive.xl` kept their times and hashes through the clone and the removal; "EDGEhack added 4 files to the project". After a removal EDGEhack's own `.xl` and its now empty texts file stay, as the new quickhacks' script does: another quickhack may use them, and they do nothing empty. Not run: step 12's last sentence (texts the old build wrote into EDGEquest's file taken out at a save; the unit test covers it). Step 6's Look waits on the owner's answer on the night's page |
| 2026-12-08, by script, EDGEweb's session: step 12's last sentence (4efd410 installed alone for the old build's clone into a fresh EDGEquest_Q2 copy, then the f9f7c42 VSIX) | **As expected**: the old build's clone added "EDGEhack-edgequest_q2_project_view_test-Name" to EDGEquest's `onscreens.json` (976 to 1058 bytes); opening with f9f7c42 changed nothing; a save took it out again (976 bytes, the original hash, the six `eq_test_` keys) and wrote Name and Description into EDGEhack's own file, "EDGEhack added 2 files to the project" (its `.xl` and texts file); EDGEquest's `.xl` kept its time. **Found beside it:** Shared files did not list the new texts file after that save, nor after Refresh, until a window reload: the view had asked REDbridge once when the project opened (no file of EDGEhack's yet) and kept that answer. Fixed the same night: each listing asks again in the background and lists again when the answer changes. Unit tests 196 and the smoke test pass. That case to run again |
| 2026-12-08, by script, EDGEweb's session: that case again (3dab688, b0868a4 with docs; the installed copy checked byte for byte) | **As expected**: before the save Shared files 1; 0.8 s after Ctrl+S, with no Refresh and no reload, Shared files 2 with Texts (onscreens) as EDGEhack's own `onscreens.en-us.json`; EDGEquest's file back to its original hash. Every step has now run as expected on a fixed build: the test waits only on the owner's answer to step 6's Look |
| 2026-12-12, the owner, on EDGEweb's Overnight Results page: step 6's Look | **Passed.** To "After the folder icon, is a File Explorer window open on the tweaks folder, with the quickhack's .yaml file selected?" the owner answered: "Yes". The test has passed |

## Shared keys (#3)

Built 2026-11-22 for [#3](https://github.com/Edgemodders/EDGEhack/issues/3) (K4d), on EDGEwave's model ([EDGEwave #12](https://github.com/Edgemodders/EDGEwave/issues/12), the store's pilot): Generate's OpenAI key from REDcode's Keys, the store every EDGE tool shares. Its release is held until every K4d tool passes, then all go out with REDcode (the owner's rule of 2026-11-19).

Needs REDcode main with Keys (pull and `npm run build` in `REDcode/extensions/redcode`), REDbridge 0.18.0 (**REDcode: Update REDbridge**), and F5 > **Run EDGEhack with REDcode main**. Remove `OPENAI_API_KEY` from Windows' environment first, or it wins over the store. Every step uses the real store, `%APPDATA%\Edgemodders\keys`, which REDnode's in-game Keys view and EDGEmat share: if the store already has an OpenAI key (EDGEmat's or EDGEfab's), step 1 says so and keeps it.

Your everyday VS Code, with the released EDGEhack 0.1.2, keeps its own copy of the key until step 1 moves it; it then asks for the key once more there. That lasts only until both releases have the store.

| Step | Do | Expect |
|---|---|---|
| 1 | **Moved.** With the key EDGEhack 0.1.2 saved, start the F5 window | Once: "your OpenAI key is now in REDcode's Keys…" (or "REDcode's Keys already has an OpenAI key (ending …)"), with **Open REDcode's Keys**. The Keys view shows OpenAI set. Reload the window: no message |
| 2 | **Asked.** Open a quickhack, **Generate...** on its Wheel icon | REDcode asks whether EDGEhack may read your OpenAI key. **Allow**: it draws. Generate again: no question. The Keys view lists EDGEhack as a reader |
| 3 | **Changed.** In REDcode's Keys view, **Set Key** on OpenAI with a wrong key (one letter changed), then **Generate...** with no reload | OpenAI refuses the key, in words. Set the right key again, **Generate...**: it draws |
| 4 | **Cleared.** **EDGEhack: Clear the OpenAI Key...** | It says the key is shared in REDcode's Keys, with **Open REDcode's Keys**. There, **Remove Key** on OpenAI |
| 2b | Optional, **Don't Allow.** In REDcode's Keys view, **Forget Tool Permissions for Keys**; then **Generate...** and answer **Don't Allow** | Generate stops with "You chose Don't Allow… run Forget Tool Permissions for Keys in REDcode's Keys view", and no password box. Forget the permissions again, **Generate...**, **Allow**: it draws (REDcode f6c7cbf or later; an older one opens the password box) |
| 5 | **Generate...** | REDcode's password box. Cancel it: nothing is drawn. **EDGEhack: Set the OpenAI Key...**, paste the key | "saved in REDcode's Keys, for every EDGE tool"; the Keys view shows OpenAI set; **Generate...** draws |

EDGEhack's MCP server reads no key, so there is no MCP step. The smoke test covers a REDcode with no Keys (its stand-in has none): EDGEhack's own key, as in 0.1.2.

| Run | Result |
|---|---|
| 2026-11-22, by Claude | Type check, build, 187 unit tests (5 new: the key store's client against a stand-in REDbridge, copied from EDGEwave's) and the smoke test all pass; no PowerShell or decryption in `dist/extension.js` |
| 2026-11-22, by Claude, with REDcode's `keys.status` | 188 unit tests (`noKeyReason`: a no, a dismissed question over a set key, no key, an unreadable key) and the smoke test pass (its first run timed out opening a quickhack, the rerun passed); no PowerShell or decryption in the bundle |
| 2026-11-22, by the owner, dev PC, F5 with REDcode main (f6c7cbf) and REDbridge 0.18.0 | **Pass**: steps 1 to 5. Step 1's message showed once the F5 window was used (the owner's everyday window, with the released EDGEhack 0.1.2 and REDcode 0.10.15, has no store, so it showed none, as it should). Step 3's first run showed OpenAI's refusal at the top of the page, out of sight; the owner asked for it in the Generate box, built in a813493 (under the words, above Generate), and step 3 passed again with it |
| 2026-11-22, by the owner, the same session | Step 2b (Don't Allow, with `keys.status`): **pass**. Generate stopped with the message in its box and no password box; after Forget Tool Permissions for Keys and Allow, it drew |

## 0.1.1 The key in VS Code's secret storage

EDGEhack 0.1.1 (F5), on the dev PC: the OpenAI key for Generate kept in VS Code's own secret storage, after the Marketplace refused 0.1.0 with the shared key store inside.

| Step | Do | Expect |
|---|---|---|
| 1 | **EDGEhack: Clear the OpenAI Key...**, then **Clear It** | "the OpenAI API key is cleared" |
| 2 | **Generate...** on a quickhack's Wheel icon | It asks for the key, saying it is kept in VS Code's secret storage, for EDGEhack only; it draws with it |
| 3 | Close the development host, F5 again, **Generate...** | It does not ask again |
| 4 | **Clear the OpenAI Key...**, then **Generate...** | It asks again; Esc draws nothing |

| Run | Result |
|---|---|
| 2026-11-11, by the owner, dev PC | **Pass, all 4 steps** |

## H6.1 The last game check

EDGEhack 0.0.31 (F5), REDnode 0.63.0, REDagent 0.4.3, game 2.5, on the dev PC: H5.0's two fixes in the game.

| Step | Do | Expect |
|---|---|---|
| 1 | Load a save, open REDagent | Its window opens |
| 2 | "Make a new quickhack from Short Circuit called Agent Spark, with 1 less RAM on every tier, 2 more seconds of upload on the Rare tier, and a feature line saying it arcs to drones." | It asks once for `hack_new`, then **once** for all the changes (one `hack_edit`). Agent Spark is on the Desk |
| 3 | "Try Agent Spark live and give me its Rare tier." | It asks first; its answer says the name shows as a text key (LocKey#...) until Pack and Play and a game restart |
| 4 | "Stop trying it." | It asks first, and the game is put back |
| 5 | In VS Code, open Agent Spark from the Desk view and press **Try Live** | The page's status says the same about the text key |

| Run | Result |
|---|---|
| 2026-11-11, by the owner, dev PC | **Pass, all 5 steps** |

## H5 Library

EDGEhack 0.0.31 (F5), on the dev PC, with REDcode's project EDGEhack_Test1 open. The game stays closed until step 10. If you already have an EDGE Library from another tool, EDGEhack uses it and does not ask where.

| Step | Do | Expect |
|---|---|---|
| 1 | In the Desk view, hover a quickhack (Desk Spark, or any) and press the **Add to Library** icon | The first time: "Where should the EDGE Library go?", offering `Documents\EDGE Library`. Pick it. A second list opens at once: the folder picker |
| 2 | In that folder picker ("Add to Library: Desk Spark: which folder?"), **New Folder...** (its last row), type `Quickhacks/Electric` | "Desk Spark is in the EDGE Library, in Quickhacks/Electric", with Reveal. The Library view shows Quickhacks › Electric › Desk Spark, "v1" |
| 3 | In the Library view, click Desk Spark, change a RAM, save | The page says it is in the EDGE Library and offers Add to Project, not Pack and Play; after the save, "Saved in the EDGE Library, version 2"; the row says v2 |
| 4 | On its row, **Add to Project** | It opens as `edgehack_test1_desk_spark` in the project, with its mod files written. `source\library.json` in the project has an entry with `by: "edgehack"` and `version: 2` |
| 5 | Back in the Library's copy, change another number and save | Version 3. In the Desk view's Project group, Desk Spark says "newer in the Library (v3)" |
| 6 | On that Project row, **Refresh from Library** | It asks first; the project's copy takes version 3, the mark goes |
| 7 | On a Project row that was never in the Library (Static Bloom), right-click, **Add to Library**, pick a folder | It is in the Library, named without the mod's name (`static_bloom.quickhack.asset`) |
| 8 | On Desk Spark in the Library view, **Copy to the Desk**, then on the Desk's Desk Spark **Add to Library** | Copy to the Desk asks before replacing the Desk's; Add to Library then asks to replace the Library's copy, keeps it where it is, and raises its version |
| 9 | On a Library row, **Remove from Library** | It asks, then the item goes to the Recycle Bin; the project's copy stays |
| 10 | Optional: with the project packed (Pack and Play), the refreshed Desk Spark in the game | It has version 3's numbers |

| Run | Result |
|---|---|
| 2026-11-11, by the owner, dev PC, EDGEhack 0.0.31 (F5), REDcode's EDGEhack_Test1 | **Pass, all 10 steps.** At the first try of step 1, the folder picker opened at once where the Library's place question was, and the click that answered the question chose its top row, so the quickhack went to the Library's top folder with no folder asked: the picker now ignores what comes in its first half second, highlights no row the first time, and its title asks "which folder?". The steps now say a second list follows the question |

## H4.5 The MCP server

EDGEhack 0.0.30, on the dev PC. Claude Code makes and changes a quickhack through EDGEhack's server, in the project EDGEhack_Test1 (`E:\Modding\Cyberpunk 2077\EDGEhack_Test1`). The game can stay closed. Ask Claude Code in your own words; the words below are examples.

| Step | Do | Expect |
|---|---|---|
| 1 | In VS Code, F5 (**Run EDGEhack**) or the installed 0.0.30. In the Desk view's **...** menu, **Connect an Assistant (MCP)...**, then **Connect Claude Code** | "EDGEhack is connected to Claude Code" |
| 2 | In a terminal in `E:\Modding\Cyberpunk 2077\EDGEhack_Test1`, start a new Claude Code session and type `/mcp` | `edgehack` is connected, with 8 tools |
| 3 | "Find Overheat and tell me its Rare tier's RAM and upload." | It answers without asking you first (the first call takes about 15 s while the game's TweakDB loads) |
| 4 | "Make a new quickhack from Overheat called Static Bloom, with 2 more RAM on every tier and Contagion's poison added." | Claude Code asks before each change (`hack_new`, then `hack_edit`). `source\raw\edgehack\edgehack_test1_static_bloom.quickhack.json` is in the project; opened in VS Code, EDGEhack's editor shows the RAM and the added poison |
| 5 | "Give Static Bloom an on-land script: when the target is below half health, 30 more damage." | It asks first (`hack_script`). The script is in `source\resources\red4ext\plugins\REDnode\apps\edgehack_test1\`, and the editor's Scripts section names it |
| 6 | "Pack the project." | It asks first (`hack_pack`). The project's `packed` folder has the archive and `r6\tweaks` |
| 7 | In a terminal in any folder with no project, start Claude Code: "Make a quickhack from Short Circuit called Desk Spark." | It goes on EDGEhack's Desk: the Desk view lists Desk Spark |
| 8 | Optional, with the game and REDnode 0.62.1 running: "Try Static Bloom live and give me its Rare tier." | It asks first (`hack_try`); the game asks you to allow EDGEhack (F10); the Rare tier is in V's backpack. "Stop trying it" puts the game back |

Before the hand test, by script (the session's scratchpad `h45/mcp-e2e.ts`, bundled with esbuild and run with Node): the MCP SDK's own client starts the built server over stdio, with a scratch WolvenKit project and `EDGEHACK_DESK` set to a scratch Desk.

| Run | Result |
|---|---|
| 2026-11-11, by Claude, dev PC, game 2.5, EDGEhack 0.0.30's server | **Pass, all 33 checks.** Eight tools, the five that change something with the ask flag and the three reads read-only; the catalog in 12.5 s (85 game quickhacks); Overheat's 6 tiers; 33 poison effects and Contagion's own; a new quickhack in the project with its files in 122 ms, the same name refused in words; four changes in one call (RAM +2 on every tier, a description, Contagion's poison as a1, a feature line), with EDGEhack's notes; a tier that is not there refused, listing the tiers, with nothing saved; a canUse stub, then a whole source with onLand, and the mod's REDnode package; a source without the function refused; a change document for Short Circuit with its cooldown; a Desk quickhack edited with no mod files, its script refused, added to the project, and a second add asking before it replaces; the project packed (the archive and 9 resources); Try Live with no game says "Start the game with REDnode (0.62.0 or later) to try it live." The smoke test passed its 135 checks with the server installed at start |
| 2026-11-11, by the owner, dev PC, EDGEhack 0.0.30 from F5, Claude Code's VS Code extension | **Pass, steps 1 to 7.** The first try at step 2 showed no `edgehack`: Connect Claude Code had not been run in that window, and the log showed VS Code refusing the server for its own agents, since `package.json` did not declare the provider (fixed the same day, with a unit test). After a fresh F5 and Connect Claude Code, a new session listed `edgehack`, and every step went as written. Step 8, Try Live, was left for later: it will come up in use |
| 2026-12-04, by the owner, dev PC, game 2.5, REDnode 0.86.0, EDGEhack 0.1.3 | **Step 8 passed**, as the owner reported. **H4.5 passes, all 8 steps** |

## H4.4 The core outside VS Code

No hand test: H4.4 changes nothing a modder sees (design, "H4.4 built"). Three checks:

1. `npm test`: the core over the fixture's records (read once, again after Refresh, a missing family tried again), the save path into a scratch project, EDGEhack's REDbridge client against a stand-in bridge run by Node (frames split across reads, text beyond ASCII, calls at once, a bridge that ends, one that is not there), REDnode's shared bridge against a stand-in server, finding REDbridge, .NET and the game in scratch folders, and a walk of every import from the core's files, which must reach no `vscode`.
2. `npm run smoke`, with `EH_BRIDGE` naming REDbridge 0.12.0 or later: the extension in real VS Code, now over the core.
3. A script outside VS Code (the session's scratchpad `h44/e2e.ts`, bundled with esbuild and run with Node): the core over EDGEhack's own REDbridge on the real game, with no REDcode. It finds REDbridge and the game itself, reads the catalog and Overheat, lists and cuts an icon, and saves a RAM change into a scratch project.

| Run | Result |
|---|---|
| 2026-11-11, by Claude, dev PC, game 2.5 | **Pass.** 162 unit tests (22 new). The smoke test: every one of its 135 checks. The script: REDbridge 0.12.1 found from REDcode's setting, the game from REDcode's setting, the machine's .NET; the catalog in 14.4 s (TweakDB's first load: 18 families, 63 device and 4 vehicle hacks), Overheat's 6 tiers in 124 ms, 27 item icons and one cut to a PNG, and the change saved as `source\resources\r6\tweaks\E2E\e2e_overheat.yaml` with its name in the onscreens file |

## H4 live names spike

REDnode 0.62.2, then 0.62.3, with the app **EDGEhack live names spike** (`Projects/EDGEhack_H4_names_spike`): can a name written in EDGEhack show in the running game without packing? Its buttons: **1 Table** (the text tables REDnode kept), **2 Rename Overheat** (its key `LocKey#27962`), **3 New key** (`EDGEhack-spike-Name`, with Overheat (Rare)'s name pointed at it), **4 Change it**, **TweakXL reload**, **5 Put back**. Each one logs what the game's own lookup gives.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, dev PC, REDnode 0.62.2 | The plugin kept only the last of the four tables the game loads (10,276 entries); Overheat's key was not in it, and the new key added there was not found. Nothing changed in the inventory |
| 2026-11-11, by the owner, dev PC, REDnode 0.62.3 (every table kept) | **No.** Overheat's entry in the base table (62,375 entries) changed, and the new key was added there, but the game's lookup still gave "Overheat" and nothing for the new key; the inventory did not change, nor after TweakXL's reload. The game looks names up in an index it builds at load. Parked (design, "Live names spike") |

## H4.3 Try Live

EDGEhack 0.0.29 in VS Code, REDnode 0.62.1 in the game, on the dev PC. Try Live sends a quickhack's changes to the running game with no packing; Stop puts them back. Use **Gen Test** in EDGEhack_Test1 (a new quickhack). **Quickhack test** off.

| Step | Do | Expect |
|---|---|---|
| 1 | Start the game, load a save. In VS Code open **Gen Test**, pick the **Rare** tier at the top, and set its **RAM cost** to 2 | |
| 2 | **Try Live** (beside Pack and Play) | The game shows the **Editor request** window for EDGEhack, "For: Gen Test": F10, **Allow**. The page says "Trying it live: … changes in the game, and the Rare tier in V's backpack"; the button reads **Try Again** and **Stop** shows |
| 3 | In the game, put Gen Test (Rare) in the cyberdeck and scan an enemy | Gen Test on the wheel, costing 2 RAM. Upload it: it burns as Overheat does |
| 4 | In VS Code set Rare's RAM to 5, Ctrl+S | The page says it is trying it live again (no Allow this time). Scan: 5 RAM |
| 5 | **Add a line** in Feature lines, `Live line test`, Ctrl+S | Gen Test (Rare)'s tooltip in the inventory shows the line |
| 6 | **Add Effect…**, **Status Effects**, pick a poison (Contagion's), Ctrl+S. Upload Gen Test | Burning and poisoned |
| 7 | Change its **Name** to `Live Name`, Ctrl+S, and look at it in the inventory | Note what the name shows: the page warns that names written in EDGEhack show only after Pack and Play |
| 8 | **Stop** | The page says how many records went back; the button reads **Try Live** again. In the game, take Gen Test out of the cyberdeck and back: it has its last packed numbers (or is gone from the wheel if it was never packed) |

Then undo the test changes in VS Code (Ctrl+Z or set them back) and quit the game without saving. Say what differed.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, dev PC, EDGEhack 0.0.29, REDnode 0.62.1, with **Icon Test** (a new quickhack from Overheat) in place of Gen Test | **Pass**, steps 1 to 6 and 8: Allow once, the Rare tier given, its RAM at 2 then 5 after a save, a feature line in the tooltip, a poison added, and Stop put it back. Step 7: the name stayed as last packed, the known limit (a name is a key in the mod's onscreens file, which arrives with the archive); a live name is a later spike (Codeware's localization providers, or REDswap with the onscreens file) |


## H3d Feature lines

EDGEhack 0.0.28, in VS Code, then in the game (REDnode is not needed for this one). Feature lines are bullets of your own in a quickhack item's tooltip, after the game's, from a tier up. Use Spike Prime in EDGEhack_Tests, or any new quickhack.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.28.vsix` and reload (or F5 at 0.0.28). Open **Spike Prime**, look at **Texts** | Under the wheel text, **Feature lines**: the game's own lines of the top tier, dimmed, then **Add a line** |
| 2 | **Add a line**, type `Extra damage on the wounded`, click away | A box appears with the cursor in it, and a tier list beside it saying **Common and up** |
| 3 | **Add a line** again, type `People only`, set its tier to **Epic and up** | Two lines |
| 4 | Ctrl+S, then **Pack and Play** (game closed) | The status line says it saved. In the project's YAML (`source/resources/r6/tweaks/…`), records `…Line1_UI` and `…Line2_UI` with your texts |
| 5 | Start the game, load a save. Look at Spike Prime (Legendary++) in the inventory | Its tooltip shows the game's lines, then **Extra damage on the wounded** and **People only** |
| 6 | Switch on **Console**, run Spike Prime's **Get it** line for the Common tier, and look at that one's tooltip | Only **Extra damage on the wounded**: People only starts at Epic |
| 7 | Scan an enemy with Spike Prime in the cyberdeck, and look at its **Hacking** tab | Note whether the lines show there too (they may not: that list comes from elsewhere) |
| 8 | Quit. Back in VS Code, **Remove** the People only line, Ctrl+S, **Pack and Play**, and look at Spike Prime (Legendary++) again in the game | Only Extra damage on the wounded |

Then say what differed, and how the lines look beside the game's.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, on the dev PC, EDGEhack 0.0.28 with REDnode 0.61.2 deployed, project EDGEhack_Test1 | **Pass**, all 8 steps: the lines showed after the game's on the Legendary++ tier, only the Common-and-up line on the Common tier, and a removed line was gone after the next Pack and Play |


## H4.1 Try Live spike

REDnode 0.61.1 and TweakXL in the game, no EDGEhack change. The app **EDGEhack Try Live spike** changes the game's Overheat (Rare) in the running game and tries the ways to make it show ([design, "H4 Try Live and MCP: plan"](design.html#h4-try-live-and-mcp-plan)). Its source is in `E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H4_spike`; unzip the spike's zip over the game folder (it adds `red4ext\plugins\REDnode\apps\edgehack-try-spike`). **Use a save you can lose, and do not save after step 8**: the new quickhack's records exist only until the game closes.

| Step | Do | Expect, and what to note |
|---|---|---|
| 1 | Load a save. In REDnode's launcher (F10), switch on **Console** and **EDGEhack Try Live spike**, and switch **Quickhack test** off (its scan check is on Overheat). The spike uses the game's own Overheat (Rare), not a mod's quickhack. If V has no Overheat (Rare), in the Console `await game.player.addItem("Items.OverheatLvl2Program")`, and put it in the cyberdeck. F10, scan an enemy | The spike's window opens. **Note Overheat's RAM cost on the wheel** |
| 2 | **RAM +**. F10, scan a new enemy | Note: is Overheat's RAM cost higher now (it should be by two tier increases)? |
| 3 | If not: **Refresh list**, scan again | Note: higher now? |
| 4 | If still not: take Overheat out of the cyberdeck and put it back, scan again | Note: higher now? |
| 5 | **Poison**, then **Refresh list**. Upload Overheat on an enemy | Note: burning and poisoned (Contagion's green poison), or only burning? |
| 6 | **Name**, then open the inventory | Note: is Overheat (Rare) called Short Circuit now? |
| 6b | **Line**, then look at Overheat (Rare)'s tooltip in the inventory | Note: is there a new bullet line, "Spike line: a bullet of our own, from EDGEhack"? With an icon? (For H3d, the feature lines you proposed) |
| 7 | **TweakXL reload** | The spike's log says what TweakXL answered, or why it failed: read it out |
| 8 | **New**, then **Give it**. Open the backpack, put the new "Short Circuit" (Rare) in the cyberdeck, scan an enemy, upload it | Note: is it in the backpack, does it go in the deck, does its hack show on the wheel (likely called Overheat, with a lower RAM cost), and does it burn? |
| 9 | **Read** | A log line with the costs, effects and name as TweakDB has them |
| 10 | In the launcher, switch **EDGEhack Try Live spike** off. Take Overheat (Rare) out of the cyberdeck and put it back, scan an enemy, open the inventory | Note: RAM cost back to step 1's, name back to Overheat? |

Then quit the game without saving and say what you noted. I read REDnode's logs.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, on the laptop, REDnode 0.61.1 | **Partly run, steps 1 to 8.** Step 2: the RAM cost went up on the next scan with nothing else, so a change to an equipped hack's action shows at once. Step 5: burning and poisoned (after **Refresh list**), so an added effect works live. Step 7: TweakXL's reload is callable through REDnode, answered nothing (it returns nothing) in 1.9 s (whether it re-read the tweaks is unverified). Steps 6 and 8 failed: REDnode's `tweakdb.set` could not write a text key (`displayName`, a `gamedataLocKeyWrapper`: "cannot be set from JSON yet"), so the name stayed Overheat and New stopped after its clones. **REDnode 0.61.2 takes text keys**; steps 6, 6b and 8 to 10 again with it |
| 2026-11-11, by the owner, on the laptop, REDnode 0.61.2, a new session | **Pass**, steps 6, 6b and 8 to 10. The rename showed in the inventory at once (Short Circuit). **Line**: the bullet line of our own showed in Overheat (Rare)'s tooltip, from plain text with no LocKey (whether it had an icon was not reported). **New** and **Give it**: the quickhack made live was in the backpack, went in the cyberdeck, showed on the wheel with the lower RAM cost and burned. **Read**: costs 2, completion effects 6, name "LocKey#27968" (13 ms): the new session had none of the first run's changes, as TweakDB is rebuilt each start. After the spike was switched off, the made items disassembled and Overheat (Rare) put back, its RAM and name were the game's again |


## H3c.4 Together

EDGEhack 0.0.27 and REDnode 0.61.1 (the update zip from REDnode's quickhack test), in VS Code, then in the game. Gen Test gets both functions: disabled on anything but a person, and extra damage when it lands on someone below half health. This also settles whether Pack and Play installs the mod's REDnode package. Steps 1 to 3 check 0.0.27's two fixes from H3c.3.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.27.vsix` and reload (or F5 at 0.0.27). Open **Gen Test**. If its Scripts section shows a file from H3c.3, **Open** it; otherwise **Add** on Scan check | The script opens in one tab beside the page |
| 2 | **Add** on On land (or **Open** if it is there) | The same tab shows `onLand`: no second tab |
| 3 | Make the file read as below, save it. Type `People only` in **A disabled hack says**, then Ctrl+S on the page | The page shows **Open** on both rows. The status line ends "…, and the mod's REDnode package." |
| 4 | With the game closed, **Pack and Play** | The game folder has `red4ext\plugins\REDnode\apps\edgehack_test1\` with `main.mjs`, `rednode-app.json`, `quickhacks.d.ts` and the script. If not, say what is there |
| 5 | Start the game and load a save. In REDnode's launcher (F10), find the mod's package, **EDGEhack_Test1 quickhacks** (the project's mod name, then "quickhacks"), in the Mod Manager and switch it on; switch on **Console** too. Run Gen Test's **Get it** line for the Epic tier in the Console, and put Gen Test in the cyberdeck | The Mod log has no error from it |
| 6 | F10 to close the overlay, scan a person | Gen Test shows "Checking..." for about a second, then usable |
| 7 | Scan a drone, a robot or a turret, if one is handy | Gen Test disabled, with "People only" |
| 8 | Upload Gen Test on a person at full health | It works as Overheat does. The Mod log says "Gen Test landed on a person at 100% health (tier 4)" |
| 9 | Upload it on a person below half health (shoot them first) | The Mod log adds "Extra damage: below half health", and they take a big extra hit or die |

The script for step 3:

```js
export function canUse(target, hack) {
  return target.isHuman;
}

export async function onLand(target, hack) {
  console.log(`Gen Test landed on a person at ${Math.round(target.healthPercent)}% health (tier ${hack.tier})`);
  if (target.healthPercent < 50) {
    await target.damage(50 * hack.tier);
    console.log("Extra damage: below half health");
  }
}
```

Keep the JSDoc lines above each function if you like; they give the completion.

Then quit the game and say what differed. I read REDnode's logs.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, on the laptop, EDGEhack 0.0.27 with REDnode 0.61.1, project EDGEhack_Tests, its new quickhack Spike Prime (Legendary++) in place of Gen Test | **Pass**, all steps. Pack and Play installed the package (`edgehack_tests`), REDnode ran it: "landed on a person at 49% health (tier 6)", then "Extra damage: below half health" in the Mod log (the line says Gen Test because the step's script names it). Tier 6 is right for Legendary++, so a new quickhack's tiers come through. REDnode's own Quickhack test was on beside it, defining the game's Overheat: no clash, since a new quickhack has hacks of its own. Seen during the run: the quickhack's tab kept its dirty dot after one Ctrl+S (the save itself was logged); the owner's checks afterwards (Ctrl+S again, close and reopen) found it saving normally, so it is not reproduced. Likely an unsaved state kept over the update's reload (unverified) |

## H3c.3 Scripts

EDGEhack 0.0.26, in VS Code (the game comes in H3c.4). The Scripts section gives a quickhack its own logic: a scan check (`canUse`) and an on-land function (`onLand`), in a JavaScript file of yours that REDnode 0.61.1 or later runs in the game ([REDnode's Quickhack functions](https://edgemodders.github.io/REDnode/quickhacks.html)). Use the Gen Test quickhack from H3b.3, or any quickhack in EDGEhack_Test1.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.26.vsix` and reload (or F5 in the repo at 0.0.26). Open **Gen Test** in EDGEhack_Test1, scroll to **Scripts** | Two rows, **Scan check** `canUse` and **On land** `onLand`, each with **Add**, and a note that it needs REDnode 0.61.1 in the game |
| 2 | **Add** on Scan check | A file opens beside the page, `source/resources/red4ext/plugins/REDnode/apps/edgehack_test1/<the quickhack's id>.mjs`, with a header saying it is yours and `canUse` returning true. The row now says **Open**, and **A disabled hack says** shows under the rows |
| 3 | Back on the quickhack's page, Ctrl+S | The status line ends "…, and the mod's REDnode package." The same folder now has `main.mjs`, `rednode-app.json` and `quickhacks.d.ts`. `main.mjs` names Gen Test's own items (`Items.EDGEhack_…`), lowest tier first |
| 4 | In the script, type `target.` inside `canUse` | Completion lists `isHuman`, `healthPercent`, `damage` and the rest, with their notes |
| 5 | Change `return true;` to `return target.isHuman;`, save the script. Then **Add** on On land | `onLand` is added at the end of the same file; your change to `canUse` is still there |
| 6 | Type `People only` into **A disabled hack says**, click away, Ctrl+S on the page | `main.mjs` has `disabledText: "People only"` |
| 7 | In the script, delete the whole `canUse` function and save the script | The page's Scan check row shows **Add** again |
| 8 | **Remove** (beside the file name), then Ctrl+S on the page | The status line says the file stays. `main.mjs`, `rednode-app.json` and `quickhacks.d.ts` are gone; the script file is still there |
| 9 | Open a quickhack on the Desk, scroll to Scripts | "On the Desk: add it to a project first." and no buttons |

Then say what differed, and anything on the page you would change.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, on the laptop, EDGEhack 0.0.26 | Pass, all 9 steps. Two fixes in 0.0.27: after **Remove** the section did not redraw until the page was left and come back to (the page skipped redraws while anything in the section had focus, and the button keeps it; now only the text box stops it, and the smoke test focuses the button and checks the redraw); **Add** on On land opened a second tab of the script beside the first (now the tab the script has is used, and with unsaved changes there the function goes into that editor rather than under it on disk). Both checked again in H3c.4's steps 1 and 2 |


## H3b.3 Generate: progress notification

EDGEhack 0.0.25, asked for by the owner after H3b.3's run (2026-11-11): a generation shows in a progress notification with **Cancel**, so a modder who goes to another tab sees it end or stops it there. Two paid images in all (step 1 and step 4); steps 2 and 3 cancel before an image is charged only if OpenAI has not finished it.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.25.vsix` and reload (or F5 in the repo at 0.0.25). Open **Gen Test**, **Generate All...**, type any words, **Generate** | A notification at the bottom right: "EDGEhack: generating Gen Test's icons", with "Item (1 of 3): one paid image, up to a minute…", a bar that moves, and **Cancel**. The message moves on to Wheel (2 of 3) and Status (3 of 3), and the notification closes when the three results show |
| 2 | Item: **Generate...**, **Generate**, then click another file's tab so the page is out of sight. Press **Cancel** on the notification | The notification closes. Back on the page, the status line says "Cancelled." and no result shows |
| 3 | Item: **Generate...**, **Generate**, then **Cancel** on the page itself | The notification closes too |
| 4 | Item: **Generate...**, **Generate**, then click another file's tab and wait | When the picture is ready, a notification says "EDGEhack: Gen Test's Item icon is ready. Keep the ones you like." with **Show**. **Show** brings the page back, with the result there |

Then say what differed.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, on the laptop, EDGEhack 0.0.25 | Pass, all 4 steps |

## H3b.3 Generate

EDGEhack 0.0.24 (0.0.22 renamed the icons' **Game's** button to **Original**; 0.0.23 draws the Item as a flat cyan glyph on a frame; 0.0.24 takes the frame from the game's own card of the quickhack, with its glyph taken out, since 0.0.23's frame was narrower than the game's) with REDcode 0.10.8 (released on 2026-11-10; REDcode's test build from H3b.2 works too). Then in the game. Each Generate is a paid image on your OpenAI account (Generate All is three). You judge the looks: the prompts are fixed in `src/iconPrompts.ts` and get tuned from what you see.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.24.vsix` and reload (or press F5 in the repo at 0.0.24). Open EDGEhack_Test1 in REDcode, **Clone and Modify** Overheat as **Gen Test** | Each icon has **Generate...**, and **Generate All...** is under the three icons |
| 2 | Wheel: **Generate...**. Type `a skull made of static`, then open **Show the Prompt** | A panel titled "Generate the Wheel icon" says it is one paid image. The prompt shown holds your words and changes as you type |
| 3 | Press **Generate** | With no OpenAI key in the EDGE tools' shared store, VS Code asks for it once in a password box (it is then in REDnode's Keys too). Within about a minute a result shows: **Shown now** (the game's wheel icon) beside **Generated**, both at 64 x 64, the glyph white on nothing |
| 4 | **Try Again** | Another picture replaces it |
| 5 | **Keep** | The Wheel icon shows it; the status line says "Wheel icon kept. Save to write it into the mod." |
| 6 | **Generate All...**, type words of your own, **Generate** | The Item comes first, then the Wheel and Status, each beside the icon shown now. The Item is the game's own card for this quickhack (gold pins on top, the label at the bottom, the same shape as **Shown now**) with its glyph gone and yours on its screen, flat in one cyan (`#50cdd2`), with no lighting or shading, and nothing over the border. The Wheel and Status show the same glyph |
| 7 | Look at each at its real size against the game's | Say what is off in each look (the card, the line art, the silhouette), with a screenshot: this tunes the prompts |
| 8 | **Keep All**, then Ctrl+S | The three icons show the generated pictures; the save names the texture and atlas as in H3b.2, no error |
| 9 | Item: **Generate...**, **Generate**, then **Cancel** while it runs | The status line says "Cancelled." and no result shows |
| 10 | Pack and Play, start the game, load a save. Switch on **Console** in REDnode's launcher and run the line **Get it** shows on Gen Test's page for the Epic tier. Look at Gen Test in the inventory, on the quickhack wheel, and on a hacked enemy | The generated item card, wheel glyph and status symbol show where the game's do |

Then say what differed, with screenshots of the generated icons you would change.

| Run | Result |
|---|---|
| 2026-11-11, by the owner, on the laptop (F5 from the repo), EDGEhack 0.0.24 | Pass, all 10 steps. During the run: the button **Game's** became **Original** (0.0.22); the Item became a flat `#50cdd2` glyph on a frame (0.0.23); the owner's frame (`images/quickhack.png`) was narrower than the game's card (76 against 90 pixels wide, measured from a screenshot), so 0.0.24 draws the glyph on the game's own card read from the player's game, emptied of its glyph, and the frame image left the repo. Asked for after the run: a progress notification with Cancel (0.0.25, its own test above) |


## H3.7c Remove from Project

EDGEhack 0.0.20, in VS Code only, asked for by the owner on 2026-11-10: a trash can on each quickhack of the Desk view's Project group. Keep the REDcode test build from H3b.2 installed.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.20.vsix` and reload. In the Desk view, hover a quickhack in **Project: EDGEhack_Test1** | A trash can at the right of its row; its tooltip says **Remove from Project...** |
| 2 | Press it on **Icon Test** (from H3b.2) | A dialog lists what goes to the Recycle Bin: its document, its `.icons` folder, its YAML, and its icons' texture and atlas. It says its texts leave the onscreens file and a Desk copy stays |
| 3 | Press **Cancel** | Nothing changes |
| 4 | Press the trash can again and **Remove from Project** | Icon Test leaves the Project group (in the Quickhacks view too), its tab closes if open, and the files are in the Recycle Bin |
| 5 | Open the project's onscreens file in REDcode (source/archive, `localization/en-us.json`) | No `EDGEhack-edgehack_test1_icon_test-` entries; the other quickhacks' entries are there |
| 6 | Hover a quickhack on the Desk itself (not in the Project group) | Its trash can still says **Remove from the Desk...** |

Then say what differed.

| Run | Result |
|---|---|
| 2026-11-10, EDGEhack 0.0.20, dev PC | **Pass**, all 6 steps |

## H3b.2 Upload

EDGEhack 0.0.19 with REDcode 0.10.8 (a build from REDcode's main until it is released: it has REDcode #25, the texture setup on import). Then in the game. Have three pictures ready, PNG or JPG: any picture for the item, and two white symbols on black for the wheel and the status icon.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.19.vsix`, and REDcode's test build over the store's: `code --install-extension "E:\Modding\Cyberpunk 2077\REDcode\dist\redcode-cyberpunk-main-e9b5e7b.vsix" --force` (its version still reads 0.10.7). Run **Developer: Reload Window**, open EDGEhack_Test1 in REDcode. **Clone and Modify** Overheat as **Icon Test** | Its page has three icons: Item, Wheel and Status, each with Upload; Wheel and Status have **Black is see-through** |
| 2 | Item: **Upload...** your item picture | It shows in the Item box, fitted inside 99 x 128 without stretching |
| 3 | Wheel: tick **Black is see-through**, then **Upload...** a white symbol on black | It shows as the white symbol with no black around it |
| 4 | Status: the same with the other white symbol | The same |
| 5 | Ctrl+S | A message names three files added: `edgehack/icons/<id>.png` in source/raw, and the `.xbm` and `.inkatlas` in source/archive. No error on the page |
| 6 | Pack and Play, start the game, load a save. Switch on **Console** in REDnode's launcher and run the line **Get it** shows on Icon Test's page for the Epic tier (`await game.player.addItem("Items.EDGEhack_...")`) | V has Icon Test |
| 7 | Hover Icon Test in the inventory's quickhacks, then find it in the crafting menu | Your item picture on its card, at the game's size |
| 8 | Scan an enemy, upload Icon Test | Your wheel symbol on its wheel entry; your status symbol on the enemy where the game shows Overheat's burning icon. Overheat itself, if V has it, keeps the game's icons |
| 9 | Quit. Back in VS Code, press **Original** under Status, then Ctrl+S | The status icon goes back to the game's; the texture keeps the other two |
| 10 | In the EDGEhack side bar, hover the **Desk** view's title and press its **+** (**Clone and Modify on the Desk...**). Pick a quickhack and give it a name. On its page, upload an item picture and press Ctrl+S. Then right-click it in the Desk view, **Duplicate...**, and on the original's page press **Add to Project** | The copy and the project's document both show the same item picture |

Then say what differed, with a screenshot of any icon that looks wrong.

| Run | Result |
|---|---|
| 2026-11-10, EDGEhack 0.0.19, REDcode main e9b5e7b, dev PC, game 2.5 | **Pass**, all 10 steps: the first real call of REDcode's `importFile` with `texture` from EDGEhack |

## H3b.1 Own icons spike

In the game, no EDGEhack needed. The files are in `E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H3b_spike\out`: Claude copies them into the game folder with your OK (`archive\pc\mod\EDGEhack_H3b_spike.archive` and `r6\tweaks\EDGEhack_H3b_spike.yaml`). They give the game's own **Overheat** our test icons: a cyan bolt in a ring on a dark card with gold pins (item), a white bolt in a ring (wheel), a solid white bolt (status).

| Step | Do | Expect |
|---|---|---|
| 1 | Load a save. If V has no Overheat, switch on **Console** in REDnode's launcher and run `await game.player.addItem('Items.OverheatLvl3Program')` | |
| 2 | Open the inventory, then the cyberdeck's quickhacks, and hover Overheat | The card with the cyan bolt, at the size of the other quickhacks' cards, not stretched or cut |
| 3 | Open the crafting menu's quickhack tab and find Overheat | The same card |
| 4 | Scan an enemy and look at the quickhack wheel | Overheat's entry shows the white bolt in a ring, the size of the others |
| 5 | Upload Overheat on the enemy | Say what shows where the game showed its burning icon on the enemy: the solid white bolt, the game's icon, or nothing |
| 6 | Quit the game | Claude removes the two files after, so Overheat is the game's again |

Then say what differed, with a screenshot of any icon that looks wrong.

| Run | Result |
|---|---|
| 2026-11-10, dev PC, game 2.5 | **Pass**, steps 1 to 6, with EDGEhack_Test1 switched off in EDGEdeck (its own Overheat change won over the spike's icons at first). The spike's files went to the Recycle Bin after |


## H3.7b Desk icons

EDGEhack 0.0.18, in VS Code only, asked for after H3.7's run: a trash can on each Desk entry, and Add to Project with the new-file icon EDGEfab's Desk uses (0.0.17 had a drawn project board with a plus; the owner chose EDGEfab's as cleaner).

| Step | Do | Expect |
|---|---|---|
| 1 | Install `edgehack-0.0.18.vsix` and reload VS Code. Hover a quickhack on the Desk | Two icons at the right of its row: Add to Project (a page with a plus, as on EDGEfab's Desk), then a trash can, rightmost |
| 2 | Hover the trash can | Its tooltip says **Remove from the Desk...** |
| 3 | Press it, then **Cancel** | It asks first; Cancel leaves the entry |
| 4 | Press it again and confirm | The entry leaves the Desk, its tab closes if open, and it is in the Recycle Bin |
| 5 | Hover an entry of the **Project** group | No trash can on project entries |

| Run | Result |
|---|---|
| 2026-11-10, EDGEhack 0.0.18 | **Pass**, all 5 steps |


## H3.7 Desk

EDGEhack 0.0.16, in VS Code only. The Desk: quickhacks outside any project. Keep EDGEhack_Test1 open in REDcode until step 8.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `edgehack-0.0.16.vsix` and reload VS Code. Open the EDGEhack side bar | The **Desk** view has a **+** in its title bar, and lists **Project: EDGEhack_Test1** with Shock Ping |
| 2 | Press the Desk's **+**, pick **Overheat**, and name it **Desk Heat** | Its editor opens: "On the Desk: it writes no mod files until you add it to a project", and an **Add to Project** button where Pack and Play was. The Desk lists Desk Heat, "new, from Overheat", above the Project group. No `desk_heat` file appears in the project |
| 3 | Pick **Rare**, set RAM to 2, press **Ctrl+S** | The page says "Saved on the Desk". Get it has no Console line: it says the line shows once the quickhack is in a project |
| 4 | Right-click Desk Heat in the Desk view, **Duplicate...**, keep "Desk Heat copy" | The copy opens, with RAM 2 on Rare. The Desk lists both, the copy first |
| 5 | On Desk Heat's page, press **Add to Project** | A message names `edgehack_test1_desk_heat.yaml` added to the project. The project's copy opens, with **Pack and Play** and a Console line in Get it, RAM 2 on Rare. The Project group lists Desk Heat; the Desk still has its own |
| 6 | In the Desk view, press the inline **Add to Project** icon on Desk Heat. Press **Cancel**, then do it again and press **Replace** | It asks before replacing the project's copy. Cancel changes nothing; Replace writes it again |
| 7 | Right-click Desk Heat copy, **Remove from the Desk...**, confirm | It leaves the Desk, its tab closes, and it is in the Recycle Bin |
| 8 | Run **REDcode: Close Project** from the Command Palette. In the Quickhacks view right-click **Ping**, **Clone and Modify...**, name it **Loose Ping** | The box says it goes on the Desk. Loose Ping opens on the Desk, with Add to Project |
| 9 | Open the game's **Short Circuit** page from the Quickhacks view and press **Edit** | A change to Short Circuit opens on the Desk; the Desk lists it as "changes Short Circuit" |
| 10 | On Loose Ping's page press **Add to Project** | A message asks you to open a project first. Then open EDGEhack_Test1 again |

Then say what differed. Loose Ping and the Short Circuit change can be removed from the Desk afterwards.

| Run | Result |
|---|---|
| 2026-11-10, EDGEhack 0.0.16 | **Pass**, all 10 steps. Asked for after it: a hover trash can on each Desk entry, and Add to Project's icon with a plus (H3.7b, EDGEhack 0.0.18, with EDGEfab's new-file icon) |

## H3.6b Get it

EDGEhack 0.0.15. A new quickhack sold and crafted the way the game's tier it started from is. Shock Ping in EDGEhack_Test1 is the quickhack.

**Part A, in VS Code.**

| Step | Do | Expect |
|---|---|---|
| 1 | Install `edgehack-0.0.15.vsix` and reload VS Code. Open Shock Ping's editor | A **Get it** section near the bottom. At first it may say "Reading where the game sells it..." for a few seconds |
| 2 | Pick **Rare** in the Numbers header | Get it says the game's Rare Ping is sold as it is by 8 vendors, once V is level 15 or more (or has a cyberdeck of quality 4 or more), and its schematic by 13 vendors, once V is level 12 or more. **Sell it there** is ticked. **Components to craft it** shows 30, "Tier 3 Quickhack Components" |
| 3 | Pick **Common** | Sold as it is by 13 vendors, with no gate; its components 25 |
| 4 | On Rare, set **Components to craft it** to 2. On Legendary++, untick **Sell it there**. Press **Ctrl+S** | The page says it saved |
| 5 | Open the YAML (the message's **Open**, or `source/resources/r6/tweaks/EDGEhack_Test1/edgehack_test1_shock_ping.yaml`) | `Vendors.EDGEhack_edgehack_test1_shock_ping_PingProgram` and the others, `Items.Recipe_EDGEhack_edgehack_test1_shock_ping_PingLvl2Program`, a block per vendor ending in `.itemStock:` with `- !append-once` lines, and `CraftingData:` in the Rare item's own block. Nothing for Legendary++ in any vendor's stock |

**Part B, in the game.** Quit the game first, click **Pack and Play**, then start the game and load a save where V is level 15 or more.

| Step | Do | Expect |
|---|---|---|
| 6 | Go to Edge Net in Kabuki, or another netrunner who sells Ping, and open the shop | Shock Ping as a quickhack (Common, and Rare if V is level 15 or more), and a Rare Shock Ping schematic, beside Ping's. Legendary shows only once V is level 32 or more |
| 7 | Buy the Common Shock Ping quickhack | It is in the backpack: Shock Ping, Common |
| 8 | Buy the Rare Shock Ping schematic, then open **Crafting**, on its quickhacks tab | Shock Ping, Rare, asking for 2 components. If you lack them, switch on **Console** in the launcher and run `game.player.addItem("Items.QuickHackRareMaterial1", 2)` |
| 9 | Craft it, equip it and upload it on an enemy | It works as before: a chance to blind and blue electric numbers |
| 10 | Look for a Legendary++ Shock Ping at the Kabuki tech store that sells Ping's Legendary++ schematic | It is not there: Sell it there was off |

Then quit the game and say what differed.

| Run | Result |
|---|---|
| 2026-11-10, EDGEhack 0.0.15, on the laptop, game 2.5 | Pass: every step of Parts A and B as written. The new quickhack had to be made with Clone and Modify first, since Get it shows only on a new quickhack's page |

## H3.6a Get it spike

Answers three questions for H3.6 Get it (design, "H3.6 Get it: plan"): does a vendor show a new stock line on an existing save, does buying a schematic of EDGEhack's teach the recipe, and does the crafting menu craft the new quickhack. The file is hand-written: `E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H36_spike\r6\tweaks\EDGEhack_H36_spike.yaml`, copied into the game's `r6\tweaks`. It needs the project EDGEhack_Test1 installed, with its Shock Ping.

What the file does:

| Part | What |
|---|---|
| Schematic | `Items.Recipe_EDGEhack_H36_ShockPing_Rare`, a copy of Ping's Rare schematic that crafts Shock Ping's Rare tier, named Shock Ping |
| Stock line | A copy of Ping's (V at level 12 or more, or a cyberdeck of quality 4 or more), appended to the 13 vendors that sell Ping's Rare schematic, Edge Net in Kabuki among them |
| Crafting | Shock Ping Rare costs 1 Rare quickhack component instead of 30, set as a flat on the record EDGEhack_Test1's file makes |

| Step | Do | Expect |
|---|---|---|
| 0 | With the game closed, the spike's file goes into the game's `r6\tweaks` (Claude copies it, with your OK) | |
| 1 | Start the game and load a save where V is level 12 or more. Switch on **Console** in the launcher and run `await tweakdb.type("Items.Recipe_EDGEhack_H36_ShockPing_Rare")` | `gamedataItemRecipe_Record`: the file loaded. `null` means it did not: stop and say so |
| 2 | Run `await tweakdb.get("Items.EDGEhack_edgehack_test1_shock_ping_PingLvl2Program.CraftingData")` | The crafting package's id: note what it says |
| 3 | Go to Edge Net in Kabuki (or any netrunner you know sells quickhack schematics) and open their shop | A **Shock Ping** schematic beside Ping's, Rare. Note its name, price and picture |
| 4 | If it is not there: leave, skip time by 24 hours (sit or sleep, Wait), and open the shop again | Say whether it showed then |
| 5 | Buy it | It leaves the shop |
| 6 | In the Console run `const book = await (await (await api.GameInstance.GetScriptableSystemsContainer(game.instance)).Get("CraftingSystem")).GetPlayerCraftBook(); await book.KnowsRecipe("Items.EDGEhack_edgehack_test1_shock_ping_PingLvl2Program")` | `true`: V knows the recipe |
| 7 | Open **Crafting**, the quickhacks tab | Shock Ping, Rare, with its cost. Note how many components it asks for: 1 if step 2's change took, 30 if not |
| 8 | If you lack them, run `game.player.addItem("Items.QuickHackRareMaterial1", 30)`, then craft one | A Shock Ping Rare in the backpack |
| 9 | Equip it in the cyberdeck and upload it on an enemy | The Rare tier's effects: blind at its chance and the electric numbers, as in H3.5 |
| 10 | If step 3 and step 4 found no schematic: run `game.player.addItem("Items.Recipe_EDGEhack_H36_ShockPing_Rare", 1)`, then step 6 again | Whether a schematic given by the Console teaches the recipe too |

Then quit the game and say what differed. Claude moves the spike's file to the Recycle Bin after.

| Run | Result |
|---|---|
| 2026-11-09, dev PC, game 2.5, REDnode 0.59.0 | **Pass**, steps 1 to 9 as written. The schematic was in the shop at once on an existing save, so no restock was needed; buying it taught the recipe (`KnowsRecipe` true); the crafting menu crafted Shock Ping Rare, and it worked on an enemy. Step 2 gave `0x0000001DC7C7B066`, which is `Items.PingLvl2CraftingPackage`, the game's own: the crafting package set as a flat from the spike's file, on a record EDGEhack_Test1's file makes, did not take, so crafting asked for 30 components. H3.6b writes the package in the item's own record, as planned |

## H3.5 Build one

EDGEhack 0.0.11, 0.0.12 for the message about added files, and 0.0.13 for Part C: the third tab of **Add Effect**, which builds a damage over time, a stat change while hacked or a chance to apply a status effect, from what the spike below proved. The writer ran against the real game records (design, "H3.5 built"); this checks it by hand and in the game.

**Before you start:**

- Install: `code --install-extension edgehack-0.0.11.vsix`, then **Developer: Reload Window**.
- Open a WolvenKit project in REDcode. The H3.4 test's project is fine.

**Part A, in VS Code**

| Step | Do | Expect |
|---|---|---|
| 1 | In the Quickhacks view, click **Ping**, click **Clone and Modify...** on its page, type `Shock Ping`, and press Enter | A new tab with its editor, four tiers: Common, Rare, Legendary, Legendary++ |
| 2 | Scroll down to **Added effects**, click **Add Effect...** | The panel has three tabs: **Copy Existing**, **Status Effects** and **Make New** |
| 3 | Click **Make New** | Three rows: **Damage over time**, **Stat change while hacked**, **Chance to apply** |
| 4 | Click **Damage over time** | The panel closes. A card **Electric damage over time**, "Built by EDGEhack: a status effect of its own on each tier", **Damage type** Electric, a **Sparks as it starts** box, and rows **Damage a hit** (10), **Seconds between hits** (0.5) and **Duration** (8) in grey on every tier |
| 5 | Tick **Sparks as it starts**. In **Damage a hit**, type `40` under **Common** and press Tab | The box stays ticked. The field turns yellow |
| 6 | Click **Common** in the Numbers table's header, then **All tiers** on the card's **Damage a hit** row | Every tier shows 40 |
| 7 | Click **Add Effect...**, **Make New**, **Stat change while hacked** | A card **Movement speed** with a **Stat** list, a row **Movement speed (times normal)** at 0.5 and **Duration** at 10 |
| 8 | Change **Stat** to **Cannot sprint** | The card is now **Cannot sprint**, with only the **Duration** row |
| 9 | Change **Stat** back to **Movement speed** | The value row comes back, at 0.5 |
| 10 | Click **Add Effect...**, **Make New**, **Chance to apply** | The **Status Effects** tab, with a line "Pick the status effect the roll applies" above the search |
| 11 | Search `blind`, and click the row named **Blind** | A card **Chance to apply Blind** with its record, and a row **Chance (%)** at 25 |
| 12 | Type `100` under **Common** in **Chance**, press Tab, click **Common** in the header, then **All tiers** on that row | Every tier shows 100 |
| 13 | Click **Add Effect...**, **Make New**, **Damage over time**, then change its **Damage type** to **Chemical** | The card is **Chemical damage over time**, with no **Sparks** box, and says "Its damage stays off machines". At the top of the page, a grey note says EDGEhack keeps poison, bleed, and chemical and physical damage over time off machines |
| 14 | Press **Ctrl+S** | The line under the title says what it saved. In the project, `source/resources/r6/tweaks/<your mod>/<your mod>_shock_ping.yaml` has records ending `_a1_PingProgram_Tick` and `_a3_PingProgram_Chance` |

**The message about added files (EDGEhack 0.0.12).** Install `edgehack-0.0.12.vsix` the same way first.

| Step | Do | Expect |
|---|---|---|
| 1 | In the Quickhacks view, click **Short Circuit**, then **Clone and Modify...**, type `Toast Test`, and press Enter | The editor opens, and a message in VS Code's corner: "EDGEhack added a file to the project: source/resources/r6/tweaks/<your mod>/<your mod>_toast_test.yaml", with **Open** |
| 2 | Click **Open** in the message | The YAML opens as text in a new tab, beside the editor |
| 3 | Back on Toast Test's editor, type `20` under any tier's **RAM** and press **Ctrl+S** | No message this time: the file was there already |
| 4 | Delete the Toast Test document and its YAML from the project if you like | |

**Part B, in the game**

First: quit the game if it is running. Click **Pack and Play** at the top of the page, then start the game and load a save with enemies nearby.

Timer: in REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below, so the Marks' numbers match the steps'.

| Step | Do | Expect |
|---|---|---|
| 1 | In the launcher, switch on **Console**. On the page in VS Code, click **Common** in the Numbers table's header, copy the line from **Give yourself one** and run it in the Console. Put Shock Ping (Common) in the cyberdeck, and take the game's own Ping out | Shock Ping on the wheel when you scan an enemy |
| 2 | Upload it on an enemy | Sparks on the enemy as it starts. Yellow electric numbers and green chemical numbers about every half second for about 8 s |
| 3 | Paste the line below into the Console without pressing Enter, upload Shock Ping on a fresh enemy, and press Enter as soon as the upload finishes, crosshair on the enemy | `blind: true` |
| 4 | Watch an enemy you uploaded it on while it walks or runs | It moves at about half its speed for about 10 s |
| 5 | If a drone or robot is around, upload it there. Skip this if not, and still press Mark | Yellow numbers only: no green chemical ones |

```
const ses = await api.GameInstance.GetStatusEffectSystem(game.instance); const t = await (await api.GameInstance.GetTargetingSystem(game.instance)).GetLookAtObject(await api.GetPlayer(game.instance), false, false); const id = await t.GetEntityID(); ({ blind: await ses.HasStatusEffect(id, "BaseStatusEffect.Blind") })
```

Then quit the game, and say what differed. If something failed, the lines with errors from TweakXL's log and `r6/logs/redscript_rCURRENT.log` help.

**Part C, damage types (EDGEhack 0.0.13).** Each damage card now copies the game's own attack of its type. One card per tier, so each enemy shows one colour.

| Step | Do | Expect |
|---|---|---|
| 1 | Install `edgehack-0.0.13.vsix` and reload VS Code. Open Shock Ping's editor | The Movement speed card says `speed is not a stat EDGEhack offers`, and a warning says so at the top. The damage cards read **Chemical damage over time** and **Electric damage over time** |
| 2 | Click **Remove** on the Movement speed card. Add two more: **Add Effect...**, **Make New**, **Damage over time**, then set the new card's **Damage type** to **Thermal**; once more for **Physical** | Four damage cards, each with its own type in its title |
| 3 | On each damage card's **On this tier** row, leave one box ticked: Chemical on **Common**, Electric on **Rare**, Thermal on **Legendary**, Physical on **Legendary++** | |
| 4 | Press **Ctrl+S**. Quit the game, click **Pack and Play**, then start the game and load a save with enemies | |
| 5 | Switch on **Console**. For each tier, click it in the Numbers header in VS Code and run its **Give yourself one** line in the Console | Four Shock Pings in the backpack |
| 6 | Upload the Common one on a human | Green numbers |
| 7 | Upload the Rare one on another | Light blue numbers |
| 8 | Upload the Legendary one on another | Yellow-orange numbers |
| 9 | Upload the Legendary++ one on another | White numbers |
| 10 | If a drone or robot is around, upload the Common one on it | No numbers |

If a step shows no numbers: aim at that enemy, run the line below, and upload within a second or two. For 15 s it writes the enemy's status effects to REDnode's mod log every half second, so Claude can read them after.

```
const ses = await api.GameInstance.GetStatusEffectSystem(game.instance); const t = await (await api.GameInstance.GetTargetingSystem(game.instance)).GetLookAtObject(await api.GetPlayer(game.instance), false, false); const id = await t.GetEntityID(); for (let i = 0; i < 30; i++) { const r = await ses.GetAppliedEffects(id, api.$out); const ids = await Promise.all(r.out.appliedEffects.map(async (e) => String(await (await e.GetRecord()).GetID()))); console.log(`watch ${i}: ${ids.join(" ")}`); await new Promise((ok) => setTimeout(ok, 500)); }
```

| Run | Result |
|---|---|
| 2026-11-08, EDGEhack 0.0.11, dev PC, Part A | **Pass**, every step as written. The owner asked for a message naming each file a save adds to the project, with **Open** (built in 0.0.12) |
| 2026-11-08, EDGEhack 0.0.11, dev PC, Part B | Steps 1 and 3 **pass**: Shock Ping on the wheel, `blind: true` (the chance route from the file, as from the Console). Step 2: only yellow numbers. The saved document shows why: step 13's type change landed on the **first** damage card (a1: Chemical, 40 a hit, sparks set), and the fourth (a4) stayed Electric at 10, so the yellow numbers were a4's. Whether the editor sent the change to the wrong card is open: both cards were titled Electric damage over time. Still, a1's chemical damage showed no numbers on a human, with its records as designed (a chemical attack, the tick behind EDGEhack's machines check): to settle in the next run. Step 4: not seen, since the blinded enemy stood still. Step 5: no drone near. Both go in the next run |
| 2026-11-08, EDGEhack 0.0.12, dev PC, Console checks on the same build | Both damage statuses were on the enemy (`chemical: true, electric: true`), yet only yellow numbers came, with the damage numbers set to Individual too. The game's colours (`damage_types.inkstyle`, `main_colors.inkstyle`): Electric light blue, **Thermal yellow-orange**, Chemical green, Physical white. So both built cards dealt thermal damage: they copied Overheat's attack, and the copy deals thermal whatever type it is given. With the electric card's tick pointed at the game's own `Attacks.ElectricDamageOverTime`, its numbers showed **blue** at once. Changes from the Console to the chemical card's tick (prereq, timing, tag, attack) showed no difference, unexplained. Triple Heat (H3.4's quickhack, rebuilt) still showed burn, poison and bleed numbers. Step 3 of the next run: an alerted enemy with the stat change moved at normal speed, running for cover: `MaxSpeed` does not slow an enemy. Pack and Play while the game runs swaps the archive only: a new quickhack's records need a restart |
| 2026-11-08, EDGEhack 0.0.13, dev PC, Part C | **Pass**, steps 1 to 9 as written: the Movement speed card said it is no longer offered; with one damage card per tier, Common showed green (chemical, with the machines check, on a human), Rare light blue (electric), Legendary yellow-orange (thermal), Legendary++ white (physical). Step 10 (a drone) not run: none near. **H3.5 passes**, with the drone check for chemical and physical damage left for the next in-game test |
| 2026-11-09, EDGEhack 0.0.14, dev PC, Part C step 10 | **Pass**: on a drone, the Common tier (chemical) and the Legendary++ tier (physical) showed no damage numbers. H3.5 is done |

## H3.5 Attack features spike

Can EDGEhack write status effects of its own, from nothing, for H3.5's three kinds of attack feature? The file [`tools/spikes/edgehack_h35_spike.yaml`](https://github.com/Edgemodders/EDGEhack/blob/main/tools/spikes/edgehack_h35_spike.yaml) gives the game's own Ping (Common) four extra effects on its target. Ping Epic (`Items.PingLvl3Program`) is deprecated in 2.5 and has no quickhack, which the first run found. Ping is used rather than Overheat because a burning enemy flails about, which would hide a change in speed.

| Effect | What it is | What it checks |
|---|---|---|
| Shock | Electric damage, 3 a hit every 0.5 s for 8 s, with the electric icon | A damage over time in a status effect written from nothing |
| Slow | Movement speed ×0.3 for 15 s, with the lowered-stats icon | A stat change in a status effect written from nothing |
| Jam | The game's chance part (`ApplyStatusEffectByChanceEffector`) run straight from the quickhack, 100%, applying Weapon Malfunction | Whether a quickhack can roll a chance with no status effect around it |
| Blind | The same chance part inside a carrier status effect of 1 s, 100%, applying Blind | The way the game's EMP does it |

**Before you start:** quit the game. Copy `edgehack_h35_spike.yaml` into the game's `r6\tweaks` folder. Start the game and load a save with enemies nearby.

Timer: in REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below. Switch on **Console** in the launcher.

| Step | Do | Expect |
|---|---|---|
| 1 | Run `await game.player.addItem("Items.PingProgram")` in the Console, and put Ping (Common) in the cyberdeck | The Console answers without an error |
| 2 | Upload Ping on an enemy | Yellow numbers about every half second for about 8 s (the game's colour for an electric damage over time). Say which icons show over the enemy: shock, lowered stats, jammed weapon, blinded |
| 3 | Watch that enemy for 15 s | It moves at about a third of its speed; it acts blinded; its weapon jams when it shoots. Say which of these you saw |
| 4 | Run `await tweakdb.set("EDGEhack.Spike.ShockTick.delayTime", 0.1)`, then upload Ping on another enemy | `true`, then numbers five times as often. Say whether they keep up or bunch together |
| 5 | Run `await tweakdb.set("EDGEhack.Spike.JamChance.value", 0.5)` and `await tweakdb.set("EDGEhack.Spike.BlindChance.value", 0.5)`, then upload Ping on four more enemies | `true` twice. Count how many got a jammed weapon and how many were blinded: about half of each, if the roll works |

Then quit the game, remove `edgehack_h35_spike.yaml` from `r6\tweaks`, and say what differed. If an effect did not show at all, the lines with errors from TweakXL's log help.

| Run | Result |
|---|---|
| 1 (2026-11-07, dev PC, file for Ping Epic) | Stopped at step 2: Ping Epic did not show on the quickhack wheel. It is deprecated in 2.5 (`deprecated: true`, no quickhack); the spike moved to Ping Common. TweakXL read the file with no errors |
| 2 (2026-11-07, dev PC, Ping Common, effects linked from the Console) | **Shock: pass.** A hit every 0.5 s for 8 s; at 0.1 s they kept up with no bunching. Each hit showed 1, not 3 (the game lowers it; Overheat's attack has a second, larger damage part). The numbers were **yellow**: the game shows an electric damage over time in yellow, and Short Circuit's direct electric hit in white, so no electric hit is blue; the colour comes from the game's damage number display, not TweakDB. A running total above the head and each hit beside it is the game's own display. **Slow: applied** (the Console's status check said so); the slower walk was not seen, the enemy being out of combat. **Icons:** none over the enemy, not even the game's own Blind; status icons may show only on V's bar (unverified). **Jam and Blind with `ApplyStatusEffectByChanceEffector`: fail.** Neither applied, on the enemy or on V. The game's script rolls that effector only in `RepeatedAction`, when its prereq fires again, so with an always-true prereq it never rolls (the game's EMP jam uses it the same way). **Fixed from the Console:** the plain `ApplyStatusEffectEffector` behind the game's `SetChancePrereq` (`setChance`), inside the carrier: Blind applied on 4 of 5 enemies at 50% and 0 of 4 at 0%. Run straight from the quickhack (`effectorToTrigger`), the same parts applied nothing, so a chance needs a carrier status. **Sparks:** the game's `status_electrocuted` on the shock status showed for a couple of seconds at the start only. Closing the Console undid its TweakDB changes (REDnode undoes a stopped package's changes), which turned Ping back to the game's own once. **Sparks replayed on each hit** (each hit applying a 1 s status with a copy of `status_electrocuted` set to `shouldReapply`): red or orange shooting sparks, like a broken wire, not the blue arcs; with a hit every 2 s the same, so the restart was not cutting it off. Not used. **Decided with the owner:** chance cards use a carrier with `SetChancePrereq`; electric damage gets a Sparks switch with the blue one-time sparks; lasting sparks stay open (leads: Short Circuit's `PlayVFXEffector`, a replay timer); the icon list per card is dropped; blue damage numbers would need a script mod, planned separately |

## H3.4b Machines

EDGEhack 0.0.9: an added poison or bleed keeps its damage off machines. Uses the Triple Heat quickhack from H3.4's test.

**Before you start:** `code --install-extension edgehack-0.0.9.vsix`, then **Developer: Reload Window**. Open the project with Triple Heat in REDcode.

**Part A, in VS Code**

| Step | Do | Expect |
|---|---|---|
| 1 | In the Quickhacks view's Project group, open **Triple Heat** | Under the title, grey notes with an info mark: one that EDGEhack keeps poison and bleed damage off machines, one that Contagion Epic in the cyberdeck ends this quickhack's poison at a burn's first hit, without the explosion |
| 2 | Scroll down to **Added effects** | The **Poison** card says "A copy of its own on each tier, which keeps its damage off machines. Numbers changed on Rare." The **Bleeding** card says the same without the last sentence |
| 3 | Press **Ctrl+S**, then open the YAML file under `source/resources/r6/tweaks/` | A record ending `.NotMachine` with `$type: StatPrereq`, and records ending `_Effector` with `prereqRecord:` naming it |

**Part B, in the game**

First: quit the game if it is running. Click **Pack and Play** on Triple Heat's page, start the game, and load a save. Keep every Contagion of Epic or better out of V's cyberdeck until step 5. Triple Heat's Rare, Epic and Legendary from H3.4's test are still in the backpack (if not, give them with the page's **Give yourself one** lines in REDnode's Console).

Timer: in REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below. Switch on **Console** in the launcher for step 5.

| Step | Do | Expect |
|---|---|---|
| 1 | Put Triple Heat's Epic in the cyberdeck and upload it on a drone | Burn only: no green or white numbers. Say whether a poison or bleed icon shows |
| 2 | Upload it on a human | Burn, green poison numbers for about 8 s, and white bleed numbers |
| 3 | Swap it for its Rare, and upload it on another human | The poison lasts about 20 s, well after the burn ends |
| 4 | If an android or a mech is around, upload the Epic on it. Skip this if not, and still press Mark | Burn only |
| 5 | Run `await game.player.addItem("Items.ContagionLvl3Program")` in the Console, put that Contagion in the cyberdeck beside Triple Heat's Epic, and upload Triple Heat on another human | One green number, then the poison ends, with no large red explosion. Take the Contagion out after |

Then quit the game and say what differed. If something failed, the lines with errors from TweakXL's log help.

| Run | Result |
|---|---|
| 2026-11-07, EDGEhack 0.0.9, the laptop, game 2.5 | **Pass**, Parts A and B, every step as written. Step 1: the drone showed no poison or bleed numbers and no poison or bleed icon. Step 4: an android, the same. Step 5: with Contagion Epic in the cyberdeck, one green number, then the poison ended with no explosion, as the note says. So the game takes a `$base` copy of an inline effector and package, which H3.3 had left open |

## H3.4b Machines spike

Can a poison or a bleed be kept off machines? Run with REDnode's Console in a session with Triple Heat installed (H3.4's test) and no Contagion of Epic or better in V's cyberdeck. Each change lasts until the Console stops or the game quits.

Timer: switch on **Test timer**, press **Start**, and **Mark** after each step.

| Step | Do | Expect |
|---|---|---|
| 1 | Run `await tweakdb.set("BaseStatusEffect.ContagionPoisonLvl3.immunityStats", ["BaseStats.PoisonImmunity", "BaseStats.IsMechanical"])` | `true` |
| 2 | Run `await tweakdb.set("BaseStatusEffect.Bleeding.immunityStats", ["BaseStats.BleedingImmunity", "BaseStats.IsMechanical"])` | `true` |
| 3 | Upload Triple Heat's Epic on a drone | Say which numbers show |
| 4 | Run `await tweakdb.set("BaseStatusEffect.ContagionPoisonLvl3_inline3.prereqRecord", "BaseStatusEffect.OverheatLevel2_inline8")` (Overheat's check: a Human NPC) | `true` |
| 5 | Run `await tweakdb.set("BaseStatusEffect.Bleeding_inline8.prereqRecord", "BaseStatusEffect.OverheatLevel2_inline9")` (Overheat's check: `IsMechanical` is 0) | `true` |
| 6 | Upload Triple Heat's Epic on a fresh drone | Say which numbers show |
| 7 | Upload it on a human | Say which numbers show |

| Run | Result |
|---|---|
| 2026-11-07, EDGEhack 0.0.6's Triple Heat, the laptop, game 2.5 | Steps 1 and 2 answered `true`, but step 3's drone still took the poison and the bleed: `immunityStats` is not checked when a quickhack applies an effect. Steps 4 and 5 answered `true`; step 6's drone took only the burn, so both checks stop the damage, and drones carry the `IsMechanical` stat. Step 7's human took the burn, the poison and the bleed. H3.4b uses the stat check (machines exactly) on its own copies of the damage effectors |

## H3.4 Add Effect

EDGEhack 0.0.6: adding effects to a new quickhack. The smoke test has already driven these pages, and the writer ran against every family; this checks them by hand, with the real REDcode, and for the first time in the game.

**Before you start:**

- Install: `code --install-extension edgehack-0.0.6.vsix`, then **Developer: Reload Window**. REDcode must be 0.10.5 or later.
- Open a WolvenKit project in REDcode. The H3.3 test's project is fine.

**Part A, in VS Code**

| Step | Do | Expect |
|---|---|---|
| 1 | In the Quickhacks view, click **Overheat**, click **Clone and Modify...** on its page, type `Triple Heat`, and press Enter | A new tab with its editor |
| 2 | On that page, scroll down to **Added effects**, below the Numbers table. Click **Add Effect...** | A panel opens with two tabs. **Copy Existing** shows 17 quickhacks with their icons: every family but Overheat |
| 3 | Click **Contagion** in the panel | Below the icons, one row: **Poison**, on the target, Poisoned, with how long it lasts and its damage |
| 4 | Click that row | The panel closes. A card for **Poison**: "From Contagion, following its tiers", "Uses the game's record", a row of ticked boxes **On this tier**, then Duration, Stacks and Damage a hit per tier. |
| 5 | Click **Add Effect...**, then the **Status Effects** tab | A long list under **Works on enemies**. At its end, a line saying how many more there are |
| 6 | In the search box above the list, type `smasher` | "Nothing matches" |
| 7 | Tick **Show all** beside the search box | Rows under **Boss fights** |
| 8 | Untick **Show all**, and change the search to `bleeding` | A shorter list. Each row has a name, what the game calls it where that differs, and its record |
| 9 | Click the row named **Bleeding** | A second card, with **Goes on** set to **the target** |
| 10 | Click **Add Effect...**, then **Status Effects**. Tick **Show all**, search `optical camo player buff common`, and click the row named **Optical Camo Player Buff Common** | A third card, with **Goes on** set to **V**, and no warning about it |
| 11 | On that third card's **On this tier** row, clear every box except **Epic** | The boxes stay as you left them |
| 12 | On the **Poison** card, in the **Duration** row, type `20` under **Rare**, and press Tab | The field turns yellow. The card says "A copy of its own on Rare; the game's record elsewhere" |
| 13 | On the **Bleeding** card, clear the box under **Legendary**. Click an empty spot on the page, then press **Ctrl+Z** | The box comes back ticked. Press **Ctrl+Y**: it clears again |
| 14 | Press **Ctrl+S** | The line under the title says what it saved. In the project, `source/resources/r6/tweaks/<your mod>/<your mod>_triple_heat.yaml` has a record ending `_a1_OverheatLvl2Program` |

**Part B, in the game**

First: quit the game if it is running. Take any Contagion of Epic or better out of V's cyberdeck: its passive ends a poison on a burning enemy at its first hit (see the first run below). Click **Pack and Play** at the top of the page, then start the game, and say if it does something other than you expect (REDcode packs the project and installs it). Load a save.

Timer: in REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below, so the Marks' numbers match the steps'.

| Step | Do | Expect |
|---|---|---|
| 1 | In the launcher, switch on **Console**. On the page in VS Code, in the Numbers table, click **Rare** in its header row, and copy the line from **Give yourself one**. Run it in the Console. Do the same for **Epic** and **Legendary** | Three Triple Heat quickhacks in the backpack |
| 2 | Put Triple Heat's Rare in the cyberdeck, scan an enemy, and upload it | They burn, are poisoned and bleed. The poison lasts about 20 s, well after the burn ends. Say what you see, and what the enemy's status icons show |
| 3 | Swap it for its Epic, and upload it on another enemy | Burn, poison for about 8 s and a bleed. V goes invisible for a moment; say what happens if not |
| 4 | Swap it for its Legendary, and upload it on another enemy | Burn and poison, no bleed, and V stays visible |
| 5 | If a drone or robot is around, upload it there. Skip this if not, and still press Mark | Say whether it takes the poison and the bleed. The page's warning leaves this unverified |
| 6 | Run `await game.player.addItem("Items.OverheatLvl2Program")` in the Console, put it in the cyberdeck, and upload the game's own Overheat on another enemy | Only a burn, for the game's time. Nothing added reaches the game's quickhack |

Then quit the game, and say what differed. If something failed, the lines with errors from TweakXL's log and `r6/logs/redscript_rCURRENT.log` help.

| Run | Result |
|---|---|
| 2026-11-07, EDGEhack 0.0.6, the laptop, game 2.5 | **Part A: pass**, every step. Seen: Chromium drew the checkboxes in its own blue, not the theme's (fixed after), and the owner asked to rename **Make a New One From This** to **Clone and Modify** (done after). **Part B, steps 2 and 3:** burn and bleed numbers, but one green poison number only, on Rare (the 20 s copy) and on Epic (the game's record); Epic's was followed by a large red number. With the damage numbers set to individual, the same. A Contagion with an added bleed showed green and white numbers together, so the poison works from another hack. Cause, from the records: `EquipmentGLP.ContagionLvl3Passive`, which Contagion Epic and better give V in the cyberdeck. A hit on a burning target that has any poison tagged `ContagionPoison` removes it, and with the game's own `ContagionPoisonLvl3`, `Lvl4` or `Lvl4PlusPlus` it also triggers `Attacks.ContagionBurnCombo` (thermal, 5 m). With V's Legendary Contagion out of the deck, a new **Heat Plague** (Overheat plus Contagion's poison, game records) showed green numbers for the poison's whole time. EDGEhack had no fault; the editor now shows a note (not a warning: the game works as designed) about a burn and Contagion's poison on one tier. **Steps 4 to 6: pass.** Legendary burned and poisoned with no bleed and V stayed visible. A drone took Triple Heat's poison and bleed (the effect runs on a kind of NPC its AIData leaves out; EDGEhack 0.0.8 drops the message about it, as players expect that). The game's own Overheat only burned. **H3.4 passes** |

## H3.3 New

EDGEhack 0.0.5: making a new quickhack, and the first run of the writer's own output in the game, with several tiers and copied damage and duration. The smoke test has already driven these pages; this checks them by hand, with the real REDcode, and in the game.

**Before you start:**

- Install: `code --install-extension edgehack-0.0.5.vsix`, then **Developer: Reload Window**. REDcode must be 0.10.5 or later.
- Open a WolvenKit project in REDcode, a new test one. The mod goes into it.

**Part A, in VS Code**

| Step | Do | Expect |
|---|---|---|
| 1 | In the Quickhacks view, click **Overheat** | The read-only page, with **Edit...** and **Clone and Modify...** |
| 2 | Click **Clone and Modify...** and type `!!!` | VS Code's box asks for a name, and says it needs a letter or a digit |
| 3 | Replace it with `Overheat` | It refuses: that name would take the file for changes to the game's Overheat |
| 4 | Replace it with `Spike Static`, and press Enter | A new tab, `<your mod>_spike_static.quickhack.json`. The line under the title says it is a new quickhack started from Overheat. No "Against bosses" rows. A **Give yourself one** section with a Console line |
| 5 | Look at the top of the Quickhacks view | **Project: <your project>**, with **Spike Static**, "new, from Overheat" |
| 6 | Right-click **Contagion** in the view, choose **Clone and Modify...**, then press Esc | The box asks for a name. Esc makes nothing |
| 7 | On Spike Static's page, click **Rare** in the Numbers table | The Console line now names `..._OverheatLvl2Program` |
| 8 | Rare's RAM: `8`. Rare's Duration: `11`. Rare's Damage a hit: `65`. Legendary's RAM: `6`. Cooldown for every tier: `15`. Name: `Spike Prime`. Then **Ctrl+S** | Changed fields turn yellow. The line under the title says what it saved. The view's Project group now says **Spike Prime** |
| 9 | In the project, look under `source/resources/r6` | `tweaks/<your mod>/<your mod>_spike_static.yaml`, and `scripts/EDGEhack/NewQuickhacks.reds` |

**Part B, in the game**

Timer: in REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step.

| Step | Do | Expect |
|---|---|---|
| 10 | Quit the game if it is running. Click **Pack and Play** on the page, then start the game. Say if it does something other than you expect | REDcode packs the project and installs it. New records and the script load at the start |
| 11 | Load a save. In the launcher, switch on **Console**. Run the Console line for Rare and for Legendary, from the page's **Give yourself one**, then `await game.player.addItem("Items.OverheatLvl2Program")` | Three quickhacks in the backpack |
| 12 | Look at Spike Prime's Rare in the inventory | Named **Spike Prime**, with Overheat's icon. Tooltip: about 260 damage a second, 11 s or more, RAM 8. Overheat's Rare keeps the game's numbers |
| 13 | Put Spike Prime's Rare and Overheat's Rare in the cyberdeck | Both stay |
| 14 | Scan an enemy, and look at the wheel | **Spike Prime** and **Overheat** side by side, both usable, Spike Prime at RAM 8 |
| 15 | Upload Spike Prime on the enemy | It burns. Then Spike Prime is on cooldown for about 15 s |
| 16 | While it cools down, upload Overheat on another enemy | Overheat is not on cooldown, costs its own RAM, and burns for the game's time |
| 17 | After the fight, swap Spike Prime's Rare for its Legendary, and scan again | Spike Prime at RAM 6, with Legendary's damage |
| 18 | Quit the game | Say what differed. If something failed, the lines with errors from TweakXL's log and `r6/logs/redscript_rCURRENT.log` help |

| Run | Result |
|---|---|
| 2026-11-06, by the owner on the laptop, EDGEhack 0.0.5 | Pass: Parts A and B went as written, by the owner's report. The logs were not read here |

## H3.1 and H3c.1 Spikes

Two hand-written test mods, run in one session ([design, "H3: plan"](design.html#h3-plan) and ["H3c Scripts: plan"](design.html#h3c-scripts-plan)). They are in the EDGEdeck library as **EDGEhack H3.1 spike v2** (a new quickhack, Spike Static) and **EDGEhack H3c.1 spike v3** (the app **EDGEhack scripts spike** with its script). Sources and zips are in `E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H3_spike`. Checked first: redscript-cli found no errors in either script, alone or with Codeware's, and the app's rules passed in plain Node against a stand-in `rednode`, 15 checks. None of it has run in the game before this test.

**Before you start:** with the game closed, deploy in EDGEdeck, with v2 on and the first version off. That adds the two spikes and takes out **EDGEhack_Test1** (Part A's Test Heat), so Overheat is the game's own again. If the game shows a script error at the start, turn both spikes off, deploy, and tell me.

**Each time you change a rule in the app:** press F10, click the button, press F10, then scan an enemy again.

| Step | Do | Expect |
|---|---|---|
| Timer | In REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below | Marks in the Mod log |
| 1 | Load a save. In the launcher, switch on **Console** and **EDGEhack scripts spike**. In the Console, run `await game.player.addItem("Items.EDGEhack_H31Program")`, then the same with `Items.OverheatLvl2Program` | Two quickhacks in the backpack. The spike's window opens, and its log says "Watching" |
| 2 | Look at **Spike Static** in the inventory | That name, Short Circuit's item icon, Rare, and the spike's description |
| 3 | Put Spike Static and Rare Overheat in the cyberdeck, then scan an enemy | **Both** on the wheel, side by side, both usable. Spike Static shows Short Circuit's wheel icon. If it is missing or locked, tell me what it says |
| 4 | Upload Spike Static on the enemy, and watch them for 15 s | They burn and are poisoned. The spike's log lists what is on them each second until it ends |
| 5 | Right after, look at both on the wheel, on another enemy | Spike Static is on cooldown, Overheat is not. Then upload Overheat: it works as usual |
| 6 | In the spike's window, press **No**. Scan a new enemy, and watch Overheat and Spike Static as the wheel opens | A brief "Checking...", then both disabled, with "Not on this enemy (spike)". Say how the brief part looks: not noticeable, a flicker, or annoying |
| 7 | Try to upload one of them | It will not upload |
| 8 | Press **Yes**, then scan a new enemy | Usable. Did you see "Checking..." at all? |
| 9 | Press **Humans**. Scan a person, then a drone or a robot, if one is handy | Usable on the person, disabled on the machine |
| 10 | Press **Slow**, then scan a new enemy | "Checking..." for about a third of a second, then disabled. Is that wait acceptable? |
| 11 | Press **Reads**, then scan a new enemy | Disabled, like step 6. The log shows how long three game calls took |
| 12 | Press **Silent**, then scan a new enemy | "Checking..." for about 1 s, then usable: no answer, so the game's own result stands |
| 13 | Press **Throws**, then scan a new enemy | The same as step 12, and the log says it threw |
| 14 | Press **Yes**. In the launcher, switch **EDGEhack scripts spike** off, then scan a new enemy. Then switch it back on | "Checking..." for about 1 s, then usable: a mod that is off cannot lock a hack |
| 15 | Press **Pool**, then upload Overheat on an enemy with plenty of health | It works as usual, and the log's health drops by a further 30 on arrival |
| 16 | Press **Effect**, then upload Overheat on another enemy | They burn, and are poisoned too. The log lists the poison, from V's function |
| 17 | Press **Pool kill**, then upload Overheat on another enemy | They die. The log gives V's experience before and after. Does the kill show as V's, as a normal one does? |
| 18 | If V has a way to spread Overheat (the Spillover perk with Overclock active, Copy-Paste, or a cyberdeck's ability), press **Nothing** and upload it into a group. Skip this if not | The log says whether a "Landed" line came for each enemy it spread to |
| 19 | Press **Nothing**, **Hold** and **Yes**. Get into a fight, scan a new enemy, and try to upload as soon as you can | "Checking..." for 1 s, then usable. Does a second's wait on each new enemy feel acceptable in a fight? |
| 20 | Press **No**, then scan a new enemy | "Checking..." for 1 s, then "Not on this enemy (spike)". Scan the same enemy again: no wait this time |
| 21 | Press **Counts** in the spike's window, then quit the game | Tell me anything that looked wrong. I read TweakXL's, redscript's and REDnode's logs |

**After:** turn the two spikes off in EDGEdeck and deploy, unless you want them for the next step. EDGEhack_Test1 stays in the library, off.

| Run | Result |
|---|---|
| 2026-11-05, first, by the owner, on the dev PC's game 2.5 | Stopped at step 3: Spike Static and Overheat replaced each other in the deck, since the copy kept `shardType: Overheat`. Both scripts compiled in the game, TweakXL's log has no errors, and the items and step 2 were fine. Fixed in **EDGEhack H3.1 spike v2** (the first version stays in the library, off) |
| 2026-11-05, second, by the owner, steps 1 to 15 passed | Spike Static sat beside Overheat on the wheel and worked, with both Overheat burns and the poison on the enemy at once. Answers took 0 to 0.03 s from the snapshot, 0.06 s with three game calls, 0.31 to 0.34 s with Slow. Silent, Throws and the app switched off all fell back as planned. **The game crashed at the old step 16**, a hand-built `gameHitEvent` from a function (null read inside the game, cause unverified). The owner confirmed steps 1 to 15 worked as written, and that of the "Checking..." times, only step 12's 1 s gave enough time to notice and read it. That method is gone in **H3c.1 spike v3**, which adds a **Hold** switch to try 1 s with a real answer, and the app now keeps trying until V is in the world, since at first it stopped trying during the load. Step 5's cooldown could not be checked: Overheat's is 0.0001 s, so the copy's is too |
| 2026-11-05, third, by the owner, on v3, steps 17 to 21 | Pass, no crash, and TweakXL's log has no errors. **Pool kill** killed an enemy and the owner noted it looked normal. Hold and Yes, then Hold and No, as the steps say; the owner: "everything seemed to work fine". The Counts line: 90 rebuilds, 84 asks, none gave up, in about 4 minutes, so the list did not loop. **Not run:** step 16's **Effect** (no line for it in the log), and step 18, since V lacks the spread perk. Experience did not change on any kill, even a normal one (V is at the level cap), so it could not show whose kill it was |
| 2026-12-04, fourth, by the owner, dev PC, game 2.5, REDnode 0.86.0, H3.1 spike v2 and H3c.1 spike v3; lines tagged `[edgehack-scripts-spike]` in `red4ext/logs/rednode-mods.log` | **Steps 16 and 18 pass, no crash, so every step has passed.** Step 16, first try (19:01:40, Overheat L4, Epic Contagion in V's cyberdeck): "a status effect from V: true", one poison damage number, and Poisoned never in the log's list: Contagion Epic's passive ends every ContagionPoison on a burning target (the game's rule, as in H3.4). Second try (19:08:11, Overheat L2, Epic Contagion taken out of the deck): "a status effect from V: true", then Poisoned x1 listed each second for about 6 s (5.99 s down to 0.87 s) beside Overheat L2, with green damage numbers through that time. Step 18, On land set to none, V's spread a 50% chance: four uploads (19:10:55 to 19:11:23) gave one Landed line each, with no spread; at 19:14:13 it spread, and "Landed: Overheat by V, on 9013250" and "on 9013251" came in the same second, so **a Landed comes for an enemy the hack spread to**. The second enemy had Overheat L2 x2 (7.90 s), the first x1 (4.90 s): two stacks on one of them, noted, not explained |

## H2c Edit

EDGEhack 0.0.4: editing a game quickhack, writing the mod, and playing it. The smoke test has already driven these pages; this checks them by hand, with the real REDcode, and in the game.

**Before you start:**

- In EDGEdeck, turn **EDGEhack H2a spike** and **EDGEhack H2d spike v2** off and deploy: they change the same records.
- Install: `code --install-extension "E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.4.vsix"`, then **Developer: Reload Window**.
- Open a WolvenKit project in REDcode, a new test one. The mod goes into it.

**Part A, in VS Code**

| Step | Do | Expect |
|---|---|---|
| 1 | In the Quickhacks view, click **Overheat** | The read-only page. Duration reads 5 s for every tier, as the game's tooltip does. Damage reads a second first, then a tick: 63 thermal a second (15.625 every 0.25 s) at Rare |
| 2 | Click **Edit...** | A new tab, `<your mod>_overheat.quickhack.json`, with Texts, Icons and Numbers. The fields show the game's values, greyed |
| 3 | Name: `Test Heat`. Rare's RAM: `8`. Rare's Upload: `1`. Rare's Duration: `11`. Rare's Damage a hit: `65` | Each changed field turns yellow. The title follows the name. The tab shows it is unsaved |
| 4 | Press **Ctrl+Z**, then **Ctrl+Y** | The last change goes and comes back |
| 5 | Legendary's RAM: `6` | Yellow: lower than the game's 9 |
| 6 | Under Icons, Item: **Change...**, and pick Short Circuit's. Wheel: **Change...**, and pick Short Circuit's | The picker shows the game's icons. A pick shows at once, with a **Original** button to undo it |
| 7 | Click **Rare** in the table, then **All tiers** under Upload. Then **Ctrl+Z** | Every tier's upload drops by 1, then back. Tiers keep their own curve: it adds the change, not the number |
| 8 | **Ctrl+S** | The line under the title says what it saved. In the Project view: the YAML under `source/resources/r6/tweaks/<your mod>/`, an `.xl` under `source/resources`, and the texts under `source/archive/<your mod>/localization` |
| 9 | Open the YAML | "Made by EDGEhack" at the top; only what you changed; RAM `value: 2` on Rare and `value: -3` on Legendary |

**Part B, in the game**

Timer: in REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step.

| Step | Do | Expect |
|---|---|---|
| 10 | Click **Pack and Play** on the page. Say if it does something other than you expect | REDcode packs the project and gets it into the game. Restart the game if it was running: TweakDB changes load at the start |
| 11 | Load a save. In the launcher, switch on **Console**, and run `await game.player.addItem("Items.OverheatLvl2Program")`, then the same with `Items.OverheatLvl4Program` | Two quickhacks in the backpack. If you still have them from the spikes, no need |
| 12 | Look at Rare in the inventory | Named **Test Heat**, with Short Circuit's item icon. Tooltip: about 260 damage a second, 11 s, upload 1 s |
| 13 | Put Rare in the cyberdeck, scan an enemy, and look at the wheel and the Hacking tab | **Test Heat**, Short Circuit's wheel icon, RAM 8 |
| 14 | Upload it on an enemy | About 1 s to upload; burns for about 11 s |
| 15 | Swap to Legendary | RAM 6 |
| 16 | Quit the game | Tell me what differed. I read TweakXL's log |

| Run | Result |
|---|---|
| 2026-11-04, Part A, by the owner | Pass |
| 2026-11-05, Part B, by the owner, on the dev PC's game 2.5 | Pass, with the project `EDGEhack_Test1`. TweakXL's log reads the YAML with no errors. One observation: in the scanner's Hacking tab, Rare showed 8 s and 0.455 s upload, against 11 s and 1 s in the inventory ([design, "Two places, two numbers"](design.html#two-places-two-numbers)). The timer was not used; nothing depended on it |

## Smoke test

```powershell
npm run build
npm run smoke
```

Runs VS Code (EDGEwave's cached test build when there is one, so it stays apart from the VS Code in use), the built extension and the real REDbridge on the real game, with a stand-in REDcode (`tools/smoke/stub`) holding a scratch project in `%TEMP%\ehsmoke`. It only reads the game. `EH_BRIDGE`, `EH_GAME` and `EH_CODE` name another REDbridge, game or VS Code. Screenshots land in the scratch folder.

It checks that images really load on both pages, the numbers against the game's tooltip, a record link, Edit making the document, inputs reaching the document, a save writing the YAML, the `.xl` and the texts, undo and redo, All tiers, the icon picker, the game's value clearing a change, and Pack and Play asking REDcode to pack. For a new quickhack: the page's button and a name typed in VS Code's box, the document, the mod files written at once with the shared script, no game record changed, the editor's differences, the changed numbers in place when it packs, a used name refused, and the view's Project group.

| Run | Result |
|---|---|
| 2026-11-04, first | Four failures, one bug: two quick changes lost one, since each edit started from a copy of the document that was not yet up to date |
| 2026-11-04, second, with edits one at a time | Pass, every check |
| 2026-11-06, with new quickhacks (EDGEhack 0.0.5) | Pass, every check |

## H2d Spike, second version

The line only on hacks marked by EDGEhack (the owner's choice after the first version, below). In the EDGEdeck library as **EDGEhack H2d spike v2**: the script, and a small YAML that marks only Rare Overheat (`edgehackLine: true` on `QuickHack.OverheatLvl2Hack`). Checked with redscript-cli: no errors alone, none in this file with Codeware's scripts. Keep **EDGEhack H2a spike** on, since it holds the line's text, and the first version off.

**Before you start:** deploy with the game closed.

| Step | Do | Expect |
|---|---|---|
| Timer | In REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below | Marks in the Mod log |
| 1 | Load the save. Put **Rare Overheat** in the cyberdeck, with **Contagion** and **Memory Wipe**. Scan an enemy, and highlight Rare Overheat on the **Hacking** tab | "EDGEhack's spike: this text comes from the mod." in red, above the bullets. This is the mark working |
| 2 | Highlight **Memory Wipe**, then **Contagion** | No red line and no `{float_0}`: the tab as the game shows it, bullets only. This is the marked hack's change put back |
| 3 | Go back and forth between Rare Overheat and Contagion several times | The line comes and goes with the hack, and is always above the bullets. Nothing stays red, jumps or changes order |
| 4 | Swap Rare Overheat for **Epic Overheat**, and highlight it | No line: Epic is not marked, though it shares its text with Rare |
| 5 | Scan a device, such as a camera, and highlight a hack on it | The tab as the game shows it |
| 6 | Quit the game | Tell me anything that looked wrong. I read TweakXL's and redscript's logs |

**After:** turn the spikes off in EDGEdeck and deploy, if you don't want to keep them.

## H2d Spike

The player's line, a hand-written script ([design, "The player's line (H2d)"](design.html#the-players-line-h2d)): every quickhack's description in red, above its effects in the scanner's **Hacking** tab. Checked first with redscript-cli against a copy of the game's scripts: no errors alone, and none in this file with Codeware's scripts. It is in the EDGEdeck library as **EDGEhack H2d spike**: one file, `r6/scripts/EDGEhack/PlayerLine.reds`, which needs redscript. Leave **EDGEhack H2a spike** on for this test.

**Before you start:** deploy with the game closed. If the game shows a script error at start, or scripts stop working, turn the mod off and tell me: that's what the compile check is there to prevent, but the CLI is not the game's own compiler.

The hacks are the worst cases for crowding: the longest lines and the most bullets.

| Step | Do | Expect |
|---|---|---|
| Timer | In REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below | Marks in the Mod log |
| 1 | Load the save. In the launcher, switch on **Console**. Run `await game.player.addItem("Items.BlackWallProgramLvl4")`, then the same with `Items.ContagionLvl4PlusPlusProgram`, `Items.CommsNoiseLvl4PlusPlusProgram`, `Items.MemoryWipeLvl4PlusPlusProgram` and `Items.BlindLvl4PlusPlusProgram`. Keep the Overheat Rare from H2a | The quickhacks in the backpack |
| 2 | Put them in the cyberdeck, as many as it holds, with the Overheat Rare first. Scan an enemy and highlight it in the wheel, on the **Hacking** tab | "EDGEhack's spike: this text comes from the mod." in red, above the effect bullets. That also settles the test text from H2a |
| 3 | Highlight **Reboot Optics** | The shortest line: "Resets a target's optics, causing temporary blindness." How does it look? |
| 4 | Highlight **Sonic Shock** | The most bullets (6) with a line of 82 characters. Does it all fit on screen? |
| 5 | Highlight **Contagion** | A long line (242 characters) that is flavour text rather than a description. Does it fit? Does it read well? |
| 6 | Highlight **Blackwall Gateway** | The longest line (292 characters). This is the worst case for length |
| 7 | Highlight **Memory Wipe** | Its line holds a placeholder: does it show a number, or a literal `{float_0}`? |
| 8 | Move between hacks a few times, and scan a device, such as a camera | The line follows the highlighted hack. A device hack shows its own line, or none. Nothing flickers or jumps |
| 9 | Quit the game | Tell me how crowded it feels, and which hacks looked wrong. A screenshot of the worst one would help |

**After:** turn both spikes off in EDGEdeck and deploy, if you don't want to keep them.

| Run | Result |
|---|---|
| 2026-11-04, by the owner, on the dev PC's game 2.5 | The text all fits, including the longest line and the most bullets. Step 7: Memory Wipe's line showed a literal `{float_0}`, and it repeated what the bullets say. The owner's decision: off for the game's own hacks, on for EDGEhack's. No script errors in the logs. The timer was not used |

## H2a Spike

A hand-written test mod on Overheat, before any editor is built ([design, "H2: plan"](design.html#h2-plan)). The zip is `E:\Modding\Cyberpunk 2077\Projects\EDGEhack_H2a\EDGEhack_H2a_spike.zip`, built by a script from the plan's YAML with its `onscreens` file. It needs TweakXL and ArchiveXL, which are on in the dev PC's loadout, and REDnode's Console to give the items.

**Before you start:** add the zip in EDGEdeck, turn it on and deploy. Use a save you don't mind testing on: the mod changes only TweakDB, and turning it off undoes it, but the items you give yourself stay in that save.

| Step | Do | Expect |
|---|---|---|
| Timer | In REDnode's launcher (F10), switch on **Test timer**, press **Start**, and **Mark** after each step below | Marks in the Mod log |
| 1 | Load the save. In the launcher, switch on **Console**. Run `await game.player.addItem("Items.OverheatLvl2Program")`, then the same with `Items.OverheatLvl3Program` and `Items.OverheatLvl4Program` | Three quickhacks in the backpack |
| 2 | Look at them in the inventory | Rare: named **Spike Heat**, with Short Circuit's item icon. Its tooltip's RAM, upload and damage: note what they say (8, about 1 s, much higher?). Epic and Legendary: still named Overheat, with Overheat's icon |
| 3 | Put only the **Rare** one in the cyberdeck (the game shows one Overheat at a time), find an enemy, scan them and look at the wheel | Named **Spike Heat**, Short Circuit's wheel icon, the text "EDGEhack's spike: this text comes from the mod.", RAM **8** (6 before) |
| 4 | Upload it on an enemy | The upload takes about **1 s** (2 before). They burn for about **8 s** (2 before) and take heavy damage, about 65 a tick four times a second |
| 5 | Swap to **Epic** in the deck and look at the wheel | RAM 7 and upload 2 s as in the game: the tier the mod leaves alone. The name, wheel icon and text are still the spike's, since the wheel's record is shared |
| 6 | Swap to **Legendary** and look at the wheel | RAM **6** (9 before): the negative difference |
| 7 | If a boss or tough named enemy is handy, look at the wheel on them. Skip it if not | Their numbers, if they differ: the Boss action's are unchanged |
| 8 | Quit the game | Tell me what differed. I read TweakXL's log for anything it refused |

**After:** turn the mod off in EDGEdeck and deploy.

| Run | Result |
|---|---|
| 2026-11-04, by the owner, on the dev PC's game 2.5 | Pass. The tooltip's numbers: Rare 263 damage a second (65.625 x 4), 11 s, upload 1 s; Epic, left alone, 92 a second, 5 s, 2 s. Steps 4 to 6 as expected, with Legendary at RAM 6, so a negative difference works. TweakXL's log has no errors. The wheel text did not show because the tab hides its description while the effects list shows (see the player's line). The timer was not used; nothing depended on it. The expected durations in steps 4 were wrong: the base is 5 s, since Overheat adds 3 s from its own stat |

## H1 Read

EDGEhack 0.0.3, built on 2026-11-04 (0.0.2 showed broken images on the page: the webview refused the icons, since the storage folder was allowed under its vscode-userdata URI). Read only: nothing is written to the game, a project or REDcode. The game does not need to run.

**Before you start:** REDcode 0.10.5 or later installed in VS Code, with its game folder set (REDcode's side bar works). Install EDGEhack from the repo's build:

```powershell
code --install-extension "E:\Modding\Cyberpunk 2077\EDGEhack\dist\edgehack-0.0.3.vsix"
```

Then reload VS Code (**Developer: Reload Window**).

| Step | Do | Expect |
|---|---|---|
| 1 | Look at the activity bar | A new icon: a chip with a lightning bolt in the HUD brackets. Hovering it says EDGEhack |
| 2 | Click it | Three views: **Desk** and **Library**, each with a short text saying which phase fills it, and **Quickhacks** |
| 3 | Wait for the Quickhacks view | A progress bar while it reads, up to about 15 seconds the first time (REDbridge loads TweakDB), less if REDcode's TweakDB view was opened already. Then **People** (open), **Devices** and **Vehicles** |
| 4 | Look under People | Four categories: Control Hack, Covert Hack, Damage Hack, Ultimate Hack. 18 quickhacks in all, each with the game's item icon and its number of tiers (Overheat: 6 tiers, Ping: 4, Blackwall Gateway: 3) |
| 5 | Open Overheat's arrow | Six tiers: Common, Uncommon, Rare, Epic, Legendary, Legendary++, each with its record (`OverheatProgram` ... `OverheatLvl4PlusPlusProgram`) |
| 6 | Click **Overheat** | A tab opens: Overheat's icon in a yellow frame, "Quickhack · Damage Hack · 6 tiers", "Read-only: the game's own quickhack", six tier buttons with **Legendary++** lit |
| 7 | Look at Numbers | One column per tier. RAM 3, 4, 6, 7, 9, 9; Upload 2 s; Cooldown none; Duration 2 s; Damage from 7.15 to 29.875 thermal every 0.25 s; Against bosses with each tier's RAM and 3 s |
| 8 | Point at a RAM number with a small `*` | A tooltip: "Scaled in the game by V's Memory Cost Reduction, its own Memory Cost Modifier, the target's Hacking Resistance, ..." |
| 9 | Click **Rare** | The Rare column turns yellow, and the panels below show Rare: Texts (name, description, wheel text, tooltip lines), Icons (Item, Wheel, and the burning icon "on the target's status bar"), Effects (Overheat: on the target, Burning, lasts 2 s, stacks 2, 15.625 thermal damage every 0.25 s), Works on (three conditions), Spread, While equipped, Get it (crafting spec: 30 Tier 3 Quickhack Components) |
| 10 | Click **record** beside the Overheat effect | REDcode's record page opens on `BaseStatusEffect.OverheatLevel2` |
| 11 | Back on the Overheat tab, open **Every quickhack also** and **Advanced** | Five shared effects; then about 75 records, each a link to REDcode |
| 12 | In the Quickhacks view, click the **Epic** tier under Short Circuit | Short Circuit's tab opens with **Epic** lit; its effects show Overload Level 3 (150 electric) and EMP (4.8 electric every 0.2 s, with its stat changes) |
| 13 | Click the funnel in the view's title, type `memory` | Only Memory Wipe is left, under Covert Hack. The view's title says the filter. Clear it with the button that replaced the funnel |
| 14 | Open **Devices** and click **Broadcast: Suicide** | A tab: "Device hack · 1 tier", RAM 6, upload 0.5 s, the wheel icon, no item icon, "Comes with the cyberdeck" |
| 15 | Open REDcode's side bar, its **TweakDB** view, filter it for `BossOverheatLvl2Hack` and right-click the record | **Open in EDGEhack** is in the menu; it opens (or shows) the Overheat tab |
| 16 | In REDcode's TweakDB view, right-click any record that is not a quickhack (filter for `Items.money`) and choose **Open in EDGEhack** | A message: "Items.money is not a quickhack ..." |
| 17 | Command Palette: **EDGEhack: Open a Quickhack...**, type `Items.BlindLvl2Program` | Reboot Optics opens with **Rare** lit |
| 18 | Right-click **Contagion** in the Quickhacks view, choose **Open the Record in REDcode** | REDcode's record page opens on Contagion's top tier item |

| Run | Result |
|---|---|
| 2026-11-04, EDGEhack 0.0.2 | Stopped at the page: every icon on it was a broken image (the webview refused them, the storage folder being allowed under its vscode-userdata URI). The tree showed its icons |
| 2026-11-04, EDGEhack 0.0.3 | Pass, all 18 steps, by the owner |

## H1 outside VS Code

The reader, catalog and icons bundled from `src/` and run against the real REDbridge (REDbridge 0.11.0 on game 2.5), read only. The scripts are in the session's scratchpad (`qh/e2e.ts`, `qh/pageshot.ts`); to run again, rebuild them from this description: a small JSON-RPC client over REDbridge's stdio standing in for REDcode's bridge client, then `readCatalog`, `readFamily` for every family, `readAction` for a few device hacks, `Icons.file` for each tier's icons, and the page's `render` written to an HTML file for headless Chrome.

| Run | Result |
|---|---|
| 2026-11-04, first | 18 families, 66 device and 5 vehicle hacks, every family read; three families short of a tier (items with no action of their own counted), Overheat's damage read 3 from Epic up (only the first modifier), three `!OBSOLETE` device hacks listed |
| 2026-11-04, second, after the fixes | 18 families with every tier, 63 device and 4 vehicle hacks, Overheat 23 thermal at Epic, 36 icons cut, no problems. The page for Overheat and Broadcast: Suicide looked right in headless Chrome |

## Type check, build and unit tests

```powershell
npm run typecheck
npm run build
npm test
```

The **Check** workflow runs the same on every push to `main`. The tests are pure: no VS Code and no game. They read made-up records in the game's shape (`test/fixture.ts`), never game data.
