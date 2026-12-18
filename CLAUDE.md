# CLAUDE.md

Guidance for Claude Code working in this repo. See `README.md` for the user-facing overview.

## What this is

A Windows companion app for **EverQuest Legends (EQL): Rulers of Kunark** that tracks all 16 class epic quests. It tails the player's EQL log for zone changes and loot, reads `/outputfile inventory` files, and checks off epic steps automatically. The owner (Travis) plays the game and tests releases. He's newer to coding, so explain changes in plain language.

## Stack and layout

- **.NET 8**, WPF window hosting **WebView2**. The UI is plain HTML/CSS/JS in `src/EqlEpicTracker/wwwroot/`, served from the virtual host `https://app.eqltracker/`.
- `src/EqlEpicTracker.Core/` (net8.0, no Windows dependencies, unit-tested):
  - `LogParser.cs`: parses log lines (`ParseLine`), strips instance suffixes from zone names (`CleanZone`), and finds the log/inventory files for each character.
  - `InventoryParser.cs`: reads `<Name>-Inventory.txt`, which is tab-separated: Location, Name, ID, Count, Slots.
  - `AchievementsParser.cs`: reads `<Name>_<server>-Achievements.txt` (which class epics are complete).
  - `Tracker.cs`: polls the log (750 ms) and the inventory file (3 s), and does the full-log history scan. It raises `char`, `zone`, `loot` and `inventory` events.
  - `GameFolder.cs`: auto-detects the game folder (Daybreak default, Program Files, Steam `libraryfolders.vdf`).
  - `AppFiles.cs`: data paths, the app log, and settings. It also imports from the old Electron build (`%AppData%\kunark-epic-tracker`).
- `src/EqlEpicTracker/` (net8.0-windows, WPF):
  - `Program.cs`: `VelopackApp.Build().Run()` must stay the first thing in `Main`.
  - `MainWindow.cs`: the WebView2 host and the JS bridge's method handlers (`state:load`, `state:save`, `folder:choose`, `log:scan`, `inv:rescan`, `update:apply`, …).
  - `Updater.cs`: Velopack auto-update from GitHub Releases.
- `wwwroot/`:
  - `bridge.js`: talks to `MainWindow.cs` through `chrome.webview.postMessage`. Calls go out as `{kind:"call", id, method, arg}`; replies, events and status messages come back.
  - `data.js`: all quest data (see below).
  - `legacy-ids.js`: map from old step ids to current ones (see below).
  - `deps.js`: step order for the Route tab (`window.EQ_DEPS`): for each class, which steps must be done before each step (`after`), and fallback steps left out of the route (`optional`). Written by hand from the EQProgression guides.
  - `tips.js`: per-step tips (`window.EQ_TIPS`), keyed by class then step id without the class prefix (like `deps.js`). Each tip is `[text, source]`, where source is `"ep"` (the class's EQProgression guide), `"wiki"` (its eqlwiki page), `"discord"` (the EQ Legends Discord server, shown without a link) or a full URL. When adding a new batch of r/eqlegends tips, set `window.EQ_REDDIT_CHECKED` at the top of `tips.js` to the date Reddit was searched; Settings shows it. Paraphrase; never copy guide text.
  - `story.js`: the storyline for each class (`window.EQ_STORY`), shown at the bottom of the class page, with an `az` link to the class's Allakhazam quest page (the only link in that box).
  - `app.js`: the UI (tabs Here / By class / By zone / Activity / Settings), per-character profiles, and item matching. Item name variants live in `ITEM_ALIAS` and zone name variants in `ZONE_ALIAS`. Multi-count requirements live in `REQS`/`reqsFor`, which feed `haveCount` and `stepState`. Event handlers are `onLoot`/`onInventory`.
- `tests/EqlEpicTracker.Core.Tests/`: a dependency-free test runner (a console app, no xUnit/NUnit), including an end-to-end run against a fake game folder.

## Commands

```
dotnet run --project tests/EqlEpicTracker.Core.Tests    # run the tests; must all pass
dotnet run --project src/EqlEpicTracker                  # run the app (Windows only)
```

Set `EQL_EPIC_TRACKER_DATA` to a scratch folder to keep test runs away from the real `%AppData%\EqlEpicTracker` progress.

Real game files for checking parser changes, read-only, never edit: `Logs\eqlog_<Name>_<server>.txt` and `<Name>-Inventory.txt` in the EQL game folder.

## Quest data rules (`data.js`)

- **EQProgression is the primary source**, not the EverQuest Legends Wiki (eqlwiki). Use the EQProgression 1.0 epic guides: https://www.eqprogression.com/everquest-1-0-epics/
- Each class entry has these fields:
  - `ep`: its EQProgression guide URL. Paladin also has `ep2`, the four part guides.
  - `u`: its eqlwiki page slug, shown as a smaller secondary link.
  - `diff`: a list of plain-language notes wherever eqlwiki disagrees with EQProgression about the quest itself (steps, routes, items). Never silently pick one source.
  - A disagreement about a single step's details (a location, a drop source, a spawn, whether it's optional) goes in that step's tips in `tips.js` instead, one tip per source, not in `diff`. Travis's choice: keep the `diff` box short.
  - `k`, `n`, `w`, `st`, `fin`, `note`, `s`: key, name, weapon, start, finish, note, and sections. Each section is `[sectionName, [[item, source, zone], ...]]`.
