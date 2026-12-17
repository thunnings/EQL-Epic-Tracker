using System.Globalization;
using System.Text.RegularExpressions;

namespace EqlEpicTracker.Core;

/// <summary>One useful line from an EverQuest Legends log.</summary>
public sealed record LogLine
{
    public string Type { get; init; } = "";      // "zone", "loot", or a hand-in line: "offer", "trade" (completed), "tradecancel"
    public long Ts { get; init; }                 // unix ms, local time of the log line
    public string Raw { get; init; } = "";        // zone: full name incl. instance suffix
    public string Zone { get; init; } = "";       // zone: cleaned name
    public string Item { get; init; } = "";       // loot: item name without article
    public int Count { get; init; } = 1;
    public int Plus { get; init; }                // loot: upgrade level of the item ("X +4" -> 4, 0 = a base item)
    public string From { get; init; } = "";       // loot: where it came from; offer / trade: the NPC
    public string Via { get; init; } = "";        // loot | given | forage | crafted
    public string Line { get; init; } = "";
}

/// <summary>Parses log lines and log/inventory file names. Mirrors the tested JS parser.</summary>
public static class LogParser
{
    const RegexOptions O = RegexOptions.Compiled | RegexOptions.CultureInvariant;
    static readonly Regex Ts = new(@"^\[(\w{3}) (\w{3}) +(\d{1,2}) (\d{2}):(\d{2}):(\d{2}) (\d{4})\] (.*)$", O);
    static readonly Regex Coin = new(@"^(\d+ )?(platinum|gold|silver|copper)\b", O | RegexOptions.IgnoreCase);
    static readonly Regex Article = new(@"^(an?|the|some)\s+", O | RegexOptions.IgnoreCase);
    static readonly Regex Entered = new(@"^You have entered (.+?)\.?$", O);
    static readonly Regex AreaMsg = new(@"^(an?\s|an arena)", O | RegexOptions.IgnoreCase);
    static readonly Regex LootClassic = new(@"^--\s*You have looted (?:(\d+) )?(.+?)(?: from (.+?))?\.?\s*--$", O);
    static readonly Regex LootNew = new(@"^You looted (?:(\d+) )?(.+?) from (.+?)(?: and stored .*)?\.?$", O);
    static readonly Regex Given = new(@"^You have been given:?\s+(?:(\d+) )?(.+?)\.?$", O);
    static readonly Regex Forage = new(@"^You have scrounged up (?:(\d+) )?(.+?)\.?$", O);
    static readonly Regex Receive = new(@"^You receive (?:(\d+) )?(.+?)(?: from (.+?))?\.$", O);
    static readonly Regex Crafted = new(@"^You have fashioned the items together to create (.+?)[.!]$", O);
    // Handing items to an NPC. The log says what you put in the trade window and when it completed, but NOT
    // what the NPC gave back, so the app infers that. Item names are greedy so "Note to Baenar" survives.
    static readonly Regex Offered = new(@"^You offered (?:(\d+) )?(.+) to (.+?)\.$", O);
    static readonly Regex TradeDone = new(@"^You complete the trade with (.+?)\.$", O);
    static readonly Regex TradeCancel = new(@"^You have cancelled the trade\.?$", O);
    static readonly Regex ZoneSuffix1 = new(@"\s+-\s+(Solo|Group|Raid)\b.*$", O | RegexOptions.IgnoreCase);
    static readonly Regex ZoneSuffix2 = new(@"\s+\d+\s*\([^)]*\)\s*$", O);
    static readonly Regex ZoneSuffix3 = new(@"\s*\([^)]*\)\s*$", O);
    static readonly Regex LogName = new(@"^eqlog_([^_]+)_(.+)\.txt$", O | RegexOptions.IgnoreCase);
    static readonly Regex InvName = new(@"^([A-Za-z]+)(?:[_-][^-]*)?-Inventory(?:-.*)?\.txt$", O | RegexOptions.IgnoreCase);

    /// <summary>"The Estate of Unrest 4 (Refined)" -> "The Estate of Unrest"; "Chardok - Solo 4 (Refined)" -> "Chardok".</summary>
    public static string CleanZone(string raw)
    {
        var s = ZoneSuffix1.Replace(raw, "");
        s = ZoneSuffix2.Replace(s, "");
        s = ZoneSuffix3.Replace(s, "");
        return s.Trim();
    }

    public static LogLine? ParseLine(string line)
    {
        if (string.IsNullOrEmpty(line)) return null;
        var m = Ts.Match(line.TrimEnd('\r', '\n'));
        if (!m.Success) return null;
        long ts = ParseTime(m);
        return ParseBody(m.Groups[8].Value, ts);
    }

    static long ParseTime(Match m)
    {
        var s = $"{m.Groups[2].Value} {int.Parse(m.Groups[3].Value, CultureInfo.InvariantCulture)} {m.Groups[7].Value} {m.Groups[4].Value}:{m.Groups[5].Value}:{m.Groups[6].Value}";
        if (DateTime.TryParseExact(s, "MMM d yyyy HH:mm:ss", CultureInfo.InvariantCulture, DateTimeStyles.AssumeLocal, out var dt))
            return new DateTimeOffset(dt).ToUnixTimeMilliseconds();
        return DateTimeOffset.Now.ToUnixTimeMilliseconds();
    }

