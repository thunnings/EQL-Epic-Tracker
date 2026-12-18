# EQL Epic Tracker

A Windows companion for **EverQuest Legends: Rulers of Kunark** that tracks all 16 class epic quests. It reads your EQL log and `/outputfile inventory` files, checks off epic items as you loot them, and always shows what to look for in the zone you're in.

## Install

Download **`EqlEpicTracker-win-Setup.exe`** from the [latest release](https://github.com/thunnings/EQL-Epic-Tracker/releases/latest) and run it. It installs for your Windows user only, with no admin prompt. It also installs the .NET 8 Desktop Runtime and WebView2 if they're missing.

After that, the app updates itself: it checks GitHub when it starts and every 4 hours while it stays open, and **Settings → Check for updates** checks right away. When a new version is downloaded, an orange **"restart to install"** button appears in the header. If you just close the app, the update installs then.

The app isn't code-signed, so Windows SmartScreen warns on first install: click **More info → Run anyway**.

## In game

| Type this | What the tracker does with it |
|---|---|
| `/log on` | Starts `Logs\eqlog_<Name>_<server>.txt`. The tracker follows your zone and loot from it. |
| `/outputfile inventory` | Writes `<Name>-Inventory.txt` to the game folder. Epic items already in your bags or bank get checked off. Run it again any time. |

The app looks for the game folder on its own: Daybreak's default install folder, Program Files, and your Steam libraries. If it can't find it, use **Settings → Choose folder…**.

## Features

- **Here**: the zone you're in, with every epic step there for your starred classes. It jumps to this page when you zone. Instance names like *Karnor's Castle 2 (Refined)* are recognized.
- **By class / By zone**: full checklists for all 16 epics, searchable, with a Kunark-only filter. On **Here** and **By zone**, steps you've finished stay visible in a "done" section below the ones still to do (tick *Hide done* on By zone to drop them). On **Here** and **By zone**, items shown in gold need an earlier step of the same quest first, with a "Needs first" line naming it.
- **Tips**: most steps have a **Tips** link that opens notes on where the mob or item spawns, placeholders and respawn times, how to make it drop, and shortcuts. Each tip names its source (EQProgression or the EQL Wiki) with a link to the guide.
- **Route**: a zone-by-zone path through the epics of your starred classes. Each stop lists everything you can do in that zone once the earlier stops are done, so turn-ins that unlock the next part of a quest land in the right order. Stops are ordered to get the most done per zone and to cut down on trips back. **Re-plan from where I am** plans only what you have left, starting in the zone you're in; **Show the full plan** goes back to the whole route.
- **Auto-checking**: steps are checked off from loot, forage, *You have been given*, and inventory files. The game never logs what an NPC hands back after a turn-in, so the tracker also watches what you hand over (*You offered ... to ...*, then *You complete the trade*): if it's exactly what a step asks for, that step is checked off with a **from turn-in** tag and a note in Activity to run `/outputfile inventory` in game to confirm. The tag turns into *from inventory* once an inventory file shows the item. This can be switched off in Settings. When you hold an item that needed earlier steps (you did them while the tracker wasn't watching, handed things in, or found another way around), those earlier steps are checked off too and tagged *earlier step*. Every auto-check appears in **Activity** with an **Undo** button that takes back the item and its earlier steps together. An earlier step you untick yourself stays unticked.
- **Achievements file**: if the game has written `<Character>_<server>-Achievements.txt` (same place as the inventory files), the tracker reads it. A class epic the achievements list as complete has all its steps checked off for that character, tagged *epic done*, even if you did it on another computer or with the tracker closed. A lone "Obtain <weapon>" entry checks off that weapon and the steps before it. It's re-read whenever the file changes, and Settings has a switch.
- **Either/or choices**: some epics can be done two ways. The Monk's Robe of the Lost Circle comes from a brother's drop *or* from crafting it; the Warrior's Ancient Sword Blade comes from killing Denkin *or* the trade route. Pick one at the top of the class page and the other way's steps disappear from every list, count and route.
- **Storyline**: at the bottom of each class page, *The story of the …* retells the epic in order, including what the NPCs say (in our own words), with a link to the class's Allakhazam quest page for the exact dialog. In the By class tab, each step now comes after the steps it needs, so a crafted item is listed before the quest that uses it.
- **Same-named items**: when two steps want an item with the same name (the Monk's two Metal Pipes, from Karnor's Castle and Chardok), a drop is matched to the step by where you looted it.
- **Upgraded items and spare copies**: an item upgraded to *+1*, *+2*… counts the same as a base one. If you hold an upgraded copy, or more copies than the step needs, the step gets a tag listing every copy and its level (like **2 copies (+9, +2)**, **+4 copy**, or **2 copies (2× base)**), and Activity notes it, in case you want an un-upgraded one for a hand-in.
- **Finished sections fold away**: on **By class**, a section of the guide (like *Page 24 Top*) collapses once every step in it is done. Click its heading to open it again.
- **Per-character progress**: each character's progress is kept separately. The app switches when you log into another character.
- **Past loot**: **Settings → Scan this whole log** picks up loot from before the tracker was running.
- **Upgrading from the Kunark Epic Tracker (Electron) build**: your game folder and progress are imported automatically on first run.

Star your character's class. Auto-checking only touches starred classes, so a Bard's Red Dragon Scales won't tick a Warrior step.

**Beastlord:** its epic is new to Legends. In the original game, several of its steps were in Luclin zones, which don't exist in Legends yet. Those steps are listed under **Luclin (unconfirmed)** with their original locations. When you find where Legends put them, add the real step with **Add a step**.

## Files

| What | Where |
|---|---|
| Progress | `%AppData%\EqlEpicTracker\tracker-state.json` |
| Settings | `%AppData%\EqlEpicTracker\settings.json` |
| App log, for troubleshooting | `%LocalAppData%\EqlEpicTracker\app.log` (also via **Settings → Open the app log**) |

## Development

| Path | What it is |
|---|---|
| `src/EqlEpicTracker.Core` | Log/inventory parsing, game-folder detection, log tailing. Plain .NET 8. |
| `src/EqlEpicTracker` | WPF window hosting WebView2. `wwwroot/` holds the UI. `bridge.js` connects it to `MainWindow.cs`. |
| `src/EqlEpicTracker/wwwroot/data.js` | Quest steps. |
| `src/EqlEpicTracker/wwwroot/app.js` | UI, item matching (`ITEM_ALIAS`) and zone-name matching (`ZONE_ALIAS`). |
| `tests/EqlEpicTracker.Core.Tests` | Dependency-free test runner. Includes an end-to-end run on a fake game folder. |

To run locally (Windows, .NET 8 SDK):

```
dotnet run --project tests/EqlEpicTracker.Core.Tests
dotnet run --project src/EqlEpicTracker
```

The GitHub Actions workflow builds an installer on every push; download it from the run's **Artifacts**.

To publish a release, go to **Actions → Build → Run workflow** and enter a version such as `1.0.1`. Pushing a tag like `v1.0.1` works too. Installed copies update to the new release automatically.

Quest data follows the [EQProgression 1.0 epic guides](https://www.eqprogression.com/everquest-1-0-epics/), checked step by step (Dec 2026). Each class in the app links its EQProgression guide, with its EverQuest Legends Wiki page underneath, and lists where the two differ. Many steps also have player tips from r/eqlegends, each linked to its thread; Settings shows when Reddit was last searched for them. Step ids are based on item names, and renamed steps are migrated, so saved progress carries over. Not affiliated with Daybreak, Game Jawn or EQProgression.
