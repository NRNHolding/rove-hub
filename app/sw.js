/* ROVE HUB — service worker (patch274, 11 Des 2026)
   Hanya untuk notifikasi: di HP (Android Chrome / iPhone yang memasang HUB ke Layar Utama) notifikasi web
   wajib lewat service worker. Tak menyimpan cache apa pun — HUB selalu dimuat segar dari situs. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var id = (e.notification.data && e.notification.data.order) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) {
      var c = L[i];
      try { c.postMessage({ hub: 'bukaOrder', id: id }); } catch (x) {}
      if ('focus' in c) return c.focus();
    }
    return self.clients.openWindow('./');
  }));
});
