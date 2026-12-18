using System.Text;

namespace EqlEpicTracker.Core;

public sealed class InventoryInfo
{
    public string Char { get; set; } = "";
    public string File { get; set; } = "";
    public double Mtime { get; set; }
    public int Count { get; set; }
}

/// <summary>Everything the UI shows in its header and Settings page.</summary>
public sealed class TrackerStatus
{
    public string GameDir { get; set; } = "";
    public string LogsDir { get; set; } = "";
    public string LogFile { get; set; } = "";
    public string Char { get; set; } = "";
    public string Server { get; set; } = "";
    public string Zone { get; set; } = "";
    public string ZoneRaw { get; set; } = "";
    public Dictionary<string, InventoryInfo> Inventories { get; set; } = new();
    public string Error { get; set; } = "";
    public string Version { get; set; } = "";
    public string? UpdateReady { get; set; }
}

/// <summary>
/// Follows the newest eqlog file and the /outputfile inventory files. Call PollLog / PollInventory
/// from a timer; results arrive through EventsReady (a batch of JSON-ready objects) and StatusChanged.
/// </summary>
public sealed class Tracker
{
    static readonly Encoding Latin1 = Encoding.Latin1;
    const long MaxChunk = 8L * 1024 * 1024;

    public TrackerStatus Status { get; } = new();
    public event Action<List<object>>? EventsReady;
    public event Action? StatusChanged;

    string? _file;
    long _offset;
    string _rest = "";
    readonly Dictionary<string, DateTime> _invSeen = new(StringComparer.OrdinalIgnoreCase);
    readonly List<object> _queue = new();

    public void SetGameDir(string? dir)
    {
        Status.GameDir = dir ?? "";
        Status.LogsDir = GameFolder.LogsDirFor(dir);
        _file = null; _offset = 0; _rest = "";
        _invSeen.Clear();
        Status.Inventories.Clear();
        Status.LogFile = ""; Status.Char = ""; Status.Server = "";
        Status.Error = string.IsNullOrEmpty(dir) ? "Game folder not set"
            : Status.LogsDir.Length == 0 ? "No Logs folder with eqlog files yet. Type /log on in game." : "";
        Log.Info($"Game folder: '{Status.GameDir}', logs: '{Status.LogsDir}'");
        StatusChanged?.Invoke();
    }

    void Emit(object ev) => _queue.Add(ev);
    void Flush()
    {
        if (_queue.Count == 0) return;
        var batch = new List<object>(_queue);
        _queue.Clear();
        EventsReady?.Invoke(batch);
    }

    static string ReadRange(string file, long start, long end)
    {
        var len = (int)Math.Max(0, end - start);
        if (len == 0) return "";
        using var fs = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        fs.Seek(start, SeekOrigin.Begin);
        var buf = new byte[len];
        int read = 0;
        while (read < len)
        {
            int n = fs.Read(buf, read, len - read);
            if (n <= 0) break;
            read += n;
        }
        return Latin1.GetString(buf, 0, read);
    }

    FileInfo? NewestLog()
    {
        if (Status.LogsDir.Length == 0) return null;
        try
        {
            return new DirectoryInfo(Status.LogsDir).EnumerateFiles("eqlog_*.txt")
                .OrderByDescending(f => f.LastWriteTimeUtc).FirstOrDefault();
        }
        catch { return null; }
    }

    object ZoneEvent(LogLine l, bool history, bool initial = false) =>
        new { type = "zone", raw = l.Raw, zone = l.Zone, ts = l.Ts, history, initial };

    object LootEvent(LogLine l, bool history) =>
        new { type = "loot", item = l.Item, plus = l.Plus, count = l.Count, from = l.From, via = l.Via, ts = l.Ts, @char = Status.Char, history, line = l.Line };

    // A line from handing items to an NPC: "offer" (one item put in the window), "trade" (completed) or "tradecancel".
    static object TradeEvent(LogLine l, string who, bool history) =>
        new { type = l.Type, item = l.Item, count = l.Count, npc = l.From, ts = l.Ts, @char = who, history, line = l.Line };

    void SwitchTo(FileInfo log)
    {
        _file = log.FullName; _offset = log.Length; _rest = "";
        var info = LogParser.LogFileInfo(log.Name);
        Status.LogFile = log.FullName;
        Status.Char = info?.Char ?? "";
        Status.Server = info?.Server ?? "";
        Status.Error = "";
        Log.Info($"Following {log.Name}");
        Emit(new { type = "char", @char = Status.Char, server = Status.Server });
        // Where are you right now? Look for the last zone line in the last ~1 MB.
        try
        {
            var start = Math.Max(0, log.Length - 1024 * 1024);
            var lines = ReadRange(log.FullName, start, log.Length).Split('\n');
            for (int i = lines.Length - 1; i >= 0; i--)
            {
                var l = LogParser.ParseLine(lines[i]);
                if (l?.Type != "zone") continue;
                Status.Zone = l.Zone; Status.ZoneRaw = l.Raw;
                Emit(ZoneEvent(l, false, true));
                break;
            }
        }
        catch (Exception ex) { Log.Error("read log tail", ex); }
        Flush();
        StatusChanged?.Invoke();
    }

