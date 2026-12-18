// Dependency-free test runner: `dotnet run --project tests/EqlEpicTracker.Core.Tests`. Exit code 1 on any failure.
using System.Text.Json;
using EqlEpicTracker.Core;

int failed = 0, passed = 0;
void Check(string name, bool ok, string detail = "")
{
    if (ok) passed++;
    else { failed++; Console.WriteLine($"FAIL {name} {detail}"); }
}
void Eq<T>(string name, T actual, T expected) => Check(name, EqualityComparer<T>.Default.Equals(actual, expected), $"expected '{expected}' got '{actual}'");
string L(string body) => "[Wed Dec 09 06:31:12 2026] " + body;

// ---------- log lines ----------
var z = LogParser.ParseLine(L("You have entered The Estate of Unrest 4 (Refined)."));
Eq("zone instance suffix", z?.Zone, "The Estate of Unrest");
Eq("zone raw kept", z?.Raw, "The Estate of Unrest 4 (Refined)");
Eq("zone solo suffix", LogParser.ParseLine(L("You have entered Chardok - Solo 4 (Refined)."))?.Zone, "Chardok");
Eq("zone plain", LogParser.ParseLine(L("You have entered Lake of Ill Omen."))?.Zone, "Lake of Ill Omen");
Check("levitation area ignored", LogParser.ParseLine(L("You have entered an area where levitation effects do not function.")) == null);
var t = LogParser.ParseLine(L("You have entered Lake of Ill Omen."))!.Ts;
Eq("timestamp", DateTimeOffset.FromUnixTimeMilliseconds(t).ToLocalTime().ToString("yyyy-MM-dd HH:mm:ss"), "2026-12-09 06:31:12");
var l1 = LogParser.ParseLine(L("--You have looted a Fleshbound Tome from a dark elf corruptor's corpse.--"));
Eq("classic loot item", l1?.Item, "Fleshbound Tome");
Eq("classic loot from", l1?.From, "a dark elf corruptor's corpse");
Eq("classic loot no from", LogParser.ParseLine(L("--You have looted an Eye of Kaiaren.--"))?.Item, "Eye of Kaiaren");
var l2 = LogParser.ParseLine(L("You looted 3 Mote of Major Potential from Reward Chest and stored it in your currency"));
Eq("eql loot item", l2?.Item, "Mote of Major Potential");
Eq("eql loot count", l2?.Count, 3);
Eq("eql loot article", LogParser.ParseLine(L("You looted a Bloodbeast Tooth from an impervious bloodbeast's corpse."))?.Item, "Bloodbeast Tooth");
var g = LogParser.ParseLine(L("You have been given: Void-Touched Potential"));
Eq("given", g?.Item, "Void-Touched Potential"); Eq("given via", g?.Via, "given");
var f = LogParser.ParseLine(L("You have scrounged up a Rose of Firiona."));
Eq("forage", f?.Item, "Rose of Firiona"); Eq("forage via", f?.Via, "forage");
Eq("receive", LogParser.ParseLine(L("You receive a Worn Note from Telin Darkforest."))?.Item, "Worn Note");
Check("money ignored", LogParser.ParseLine(L("You receive 3 platinum, 2 gold from the corpse.")) == null);
Check("money ignored 2", LogParser.ParseLine(L("You receive 12 platinum from Kargek.")) == null);
Check("garbage ignored", LogParser.ParseLine("garbage") == null);
Check("chat ignored", LogParser.ParseLine(L("Kaelar says, 'You have entered my heart.'")) == null);
// upgraded items (lines copied from a real EQL log): the suffix is not part of the name
var u1 = LogParser.ParseLine(L("You looted a Slime Blood of Cazic-Thule +1 from Dread's corpse to create a Slime Blood of Cazic-Thule +6"));
Eq("upgraded loot name", u1?.Item, "Slime Blood of Cazic-Thule"); Eq("upgraded loot level is the result", u1?.Plus, 6); Eq("upgraded loot from", u1?.From, "Dread's corpse");
var u2 = LogParser.ParseLine(L("You looted a Spiroc Wingblade from The Spiroc Lord's corpse to create a Spiroc Wingblade +1"));
Eq("new upgradable item name", u2?.Item, "Spiroc Wingblade"); Eq("new upgradable item level", u2?.Plus, 1); Eq("new upgradable item from", u2?.From, "The Spiroc Lord's corpse");
var u3 = LogParser.ParseLine(L("You looted a Soul Leech, Dark Sword of Blood +3 from Cazic-Thule's corpse to create a Soul Leech, Dark Sword of Blood +3"));
Eq("comma in name kept", u3?.Item, "Soul Leech, Dark Sword of Blood");
Eq("classic loot with suffix", LogParser.ParseLine(L("--You have looted a Jade Reaver +2 from a black reaver's corpse.--"))?.Item, "Jade Reaver");
Eq("classic loot suffix level", LogParser.ParseLine(L("--You have looted a Jade Reaver +2 from a black reaver's corpse.--"))?.Plus, 2);
Eq("plain loot has no level", LogParser.ParseLine(L("You looted a Bloodbeast Tooth from an impervious bloodbeast's corpse."))?.Plus, 0);
Eq("given with suffix", LogParser.ParseLine(L("You have been given: Fleshbound Tome +1"))?.Item, "Fleshbound Tome");
// handing items to an NPC (lines copied from a real EQL log)
var o1 = LogParser.ParseLine(L("You offered 1 Red Wurm Gut to Kelkim Menkia."));
Eq("offer type", o1?.Type, "offer"); Eq("offer item", o1?.Item, "Red Wurm Gut"); Eq("offer count", o1?.Count, 1); Eq("offer npc", o1?.From, "Kelkim Menkia");
var o2 = LogParser.ParseLine(L("You offered 4 Pearlescent Fragment to Zordak Ragefire."));
Eq("offer count 4", o2?.Count, 4); Eq("offer item 4", o2?.Item, "Pearlescent Fragment");
var o3 = LogParser.ParseLine(L("You offered 1 Note to Baenar to Baenar Swiftsong."));
Eq("offer item with 'to' in the name", o3?.Item, "Note to Baenar"); Eq("offer npc after 'to' item", o3?.From, "Baenar Swiftsong");
Check("offered coin ignored", LogParser.ParseLine(L("You offered 100 platinum to Kargek Redblade.")) == null);
var td = LogParser.ParseLine(L("You complete the trade with Kelkim Menkia."));
Eq("trade type", td?.Type, "trade"); Eq("trade npc", td?.From, "Kelkim Menkia");
Eq("trade cancelled", LogParser.ParseLine(L("You have cancelled the trade."))?.Type, "tradecancel");
Check("npc speech ignored", LogParser.ParseLine(L("Kelkim Menkia snatches the gut strings from your hand.  'You offered 1 gut to me.'")) == null);

