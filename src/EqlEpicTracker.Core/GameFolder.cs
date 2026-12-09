using System.Text.RegularExpressions;

namespace EqlEpicTracker.Core;

/// <summary>Finds the EverQuest Legends install folder and its Logs folder.</summary>
public static class GameFolder
{
    static readonly string[] Names = { "EverQuest Legends", "EverQuestLegends", "EQ Legends" };

    static IEnumerable<string> SteamLibraries()
    {
        var bases = new List<string> { @"C:\Program Files (x86)\Steam", @"C:\Program Files\Steam" };
        var libs = new List<string>(bases);
        foreach (var b in bases)
        {
            try
            {
                var vdf = Path.Combine(b, "steamapps", "libraryfolders.vdf");
                if (!File.Exists(vdf)) continue;
                foreach (Match m in Regex.Matches(File.ReadAllText(vdf), "\"path\"\\s+\"([^\"]+)\""))
                    libs.Add(m.Groups[1].Value.Replace(@"\\", @"\"));
            }
            catch { /* no steam */ }
        }
        return libs.Distinct(StringComparer.OrdinalIgnoreCase);
    }

    public static IEnumerable<string> Candidates()
    {
        var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        var roots = new List<string>
        {
            @"C:\Users\Public\Daybreak Game Company\Installed Games",
            @"C:\Program Files (x86)", @"C:\Program Files", @"C:\Games", @"C:\", @"D:\", @"D:\Games", @"E:\", @"E:\Games",
            Path.Combine(home, "Games")
        };
        foreach (var r in roots) foreach (var n in Names) yield return Path.Combine(r, n);
        foreach (var lib in SteamLibraries()) foreach (var n in Names) yield return Path.Combine(lib, "steamapps", "common", n);
    }

    /// <summary>The folder holding eqlog_*.txt: the folder itself, or its Logs subfolder.</summary>
    public static string LogsDirFor(string? dir)
    {
        if (string.IsNullOrWhiteSpace(dir) || !Directory.Exists(dir)) return "";
        try
        {
            if (Directory.EnumerateFiles(dir, "eqlog_*.txt").Any()) return dir;
            var sub = Directory.EnumerateDirectories(dir).FirstOrDefault(d => string.Equals(Path.GetFileName(d), "Logs", StringComparison.OrdinalIgnoreCase));
            if (sub != null) return sub;
        }
        catch { /* access denied etc. */ }
        return "";
    }

    public static string AutoDetect()
    {
        var list = Candidates().ToList();
        foreach (var d in list) if (LogsDirFor(d).Length > 0) return d;
        foreach (var d in list) { try { if (Directory.Exists(d)) return d; } catch { } }
        return "";
    }
}