    public static LogLine? ParseBody(string body, long ts)
    {
        Match m;
        if ((m = Entered.Match(body)).Success)
        {
            var raw = m.Groups[1].Value.Trim();
            if (AreaMsg.IsMatch(raw)) return null; // "an area where levitation effects do not function"
            return new LogLine { Type = "zone", Raw = raw, Zone = CleanZone(raw), Ts = ts, Line = body };
        }
        if ((m = Offered.Match(body)).Success)
        {
            var what = Article.Replace(m.Groups[2].Value.Trim(), "").Trim();
            if (what.Length == 0 || Coin.IsMatch(what)) return null; // coin in the trade window
            int n = 1;
            if (m.Groups[1].Success) int.TryParse(m.Groups[1].Value, NumberStyles.Integer, CultureInfo.InvariantCulture, out n);
            return new LogLine { Type = "offer", Item = what, Count = n < 1 ? 1 : n, From = m.Groups[3].Value.Trim(), Ts = ts, Line = body };
        }
        if ((m = TradeDone.Match(body)).Success) return new LogLine { Type = "trade", From = m.Groups[1].Value.Trim(), Ts = ts, Line = body };
        if (TradeCancel.IsMatch(body)) return new LogLine { Type = "tradecancel", Ts = ts, Line = body };
        if ((m = LootClassic.Match(body)).Success) return Loot(body, ts, "loot", m.Groups[1], m.Groups[2].Value, m.Groups[3].Value);
        if ((m = LootNew.Match(body)).Success) return Loot(body, ts, "loot", m.Groups[1], m.Groups[2].Value, m.Groups[3].Value);
        if ((m = Given.Match(body)).Success) return Loot(body, ts, "given", m.Groups[1], m.Groups[2].Value, "");
        if ((m = Forage.Match(body)).Success) return Loot(body, ts, "forage", m.Groups[1], m.Groups[2].Value, "");
        if ((m = Receive.Match(body)).Success)
        {
            var what = m.Groups[2].Value;
            if (what.Contains(',') || Coin.IsMatch(what)) return null; // money
            return Loot(body, ts, "given", m.Groups[1], what, m.Groups[3].Value);
        }
        if ((m = Crafted.Match(body)).Success)
        {
            var what = m.Groups[1].Value;
            if (what.Contains("something new", StringComparison.OrdinalIgnoreCase) || what.Contains("alternate product", StringComparison.OrdinalIgnoreCase)) return null;
            return Loot(body, ts, "crafted", null, what, "");
        }
        return null;
    }

    // Upgraded items carry a suffix: "Slime Blood of Cazic-Thule +4". Picking up another copy fuses it into one item, and
    // the log says so: "You looted a X +1 from Dread's corpse to create a X +6". The suffix isn't part of the item's name.
    static readonly Regex PlusSuffix = new(@"^(.*?)\s*\+(\d+)$", O);
    static (string Name, int Plus) SplitPlus(string s)
    {
        var m = PlusSuffix.Match(s.Trim());
        return m.Success ? (m.Groups[1].Value.Trim(), int.Parse(m.Groups[2].Value, CultureInfo.InvariantCulture)) : (s.Trim(), 0);
    }

    static LogLine? Loot(string body, long ts, string via, Group? count, string item, string from)
    {
        from ??= "";
        string created = "";
        var ci = from.IndexOf(" to create ", StringComparison.Ordinal);
        if (ci >= 0) { created = from[(ci + " to create ".Length)..]; from = from[..ci]; }
        item = Article.Replace(item.Trim(), "").TrimEnd('.', '!').Trim();
        var (name, plus) = SplitPlus(item);
        if (created.Length > 0) plus = SplitPlus(Article.Replace(created.Trim(), "").TrimEnd('.', '!').Trim()).Plus; // what it became
        if (name.Length == 0 || Coin.IsMatch(name)) return null;
        int n = 1;
        if (count is { Success: true }) int.TryParse(count.Value, NumberStyles.Integer, CultureInfo.InvariantCulture, out n);
        return new LogLine { Type = "loot", Item = name, Plus = plus, Count = n < 1 ? 1 : n, From = from, Via = via, Ts = ts, Line = body };
    }

    /// <summary>eqlog_Kaelar_legends.txt -> (Kaelar, legends)</summary>
    public static (string Char, string Server)? LogFileInfo(string fileName)
    {
        var m = LogName.Match(fileName);
        return m.Success ? (m.Groups[1].Value, m.Groups[2].Value) : null;
    }

    /// <summary>Kaelar-Inventory.txt, Kaelar_legends-Inventory.txt, Kaelar-Inventory-20261209.txt -> Kaelar</summary>
    public static string? InventoryFileChar(string fileName)
    {
        var m = InvName.Match(fileName);
        return m.Success ? m.Groups[1].Value : null;
    }
}