// ---------- file names ----------
Eq("log name char", LogParser.LogFileInfo("eqlog_Kaelar_legends.txt")?.Char, "Kaelar");
Eq("log name server", LogParser.LogFileInfo("eqlog_Kaelar_legends.txt")?.Server, "legends");
Eq("inv name 1", LogParser.InventoryFileChar("Kaelar-Inventory.txt"), "Kaelar");
Eq("inv name 2", LogParser.InventoryFileChar("Kaelar_legends-Inventory.txt"), "Kaelar");
Eq("inv name 3", LogParser.InventoryFileChar("Kaelar-Inventory-20261209-063000.txt"), "Kaelar");
Check("inv name other", LogParser.InventoryFileChar("eqclient.ini") == null);

// ---------- inventory ----------
var inv = InventoryParser.Parse("Location\tName\tID\tCount\tSlots\r\nCharm\tEmpty\t0\t0\t0\r\nGeneral1\tBackpack\t17005\t1\t8\r\nGeneral1-Slot1\tShiny Tin Bowl\t12345\t1\t0\r\nBank3-Slot2\tRed Dragon Scales\t222\t2\t0\r\n");
Eq("inventory count", inv.Count, 3);
Eq("inventory name", inv[1].Name, "Shiny Tin Bowl");
Eq("inventory qty", inv[2].Count, 2);
Eq("inventory loc", inv[2].Loc, "Bank3-Slot2");

