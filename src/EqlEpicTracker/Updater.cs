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

    public enum CheckResult { UpToDate, Ready, NotInstalled, Failed }

    Task<CheckResult>? _running;

    /// <summary>
    /// Looks for a newer release and downloads it. Safe to call at any time (startup, the timer, the Settings
    /// button): a check that's already running is shared rather than started twice.
    /// </summary>
    public Task<CheckResult> CheckAsync()
    {
        if (_running is { IsCompleted: false }) return _running;
        return _running = RunCheckAsync();
    }

    async Task<CheckResult> RunCheckAsync()
    {
        try
        {
            _mgr ??= new UpdateManager(new GithubSource(RepoUrl, null, false));
            if (!_mgr.IsInstalled) { Log.Info("Not installed via Setup; skipping update check"); return CheckResult.NotInstalled; }
            var info = await _mgr.CheckForUpdatesAsync();
            if (info == null) { Log.Info("No update available"); return _pending != null ? CheckResult.Ready : CheckResult.UpToDate; }
            var version = info.TargetFullRelease.Version.ToString();
            if (_pending != null && version == ReadyVersion) return CheckResult.Ready;
            await _mgr.DownloadUpdatesAsync(info);
            _pending = info;
            ReadyVersion = version;
            Log.Info("Update downloaded: " + ReadyVersion);
            return CheckResult.Ready;
        }
        catch (Exception ex) { Log.Error("Update check failed", ex); return CheckResult.Failed; }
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
