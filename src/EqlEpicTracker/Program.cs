using System;
using System.Threading;
using System.Windows;
using EqlEpicTracker.Core;
using Velopack;

namespace EqlEpicTracker;

public static class Program
{
    [STAThread]
    public static void Main(string[] args)
    {
        // Must run first: handles install / update / uninstall hooks and exits when needed.
        VelopackApp.Build().Run();

        using var mutex = new Mutex(true, "EqlEpicTracker.SingleInstance", out bool firstInstance);
        if (!firstInstance)
        {
            MessageBox.Show("EQL Epic Tracker is already running.", "EQL Epic Tracker", MessageBoxButton.OK, MessageBoxImage.Information);
            return;
        }

        Log.Info("Starting EQL Epic Tracker " + Updater.CurrentVersion);
        var app = new Application { ShutdownMode = ShutdownMode.OnMainWindowClose };
        app.DispatcherUnhandledException += (_, e) =>
        {
            Log.Error("Unhandled UI exception", e.Exception);
            MessageBox.Show("Something went wrong:\n\n" + e.Exception.Message + "\n\nDetails were written to " + Paths.LogFile, "EQL Epic Tracker", MessageBoxButton.OK, MessageBoxImage.Warning);
            e.Handled = true;
        };
        AppDomain.CurrentDomain.UnhandledException += (_, e) => Log.Error("Unhandled exception", e.ExceptionObject as Exception);
        app.Run(new MainWindow());
    }
}