// ---------- achievements file (format copied from a real one) ----------
var achText = "General: Class\r\nI\tRanger Epic 1.0\r\nI\t\tObtain Earthcaller\r\nC\t\tObtain Swiftwind\r\nC\tBard Epic 1.0\r\nC\t\tObtain the Singing Short Sword\r\nI\tAn Epic Request\r\nI\t\tEarn the right to request ornamentations of your epic 1.0.\r\nI\tCollections: Class Epic Weapons\r\nC\t\tComplete Bard Epic\r\nI\t\tComplete Cleric Epic\r\nC\tCollections: Bard Epic\r\nC\t\tComplete Bard Epic\r\nI\tRace Unlock - Gnome\r\nI\t\tGet maximum faction with Gem Choppers.\r\n";
var achs = AchievementsParser.Parse(achText);
Eq("achievements parsed", achs.Count, 6);
Eq("achievement complete flag", achs.First(a => a.Name == "Bard Epic 1.0").Complete, true);
Eq("achievement incomplete flag", achs.First(a => a.Name == "Ranger Epic 1.0").Complete, false);
Eq("achievement tasks", string.Join("|", achs.First(a => a.Name == "Ranger Epic 1.0").Tasks.Select(t => t.Text + ":" + t.Complete)), "Obtain Earthcaller:False|Obtain Swiftwind:True");
var epics = AchievementsParser.EpicOnes(achs);
Eq("only epic achievements", string.Join("|", epics.Select(a => a.Name)), "Ranger Epic 1.0|Bard Epic 1.0|Collections: Class Epic Weapons|Collections: Bard Epic");
Eq("achievements file char", AchievementsParser.FileChar("Exanel_freeport-Achievements.txt"), "Exanel");
Check("not an achievements file", AchievementsParser.FileChar("Exanel_freeport-Inventory.txt") == null);

// ---------- tracker end to end on a fake game folder ----------
var root = Path.Combine(Path.GetTempPath(), "eqlt-" + Guid.NewGuid().ToString("N"));
var game = Path.Combine(root, "EverQuest Legends");
var logs = Path.Combine(game, "Logs");
Directory.CreateDirectory(logs);
var logFile = Path.Combine(logs, "eqlog_Kaelar_legends.txt");
File.WriteAllText(logFile, L("Welcome to EverQuest!") + "\r\n" + L("You have entered East Cabilis.") + "\r\n" + L("--You have looted a Jade Reaver from a black reaver's corpse.--") + "\r\n");
File.WriteAllText(Path.Combine(game, "Kaelar-Inventory.txt"), "Location\tName\tID\tCount\tSlots\r\nGeneral1-Slot1\tShiny Tin Bowl\t2\t1\t0\r\n");
File.WriteAllText(Path.Combine(game, "Kaelar_legends-Achievements.txt"), achText);