    public void PollLog()
    {
        if (Status.LogsDir.Length == 0)
        {
            var ld = GameFolder.LogsDirFor(Status.GameDir); // appears after /log on
            if (ld.Length == 0) return;
            Status.LogsDir = ld; Status.Error = ""; StatusChanged?.Invoke();
        }
        var log = NewestLog();
        if (log == null)
        {
            if (Status.Error.Length == 0) { Status.Error = "No eqlog file yet. Type /log on in game."; StatusChanged?.Invoke(); }
            return;
        }
        if (!string.Equals(log.FullName, _file, StringComparison.OrdinalIgnoreCase)) { SwitchTo(log); return; }

        long size;
        try { size = new FileInfo(_file!).Length; } catch { _file = null; return; }
        if (size < _offset) { _offset = 0; _rest = ""; } // log was cleared or replaced
        if (size == _offset) return;
        var end = Math.Min(size, _offset + MaxChunk);
        string chunk;
        try { chunk = ReadRange(_file!, _offset, end); } catch { return; }
        _offset = end;
        var lines = (_rest + chunk).Split('\n');
        _rest = lines[^1];
        bool zoneChanged = false;
        for (int i = 0; i < lines.Length - 1; i++)
        {
            var l = LogParser.ParseLine(lines[i]);
            if (l == null) continue;
            if (l.Type == "zone") { Status.Zone = l.Zone; Status.ZoneRaw = l.Raw; zoneChanged = true; Emit(ZoneEvent(l, false)); }
            else if (l.Type == "loot") Emit(LootEvent(l, false));
            else Emit(TradeEvent(l, Status.Char, false));
        }
        Flush();
        if (zoneChanged) StatusChanged?.Invoke();
    }

    IEnumerable<string> InventoryDirs()
    {
        var set = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        if (Status.GameDir.Length > 0) set.Add(Status.GameDir);
        if (Status.LogsDir.Length > 0) { set.Add(Status.LogsDir); var p = Path.GetDirectoryName(Status.LogsDir); if (p != null) set.Add(p); }
        return set;
    }

    public void PollInventory(bool force)
    {
        bool changed = false;
        foreach (var dir in InventoryDirs())
        {
            IEnumerable<FileInfo> files;
            try { files = new DirectoryInfo(dir).EnumerateFiles("*.txt").ToList(); } catch { continue; }
            foreach (var f in files)
            {
                var ach = AchievementsParser.FileChar(f.Name);
                if (ach != null)
                {
                    // <Name>_<server>-Achievements.txt: which class epics this character has already finished
                    var amt = f.LastWriteTimeUtc;
                    if (!force && _invSeen.TryGetValue(f.FullName, out var aseen) && aseen == amt) continue;
                    _invSeen[f.FullName] = amt;
                    try
                    {
                        using var afs = new FileStream(f.FullName, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
                        using var asr = new StreamReader(afs, Latin1);
                        var epics = AchievementsParser.EpicOnes(AchievementsParser.Parse(asr.ReadToEnd()));
                        Emit(new { type = "achievements", @char = ach, file = f.Name, mtime = new DateTimeOffset(amt).ToUnixTimeMilliseconds(), items = epics });
                    }
                    catch (Exception ex) { Log.Error("read achievements " + f.Name, ex); }
                    continue;
                }
                var who = LogParser.InventoryFileChar(f.Name);
                if (who == null) continue;
                var mt = f.LastWriteTimeUtc;
                if (!force && _invSeen.TryGetValue(f.FullName, out var seen) && seen == mt) continue;
                _invSeen[f.FullName] = mt;
                var key = who.ToLowerInvariant();
                var mtMs = new DateTimeOffset(mt).ToUnixTimeMilliseconds();
                // Only the newest file per character counts.
                if (Status.Inventories.TryGetValue(key, out var prev) && prev.Mtime > mtMs && !string.Equals(prev.File, f.FullName, StringComparison.OrdinalIgnoreCase)) continue;
                List<InventoryItem> items;
                try
                {
                    using var fs = new FileStream(f.FullName, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
                    using var sr = new StreamReader(fs, Latin1);
                    items = InventoryParser.Parse(sr.ReadToEnd());
                }
                catch (Exception ex) { Log.Error("read inventory " + f.Name, ex); continue; }
                Status.Inventories[key] = new InventoryInfo { Char = who, File = f.FullName, Mtime = mtMs, Count = items.Count };
                Emit(new { type = "inventory", @char = who, file = f.Name, mtime = mtMs, items });
                changed = true;
            }
        }
        Flush();
        if (changed) StatusChanged?.Invoke();
    }

    /// <summary>Reads the whole current log (up to the point already followed) for past loot.</summary>
    public async Task<(bool Ok, string Error, int Lines, List<object> Loot)> ScanHistoryAsync()
    {
        var file = _file;
        var upTo = _offset;
        var found = new List<object>();
        if (file == null) return (false, "No log file found yet.", 0, found);
        int count = 0;
        var who = Status.Char;
        await Task.Run(() =>
        {
            using var fs = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
            using var sr = new StreamReader(fs, Latin1);
            long pos = 0;
            string? line;
            while ((line = sr.ReadLine()) != null)
            {
                pos += line.Length + 1;
                if (pos > upTo + 1) break;
                count++;
                var l = LogParser.ParseLine(line);
                if (l?.Type == "loot")
                    found.Add(new { type = "loot", item = l.Item, plus = l.Plus, count = l.Count, from = l.From, via = l.Via, ts = l.Ts, @char = who, history = true, line = l.Line });
                else if (l != null && l.Type != "zone")
                    found.Add(TradeEvent(l, who, true));
            }
        });
        Log.Info($"Scanned {count} lines, {found.Count} loot and hand-in lines");
        return (true, "", count, found);
    }
}