- **Name every item in a step's source text.** Write "Kelkim Menkia (turn in the Onyx Drake Gut, Red Wurm Gut and Chromodrac Gut)", never "(three guts)" or "(both scales)". Use the exact step titles of the earlier steps (the ones in that step's `deps.js` entry). The zone is shown by the app next to the text (By class and Route), so don't repeat it in the source.
- Ignore eqlwiki "Out of Era" banners. The pages just haven't been updated for Rulers of Kunark.
- Zone names must match a zone in `CONT` (or a `ZONE_ALIAS`) so the "Here" tab finds them. Luclin zones (Beastlord) go under **"Luclin (unconfirmed)"** because Legends hasn't placed them yet.
- Known Legends changes:
  - Dirkog was removed, so the 500pp step goes to Dason Goldblade.
  - Drusilla (Karnor's Castle raid boss, entered from the voidling outside) replaced the Venril Sathir remains event, so she drops the Druid/Ranger Pulsing Green Stone; their Firefly Globe + Resurrection step is `optional` in `deps.js`.
  - Rulers of Kunark replaced Firiona Vie with Tomar's Terrorfields. The zone is labelled "Tomar's Terrorfields (old Firiona Vie)" in `data.js`; `ZONE_ALIAS` maps both the new in-game name and "Firiona Vie" to it.
  - Many Beastlord steps moved to Kunark zones, but which zones isn't confirmed yet. Keep them under "Luclin (unconfirmed)" with "players report" tips until it is.
- When checking a guide, read the whole page. Summaries have missed steps before (the Cleric Pearlescent Fragment, the Paladin SoulFire chain).

## Step ids and saved progress, important

- Step ids are **name-based**: `<classkey>:<slug(item name)>`, with `-2`, `-3`, … for duplicates in the same class. Players' saved progress is keyed by these ids.
- **If you rename, reorder or remove a step, add the old id → new id to `legacy-ids.js`** (`window.EQ_LEGACY_IDS`). `migrateIds()` in `app.js` applies it on load. Never break existing saves.
- Old position-based ids (`cleric-0-3`) are already in the map. Leave them there.
- `deps.js` is keyed by step id too. When you add, rename or remove a step, update its entries there: a new step with no entry is treated as "can be done any time". The app warns in the console about unknown ids.
- `tips.js` is keyed by step id too: move a step's tips when you rename it.

## Item counts

- Steps that need several of an item (e.g. 4 Pearlescent Fragments) use `REQS`.
- "Have" = the latest inventory count (stacks summed) **plus** loot logged after that inventory file's modified time. Don't use `max()`: it undercounts.
- A step auto-checks only when every part is met. The UI shows `have / need`.
- Auto-checks only touch the player's **starred** classes, and each one is logged in Activity with Undo.
- **Earlier steps follow the item.** When a step auto-checks (all its parts met), `checkHits` also ticks every earlier step it builds on, following `deps.js` `after` back to the start of the quest line (`earlierSteps`), skipping `optional` ones. They're tagged `auto = 'pre'` (shown as "earlier step"), included in the same Undo, and done once per step (`prof.pre`) so a step the player unticks stays unticked. So keep `deps.js` accurate: a wrong `after` entry now ticks real steps by mistake.
- To test this logic without the Windows app: load `index.html` in headless Edge with a stub `window.chrome.webview` (the page's CSP only allows external scripts, so put the stub and driver in `.js` files and allow `file:` in a throwaway copy's CSP).

## Log formats the parser handles

- Zone: `You have entered X.` Instance suffixes like `Karnor's Castle 2 (Refined)` or `Chardok - Solo 4 (Refined)` are stripped to the base zone.
- Loot: `--You have looted a X from Y.--`, `You looted N X from …`, `You have been given: X`, `You have scrounged up X` (forage), `You receive X from Y`.
- Achievements file `<Name>_<server>-Achievements.txt` (game folder, next to the inventory files): category headings have no marker; an achievement is `C` or `I` + tab + name, its tasks `C`/`I` + two tabs + text. `AchievementsParser` (Core) keeps the epic ones and `Tracker.PollInventory` emits an `achievements` event; `onAchievements` in `app.js` checks off a whole class when `<Class> Epic 1.0`, `Collections: <Class> Epic` or a `Complete <Class> Epic` task is complete (`auto = 'ach'`, any class, starred or not: it's the game's own word), or one weapon plus its earlier steps for an `Obtain <weapon>` task.
- Same-named items: steps in one class that want the identical item (`twinGroup`: the Monk's two Metal Pipes) are only checked from bags once you hold one per step; a fresh loot is matched by zone and mob (`attributeTwin`) and says so in Activity if it can't tell.
- Either/or choices live in `deps.js` `paths` (Monk robe, Warrior blade). `steps()` leaves out the steps of the options the player didn't pick, and `afterOf()` is the one place that answers "what comes before this step" (use it, not `d.after`), swapping in an option's `standIn`.
- `story.js` holds each epic's retelling (`window.EQ_STORY`, shown by `storyBox`), retold from the NPC conversations on the class's Allakhazam quest page (`everquest.allakhazam.com/db/quest.html?quest=N`, N in `az`). Always our own words: paraphrase what the NPCs say, never paste dialog or guide text. Allakhazam describes the original game, so mention a Legends change (Drusilla, Tomar's Terrorfields) where we know it.
- Hand-ins: `You offered N X to NPC.` (one per item put in the trade window), `You complete the trade with NPC.` and `You have cancelled the trade.`. The log never says what the NPC gives back, so `app.js` (`onOffer` / `onTrade` / `inferHandIns`) guesses: a step is checked off (`auto = 'trade'`, tag "from turn-in") when the NPC is named in its source text, everything offered is something it builds on (its `deps.js` prerequisites), and every prerequisite its source text names was offered in full. Partial, wrong-NPC and cancelled trades do nothing. An inventory read later turns the tag into "from inventory". That's why step sources must name their items and NPC (see the rule above).
- Upgraded items: names carry a suffix, `Slime Blood of Cazic-Thule +4` (inventory files, loot lines, offers). Picking up another copy fuses it: `You looted a X +1 from Y to create a X +6`. The suffix is not part of the name: `LogParser` strips it into `Plus` (the level it became), and `norm()` in `app.js` drops a trailing `+N` so all matching ignores it. The app still remembers every copy's level (`heldCopies` from the inventory file, loot entries `[ts, count, plus]` newer than it) and `copyInfo` / `copyList` / `copyNote` turn that into the step tag ("2 copies (+9, +2)", "+4 copy") and the Activity note. A tag shows for any upgraded copy or more copies than the step needs. Collapsing of finished By-class sections lives in `renderDetail` (`secOpen` keeps what the player chose).
- Add a test in `tests/` for any new line format.

## Build and release

- `.github/workflows/build.yml` (windows-latest) runs on every push: tests, `dotnet publish -r win-x64`, `vpk pack --runtime win-x64 --framework net8.0-x64-desktop,webview2`. It uploads the installer as a run artifact.
- **Releases** are published by Velopack to GitHub Releases. Installed copies auto-update from there. Two ways to publish:
  - push a tag `vX.Y.Z`, or
  - Actions → Build → Run workflow with `release_version` = `X.Y.Z`.
- Bump the version for every release; never reuse one. Check the latest release before picking the next number.
- **Release steps for Claude Code cloud sessions.** Pushing tags is blocked from these sessions, and the release step always tags the newest commit on `main`. So when Travis says "release it":
  1. Do the work and commit it on the session branch, as usual.
  2. Fast-forward `main` to the branch (`git push origin <commit>:refs/heads/main`). Travis's "release it" counts as permission to do this. If `main` has commits the branch lacks, merge `main` into the branch first.
  3. Start the release on `main`, never on the session branch: `gh api -X POST repos/thunnings/eql-epic-tracker/actions/workflows/build.yml/dispatches -f ref=main -f 'inputs[release_version]=X.Y.Z'`.
  4. Wait for the run to finish, then check that the release's assets are there and that the `vX.Y.Z` tag points at the commit you pushed.
- Keep the Velopack NuGet package on `1.*` to match the `vpk` 1.x CLI.
- Keep the GitHub Actions on their Node 24 versions (checkout@v7, setup-dotnet@v6, upload-artifact@v7).

## Session notes

- **Cloud vs local sessions.** Cloud sessions run on Linux, so they can't run the Windows app; they check UI changes in headless Playwright with a stubbed `window.chrome.webview`, and GitHub Actions builds the real app. Use them for data, guide and tips work. Use a local session on Travis's Windows PC to test in the real running app (update checks, log reading, window behavior).
- **Reaching the guides.** Cloud sessions reach www.eqprogression.com and eqlwiki.com only in the "EQL-Epic-Tracker" cloud environment, which allows those hosts. There, `curl` works but the web-fetch agent may not.
- **Reddit is blocked** for Claude's web tools everywhere (Reddit refuses them), so don't try to work around it. Reddit tips come from Travis pasting posts into chat; cite the post's URL as the tip's source, and the app shows it as "r/eqlegends".


- After changing `data.js` or `app.js`, run the app and check the affected class/zone pages.
- After changing Core, run the tests.
- Commit messages: a short imperative summary line, plus a body that explains why when that isn't obvious.
- Update `README.md` when user-visible behavior changes.
- Not affiliated with Daybreak, Game Jawn or EQProgression. Don't add their logos or copied guide text; link to the guides instead.
