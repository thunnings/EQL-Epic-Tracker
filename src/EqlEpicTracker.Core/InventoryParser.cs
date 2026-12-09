namespace EqlEpicTracker.Core;

public sealed class InventoryItem
{
    public string Loc { get; set; } = "";
    public string Name { get; set; } = "";
    public string Id { get; set; } = "";
    public int Count { get; set; } = 1;
}

/// <summary>Reads the tab-separated file written by /outputfile inventory (Location, Name, ID, Count, Slots).</summary>
public static class InventoryParser
{
    public static List<InventoryItem> Parse(string text)
    {
        var items = new List<InventoryItem>();
        int cLoc = 0, cName = 1, cId = 2, cCount = 3;
        var lines = text.Split('\n');
        for (int i = 0; i < lines.Length; i++)
        {
            var parts = lines[i].TrimEnd('\r').Split('\t');
            if (parts.Length < 2) continue;
            if (i == 0 && parts[0].Trim().Equals("Location", StringComparison.OrdinalIgnoreCase))
            {
                for (int j = 0; j < parts.Length; j++)
                {
                    switch (parts[j].Trim().ToLowerInvariant())
                    {
                        case "location": cLoc = j; break;
                        case "name": cName = j; break;
                        case "id": cId = j; break;
                        case "count": cCount = j; break;
                    }
                }
                continue;
            }
            string Col(int c) => c < parts.Length ? parts[c].Trim() : "";
            var name = Col(cName);
            if (name.Length == 0 || name.Equals("Empty", StringComparison.OrdinalIgnoreCase)) continue;
            items.Add(new InventoryItem
            {
                Loc = Col(cLoc),
                Name = name,
                Id = Col(cId),
                Count = int.TryParse(Col(cCount), out var n) && n > 0 ? n : 1
            });
        }
        return items;
    }
}
