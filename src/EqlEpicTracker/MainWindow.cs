using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using EqlEpicTracker.Core;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

namespace EqlEpicTracker;

/// <summary>
/// A WebView2 showing wwwroot/index.html. The page talks to this window through window.eql (wwwroot/bridge.js):
/// calls arrive as {kind:"call", id, method, arg}; replies go back as {kind:"reply", id, result, error};
/// the tracker pushes {kind:"events", batch} and {kind:"status", status}.
/// </summary>
public sealed class MainWindow : Window
{
    const string Host = "app.eqltracker";
    static readonly JsonSerializerOptions Json = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    readonly WebView2 _web = new();
    readonly Tracker _tracker = new();
    readonly Updater _updater = new();
    readonly AppSettings _settings;
    readonly DispatcherTimer _logTimer = new() { Interval = TimeSpan.FromMilliseconds(750) };
    readonly DispatcherTimer _invTimer = new() { Interval = TimeSpan.FromSeconds(3) };
    // While the app stays open, look for a new release every few hours (it also checks at startup and from Settings).
    readonly DispatcherTimer _updateTimer = new() { Interval = TimeSpan.FromHours(4) };
    bool _started;

    public MainWindow()
    {
        _settings = AppSettings.Load();
        Title = "EQL Epic Tracker";
        MinWidth = 420; MinHeight = 480;
        Background = new SolidColorBrush(Color.FromRgb(13, 32, 28));
        Topmost = _settings.AlwaysOnTop;
        try { Icon = BitmapFrame.Create(new Uri("pack://application:,,,/icon.ico", UriKind.Absolute)); } catch (Exception ex) { Log.Error("icon", ex); }
        ApplySavedBounds(_settings.Bounds);
        _web.DefaultBackgroundColor = System.Drawing.Color.FromArgb(13, 32, 28);
        Content = _web;

        _tracker.Status.Version = Updater.CurrentVersion;
        _tracker.EventsReady += batch => Post(new { kind = "events", batch });
        _tracker.StatusChanged += PushStatus;
        _logTimer.Tick += (_, _) => Safe("poll log", _tracker.PollLog);
        _invTimer.Tick += (_, _) => Safe("poll inventory", () => _tracker.PollInventory(false));
        _updateTimer.Tick += async (_, _) => await CheckForUpdateAsync();

        Loaded += async (_, _) => await InitAsync();
        Closing += (_, _) => OnClosing();
    }

    static void Safe(string what, Action a)
    {
        try { a(); } catch (Exception ex) { Log.Error(what, ex); }
    }

    void ApplySavedBounds(WindowBounds? b)
    {
        Width = 1180; Height = 860;
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        if (b == null || b.Width < 300 || b.Height < 300) return;
        // Only restore if the window would still be on a screen.
        var vs = new Rect(SystemParameters.VirtualScreenLeft, SystemParameters.VirtualScreenTop, SystemParameters.VirtualScreenWidth, SystemParameters.VirtualScreenHeight);
        if (!vs.IntersectsWith(new Rect(b.Left, b.Top, b.Width, b.Height))) return;
        WindowStartupLocation = WindowStartupLocation.Manual;
        Left = b.Left; Top = b.Top; Width = b.Width; Height = b.Height;
        if (b.Maximized) WindowState = WindowState.Maximized;
    }

    async Task InitAsync()
    {
        try
        {
            var env = await CoreWebView2Environment.CreateAsync(null, Paths.WebViewData);
            await _web.EnsureCoreWebView2Async(env);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            MessageBox.Show(this, "EQL Epic Tracker needs the Microsoft Edge WebView2 Runtime, which isn't installed.\n\nIt will open the download page now. Install the Evergreen runtime, then start the tracker again.", "EQL Epic Tracker", MessageBoxButton.OK, MessageBoxImage.Warning);
            OpenExternal("https://developer.microsoft.com/microsoft-edge/webview2/");
            Close();
            return;
        }
        catch (Exception ex)
        {
            Log.Error("WebView2 init", ex);
            MessageBox.Show(this, "Couldn't start the tracker's display:\n\n" + ex.Message, "EQL Epic Tracker", MessageBoxButton.OK, MessageBoxImage.Error);
            Close();
            return;
        }

        var cw = _web.CoreWebView2;
        cw.Settings.IsStatusBarEnabled = false;
        cw.Settings.IsZoomControlEnabled = true;
        cw.Settings.AreDevToolsEnabled = true; // F12, handy for troubleshooting
        cw.SetVirtualHostNameToFolderMapping(Host, Path.Combine(AppContext.BaseDirectory, "wwwroot"), CoreWebView2HostResourceAccessKind.Allow);
        cw.WebMessageReceived += OnWebMessage;
        cw.NewWindowRequested += (_, e) => { e.Handled = true; OpenExternal(e.Uri); };
        cw.NavigationStarting += (_, e) =>
        {
            if (!e.Uri.StartsWith("https://" + Host + "/", StringComparison.OrdinalIgnoreCase)) { e.Cancel = true; OpenExternal(e.Uri); }
        };
        cw.NavigationCompleted += (_, _) => StartTracker();
        cw.Navigate("https://" + Host + "/index.html");
    }

    void StartTracker()
    {
        if (_started) return;
        _started = true;
        var dir = _settings.GameDir;
        if (string.IsNullOrEmpty(dir) || !Directory.Exists(dir))
        {
            var found = GameFolder.AutoDetect();
            if (found.Length > 0) { dir = found; _settings.GameDir = found; _settings.Save(); }
        }
        _tracker.SetGameDir(dir);
        Safe("first log poll", _tracker.PollLog);
        Safe("first inventory poll", () => _tracker.PollInventory(true));
        _logTimer.Start();
        _invTimer.Start();
        _updateTimer.Start();
        _ = CheckForUpdateAsync();
    }

