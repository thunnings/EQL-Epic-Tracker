'use strict';
// window.eql: the page's connection to the Windows app (MainWindow.cs) over WebView2 messaging.
(function () {
  const wv = window.chrome && window.chrome.webview;
  let seq = 0;
  const pending = {};
  const eventHandlers = [], statusHandlers = [];
  if (wv) {
    wv.addEventListener('message', e => {
      const m = e.data || {};
      if (m.kind === 'reply') {
        const p = pending[m.id];
        if (!p) return;
        delete pending[m.id];
        if (m.error) p.reject(new Error(m.error)); else p.resolve(m.result);
      } else if (m.kind === 'events') {
        for (const f of eventHandlers) f(m.batch || []);
      } else if (m.kind === 'status') {
        for (const f of statusHandlers) f(m.status || {});
      }
    });
  }
  function call(method, arg) {
    if (!wv) return Promise.reject(new Error('Not running inside EQL Epic Tracker'));
    return new Promise((resolve, reject) => {
      const id = ++seq;
      pending[id] = { resolve, reject };
      wv.postMessage({ kind: 'call', id, method, arg });
    });
  }
  window.eql = {
    loadState: () => call('state:load'),
    saveState: s => call('state:save', s),
    getStatus: () => call('status:get'),
    getSettings: () => call('settings:get'),
    chooseFolder: () => call('folder:choose'),
    autodetect: () => call('folder:autodetect'),
    openFolder: () => call('folder:open'),
    scanLog: () => call('log:scan'),
    rescanInventory: () => call('inv:rescan'),
    setOnTop: on => call('win:onTop', !!on),
    openUrl: u => call('open:url', u),
    checkUpdate: () => call('update:check'),
    applyUpdate: () => call('update:apply'),
    openAppLog: () => call('log:openAppLog'),
    onEvents: f => eventHandlers.push(f),
    onStatus: f => statusHandlers.push(f)
  };
})();