var tr = new Tracker();
var events = new List<string>();
int statusCount = 0;
tr.EventsReady += b => events.AddRange(b.Select(e => JsonSerializer.Serialize(e)));
tr.StatusChanged += () => statusCount++;
Eq("logs dir found", GameFolder.LogsDirFor(game), logs);
Eq("logs dir direct", GameFolder.LogsDirFor(logs), logs);
tr.SetGameDir(game);
tr.PollLog();
Check("char event", events.Any(e => e.Contains("\"type\":\"char\"") && e.Contains("\"char\":\"Kaelar\"")), string.Join("\n", events));
Check("initial zone", events.Any(e => e.Contains("\"zone\":\"East Cabilis\"") && e.Contains("\"initial\":true")), string.Join("\n", events));
Check("history loot not replayed", !events.Any(e => e.Contains("Jade Reaver")));
Eq("status zone", tr.Status.Zone, "East Cabilis");
events.Clear();
File.AppendAllText(logFile, L("You have entered Burning Wood.") + "\r\n" + L("--You have looted a Worn Note from Telin's corpse.--") + "\r\n" + L("partial line no newline"));
tr.PollLog();
Check("live zone", events.Any(e => e.Contains("\"zone\":\"Burning Wood\"") && e.Contains("\"initial\":false")), string.Join("\n", events));
Check("live loot", events.Any(e => e.Contains("\"item\":\"Worn Note\"") && e.Contains("\"char\":\"Kaelar\"")), string.Join("\n", events));
events.Clear();
File.AppendAllText(logFile, "\r\n" + L("You have scrounged up a Rose of Firiona.") + "\r\n");
tr.PollLog();
Check("partial line completed", events.Count == 1 && events[0].Contains("Rose of Firiona"), string.Join("\n", events));
events.Clear();
tr.PollInventory(true);
Check("inventory event", events.Any(e => e.Contains("\"type\":\"inventory\"") && e.Contains("Shiny Tin Bowl")), string.Join("\n", events));
Check("inventory status", tr.Status.Inventories.ContainsKey("kaelar"));
Check("achievements event", events.Any(e => e.Contains("\"type\":\"achievements\"") && e.Contains("\"char\":\"Kaelar\"") && e.Contains("Bard Epic 1.0") && !e.Contains("Race Unlock")), string.Join("\n", events));
events.Clear();
tr.PollInventory(false);
Eq("inventory unchanged not re-sent", events.Count, 0);
var scan = await tr.ScanHistoryAsync();
Check("scan ok", scan.Ok);
Eq("scan loot lines", scan.Loot.Count, 3);
// a hand-in in the live log becomes offer / trade events
events.Clear();
File.AppendAllText(logFile, L("You offered 1 Onyx Drake Gut to Kelkim Menkia.") + "\r\n" + L("You have cancelled the trade.") + "\r\n" + L("You offered 1 Chromodrac Gut to Kelkim Menkia.") + "\r\n" + L("You complete the trade with Kelkim Menkia.") + "\r\n");
tr.PollLog();
Check("live offer", events.Any(e => e.Contains("\"type\":\"offer\"") && e.Contains("\"item\":\"Onyx Drake Gut\"") && e.Contains("\"npc\":\"Kelkim Menkia\"") && e.Contains("\"char\":\"Kaelar\"")), string.Join("\n", events));
Check("live cancel", events.Any(e => e.Contains("\"type\":\"tradecancel\"")), string.Join("\n", events));
Check("live trade", events.Any(e => e.Contains("\"type\":\"trade\"") && e.Contains("\"npc\":\"Kelkim Menkia\"")), string.Join("\n", events));
var scan2 = await tr.ScanHistoryAsync();
Check("scan includes hand-ins", scan2.Loot.Count == 7 && scan2.Loot.Select(e => JsonSerializer.Serialize(e)).Any(e => e.Contains("\"type\":\"trade\"") && e.Contains("\"history\":true")), scan2.Loot.Count.ToString());
// switching characters: a newer log for another character takes over
var alt = Path.Combine(logs, "eqlog_Altie_legends.txt");
File.WriteAllText(alt, L("You have entered The Overthere.") + "\r\n");
File.SetLastWriteTimeUtc(alt, DateTime.UtcNow.AddSeconds(5));
events.Clear();
tr.PollLog();
Check("switch char", events.Any(e => e.Contains("\"char\":\"Altie\"")), string.Join("\n", events));
Eq("status char", tr.Status.Char, "Altie");
// cleared log
File.WriteAllText(alt, "");
File.SetLastWriteTimeUtc(alt, DateTime.UtcNow.AddSeconds(10));
tr.PollLog();
File.AppendAllText(alt, L("You have entered The Overthere.") + "\r\n");
File.SetLastWriteTimeUtc(alt, DateTime.UtcNow.AddSeconds(15));
events.Clear();
tr.PollLog();
Check("log cleared then resumed", events.Any(e => e.Contains("The Overthere")), string.Join("\n", events));
// game folder without Logs yet
var empty = Path.Combine(root, "Empty"); Directory.CreateDirectory(empty);
tr.SetGameDir(empty);
Check("missing logs error", tr.Status.Error.Contains("/log on"));
try { Directory.Delete(root, true); } catch { }

Console.WriteLine($"{passed} passed, {failed} failed");
return failed == 0 ? 0 : 1;
