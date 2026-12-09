using System;
using System.Reflection;
using System.Threading.Tasks;
using EqlEpicTracker.Core;
using Velopack;
using Velopack.Sources;

namespace EqlEpicTracker;

/// <summary>Checks GitHub Releases for a newer version, downloads it in the background, applies on restart or exit.</summary>
public sealed class Updater
{
    public const string RepoUrl = "https://github.com/thunnings/EQL-Epic-Tracker";

    UpdateManager? _mgr;
    UpdateInfo? _pending;

    public string? ReadyVersion { get; private set; }

    public static string CurrentVersion =>
        Assembly.GetExecutingAssembly().GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion?.Split('+')[0]
        ?? Assembly.GetExecutingAssembly().GetName().Version?.ToString() ?? "dev";

    public async Task CheckAsync(Action onReady)
    {
        try
        {
            _mgr = new UpdateManager(new GithubSource(RepoUrl, null, false));
            if (!_mgr.IsInstalled) { Log.Info("Not installed via Setup; skipping update check"); return; }
            var info = await _mgr.CheckForUpdatesAsync();
            if (info == null) { Log.Info("No update available"); return; }
            await _mgr.DownloadUpdatesAsync(info);
            _pending = info;
            ReadyVersion = info.TargetFullRelease.Version.ToString();
            Log.Info("Update downloaded: " + ReadyVersion);
            onReady();
        }
        catch (Exception ex) { Log.Error("Update check failed", ex); }
    }

    public void ApplyAndRestart()
    {
        if (_mgr != null && _pending != null) _mgr.ApplyUpdatesAndRestart(_pending.TargetFullRelease);
    }

    /// <summary>If an update is waiting and the user didn't restart, install it after the app closes.</summary>
    public void ApplyOnExit()
    {
        try
        {
            if (_mgr != null && _pending != null) _mgr.WaitExitThenApplyUpdates(_pending.TargetFullRelease, true, false);
        }
        catch (Exception ex) { Log.Error("Apply on exit failed", ex); }
    }
}