    /// <summary>Runs an update check and tells the page if a new version is ready. Returns the result for the Settings button.</summary>
    async Task<string> CheckForUpdateAsync()
    {
        var result = await _updater.CheckAsync();
        if (_updater.ReadyVersion != _tracker.Status.UpdateReady)
        {
            _tracker.Status.UpdateReady = _updater.ReadyVersion;
            PushStatus();
        }
        return result.ToString();
    }

    void Post(object message)
    {
        try
        {
            var cw = _web.CoreWebView2;
            if (cw == null) return;
            cw.PostWebMessageAsJson(JsonSerializer.Serialize(message, Json));
        }
        catch (Exception ex) { Log.Error("post to page", ex); }
    }

    void PushStatus() => Post(new { kind = "status", status = _tracker.Status });

    async void OnWebMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        int id = 0; string method = ""; JsonElement arg = default;
        try
        {
            using (var doc = JsonDocument.Parse(e.WebMessageAsJson))
            {
                var root = doc.RootElement;
                if (!root.TryGetProperty("kind", out var k) || k.GetString() != "call") return;
                id = root.GetProperty("id").GetInt32();
                method = root.GetProperty("method").GetString() ?? "";
                if (root.TryGetProperty("arg", out var a)) arg = a.Clone();
            }
            var result = await Handle(method, arg);
            Post(new { kind = "reply", id, result });
        }
        catch (Exception ex)
        {
            Log.Error("call " + method, ex);
            Post(new { kind = "reply", id, error = ex.Message });
        }
    }

    async Task<object?> Handle(string method, JsonElement arg)
    {
        switch (method)
        {
            case "state:load":
                return File.Exists(Paths.StateFile) ? JsonNode.Parse(await File.ReadAllTextAsync(Paths.StateFile)) : null;

            case "state:save":
                return arg.ValueKind == JsonValueKind.Object && Paths.WriteAtomic(Paths.StateFile, arg.GetRawText());

            case "status:get":
                return _tracker.Status;

            case "settings:get":
                return new { _settings.GameDir, _settings.AlwaysOnTop, dataDir = Paths.DataDir, logFile = Paths.LogFile };

            case "folder:choose":
            {
                var dlg = new Microsoft.Win32.OpenFolderDialog
                {
                    Title = "Choose your EverQuest Legends folder (or its Logs folder)",
                    InitialDirectory = Directory.Exists(_tracker.Status.GameDir) ? _tracker.Status.GameDir : @"C:\"
                };
                if (dlg.ShowDialog(this) == true)
                {
                    _settings.GameDir = dlg.FolderName;
                    _settings.Save();
                    _tracker.SetGameDir(dlg.FolderName);
                    _tracker.PollLog();
                    _tracker.PollInventory(true);
                }
                return _tracker.Status;
            }

            case "folder:autodetect":
            {
                var d = GameFolder.AutoDetect();
                if (d.Length > 0)
                {
                    _settings.GameDir = d; _settings.Save();
                    _tracker.SetGameDir(d); _tracker.PollLog(); _tracker.PollInventory(true);
                }
                return _tracker.Status;
            }

            case "folder:open":
                if (Directory.Exists(_tracker.Status.GameDir))
                    Process.Start(new ProcessStartInfo("explorer.exe", "\"" + _tracker.Status.GameDir + "\"") { UseShellExecute = true });
                return true;

            case "log:scan":
            {
                var r = await _tracker.ScanHistoryAsync();
                if (r.Ok) Post(new { kind = "events", batch = r.Loot });
                return new { ok = r.Ok, error = r.Error, lines = r.Lines, loot = r.Loot.Count };
            }

            case "inv:rescan":
                _tracker.PollInventory(true);
                return _tracker.Status;

            case "win:onTop":
                _settings.AlwaysOnTop = arg.ValueKind == JsonValueKind.True;
                Topmost = _settings.AlwaysOnTop;
                _settings.Save();
                return _settings.AlwaysOnTop;

            case "open:url":
                if (arg.ValueKind == JsonValueKind.String) OpenExternal(arg.GetString());
                return true;

            case "update:check":
                return new { result = await CheckForUpdateAsync(), version = _updater.ReadyVersion, current = Updater.CurrentVersion };

            case "update:apply":
                _updater.ApplyAndRestart();
                return true;

            case "log:openAppLog":
                if (File.Exists(Paths.LogFile)) Process.Start(new ProcessStartInfo(Paths.LogFile) { UseShellExecute = true });
                return true;

            default:
                throw new InvalidOperationException("Unknown call " + method);
        }
    }

    static void OpenExternal(string? url)
    {
        if (string.IsNullOrEmpty(url) || !url.StartsWith("https://", StringComparison.OrdinalIgnoreCase)) return;
        try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch (Exception ex) { Log.Error("open url", ex); }
    }

    void OnClosing()
    {
        _logTimer.Stop(); _invTimer.Stop();
        _settings.Bounds = WindowState == WindowState.Normal
            ? new WindowBounds { Left = Left, Top = Top, Width = Width, Height = Height }
            : new WindowBounds { Left = RestoreBounds.Left, Top = RestoreBounds.Top, Width = RestoreBounds.Width, Height = RestoreBounds.Height, Maximized = WindowState == WindowState.Maximized };
        _settings.Save();
        _updater.ApplyOnExit();
        Log.Info("Closed");
    }
}
