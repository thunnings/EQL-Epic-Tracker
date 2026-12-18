using System.Text.RegularExpressions;

namespace EqlEpicTracker.Core;

public sealed record AchievementTask(string Text, bool Complete);
public sealed record Achievement(string Name, bool Complete, List<AchievementTask> Tasks);

/// <summary>
/// Reads the file the game writes for the Achievements window (&lt;Name&gt;_&lt;server&gt;-Achievements.txt). Category headings have no
/// marker; an achievement is "C" (complete) or "I" (incomplete), a tab, then its name; its tasks follow with two tabs.
/// </summary>
public static class AchievementsParser
{
    const RegexOptions O = RegexOptions.Compiled | RegexOptions.CultureInvariant;
    static readonly Regex TaskLine = new(@"^([CI])\t\t(.*)$", O);
    static readonly Regex AchLine = new(@"^([CI])\t([^\t].*)$", O);
    static readonly Regex AchFileName = new(@"^([A-Za-z]+)(?:_[^-]*)?-Achievements(?:-.*)?\.txt$", O | RegexOptions.IgnoreCase);

    public static List<Achievement> Parse(string text)
    {
        var all = new List<Achievement>();
        Achievement? cur = null;
        foreach (var raw in text.Split('\n'))
        {
            var line = raw.TrimEnd('\r');
            Match m;
            if ((m = TaskLine.Match(line)).Success)
            {
                cur?.Tasks.Add(new AchievementTask(m.Groups[2].Value.Trim(), m.Groups[1].Value == "C"));
            }
            else if ((m = AchLine.Match(line)).Success)
            {
                cur = new Achievement(m.Groups[2].Value.Trim(), m.Groups[1].Value == "C", new List<AchievementTask>());
                all.Add(cur);
            }
            else cur = null; // a category heading (or a blank line)
        }
        return all;
    }

    /// <summary>The class epic achievements ("Bard Epic 1.0", "Collections: Bard Epic", "Collections: Class Epic Weapons").</summary>
    public static List<Achievement> EpicOnes(IEnumerable<Achievement> all) =>
        all.Where(a => a.Name.Contains(" Epic", StringComparison.OrdinalIgnoreCase) && !a.Name.StartsWith("An Epic", StringComparison.OrdinalIgnoreCase)).ToList();

    /// <summary>Exanel_freeport-Achievements.txt -> Exanel</summary>
    public static string? FileChar(string fileName)
    {
        var m = AchFileName.Match(fileName);
        return m.Success ? m.Groups[1].Value : null;
    }
}
