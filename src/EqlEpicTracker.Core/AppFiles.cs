using System.Text;
using System.Text.Json;

namespace EqlEpicTracker.Core;

/// <summary>Where the app keeps its files. Override the root with EQL_EPIC_TRACKER_DATA for testing.</summary>
public static class Paths
{
    static string? _data, _local;
    public static string DataDir => _data ??= Ensure(Environment.GetEnvironmentVariable("EQL_EPIC_TRACKER_DATA")
        ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "EqlEpicTracker"));
    public static string LocalDir => _local ??= Ensure(Environment.GetEnvironmentVariable("EQL_EPIC_TRACKER_DATA")
        ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "EqlEpicTracker"));
    public static string SettingsFile => Path.Combine(DataDir, "settings.json");
    public static string StateFile => Path.Combine(DataDir, "tracker-state.json");
    public static string LogFile => Path.Combine(LocalDir, "app.log");
    public static string WebViewData => Path.Combine(LocalDir, "WebView2");
    /// <summary>Folder used by the earlier Electron build (Kunark Epic Tracker).</summary>
    public static string ElectronDataDir => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "kunark-epic-tracker");

    static string Ensure(string d) { try { Directory.CreateDirectory(d); } catch { } return d; }

    public static bool WriteAtomic(string file, string text)
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            var tmp = file + ".tmp";
            File.WriteAllText(tmp, text, new UTF8Encoding(false));
            File.Move(tmp, file, true);
            return true;
        }
        catch (Exception ex) { Log.Error("write " + file, ex); return false; }
    }
}

/// <summary>Tiny append-only log at %LocalAppData%\EqlEpicTracker\app.log (rolled at 1 MB).</summary>
public static class Log
{
    static readonly object Gate = new();
    public static void Info(string msg) => Write("INFO", msg);
    public static void Error(string msg, Exception? ex = null) => Write("ERROR", ex == null ? msg : msg + ": " + ex);
    static void Write(string level, string msg)
    {
        try
        {
            lock (Gate)
            {
                var f = Paths.LogFile;
                if (File.Exists(f) && new FileInfo(f).Length > 1_000_000) File.Move(f, f + ".old", true);
                File.AppendAllText(f, $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} {level} {msg}{Environment.NewLine}");
            }
        }
        catch { /* logging must never crash the app */ }
    }
}

public sealed class WindowBounds
{
    public double Left { get; set; }
    public double Top { get; set; }
    public double Width { get; set; } = 1180;
    public double Height { get; set; } = 860;
    public bool Maximized { get; set; }
}

public sealed class AppSettings
{
    public string GameDir { get; set; } = "";
    public bool AlwaysOnTop { get; set; }
    public WindowBounds? Bounds { get; set; }

    public static readonly JsonSerializerOptions Json = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase, WriteIndented = true };

    public static AppSettings Load()
    {
        try
        {
            if (File.Exists(Paths.SettingsFile))
                return JsonSerializer.Deserialize<AppSettings>(File.ReadAllText(Paths.SettingsFile), Json) ?? new AppSettings();
            // First run after the Electron build: carry over the game folder and progress.
            var s = new AppSettings();
            var oldSettings = Path.Combine(Paths.ElectronDataDir, "settings.json");
            if (File.Exists(oldSettings))
            {
                using var doc = JsonDocument.Parse(File.ReadAllText(oldSettings));
                if (doc.RootElement.TryGetProperty("gameDir", out var g)) s.GameDir = g.GetString() ?? "";
                if (doc.RootElement.TryGetProperty("alwaysOnTop", out var t) && t.ValueKind == JsonValueKind.True) s.AlwaysOnTop = true;
                Log.Info("Imported settings from the Electron build");
            }
            var oldState = Path.Combine(Paths.ElectronDataDir, "tracker-state.json");
            if (File.Exists(oldState) && !File.Exists(Paths.StateFile))
            {
                File.Copy(oldState, Paths.StateFile);
                Log.Info("Imported progress from the Electron build");
            }
            return s;
        }
        catch (Exception ex) { Log.Error("load settings", ex); return new AppSettings(); }
    }

    public void Save() => Paths.WriteAtomic(Paths.SettingsFile, JsonSerializer.Serialize(this, Json));
}
