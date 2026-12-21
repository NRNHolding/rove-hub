/* App Rove — service worker (21 Des 2026). Terpisah dari sw.js HUB (yang tak menyimpan apa pun).
   User: "versi sebelumnya tetap di pakai, dan akan update ketika di pencet update app".
   Halaman app selalu dibuka dari versi yang TERPASANG di perangkat (simpanan 'rove-app', kunci __app). Versi baru hanya
   dipasang oleh tombol "Update app" di app.js (apUpdate). Berkas ini sendiri selalu ikut yang terbaru dari situs, jadi
   nama simpanan & kuncinya JANGAN diubah: halaman versi lama masih memakainya.
   Pengaman: versi terpasang yang 3x berturut-turut dibuka tapi tak pernah berhasil tampil diganti versi terbaru. */
var SIMPAN = 'rove-app';
function kunci(n) { return new URL(n, self.registration.scope).href; }
function ambilBaru() {
  return fetch(new Request(kunci('./') + '?sw=' + Date.now(), { cache: 'no-store' })).then(function (r) {
    if (!r.ok) return r;
    return r.text().then(function (t) {
      var utuh = /<\/html>\s*$/.test(t) && /const VERSI='[^']+'/.test(t);
      var h = { headers: { 'Content-Type': 'text/html; charset=utf-8' } };
      if (!utuh) return new Response(t, h);
      return caches.open(SIMPAN).then(function (c) {
        return Promise.all([c.put(kunci('__app'), new Response(t, h)), c.put(kunci('__buka'), new Response('0'))]);
      }).catch(function () {}).then(function () { return new Response(t, h); });
    });
  });
}
function buka() {
  return caches.open(SIMPAN).then(function (c) {
    return Promise.all([c.match(kunci('__app')), c.match(kunci('__buka'))]).then(function (x) {
      if (!x[0]) return ambilBaru();
      return (x[1] ? x[1].text() : Promise.resolve('0')).then(function (n) {
        n = (+n || 0) + 1;
        if (n > 3) return ambilBaru().then(function (r) { return r.ok ? r : x[0]; }, function () { return x[0]; });
        return c.put(kunci('__buka'), new Response(String(n))).catch(function () {}).then(function () { return x[0]; });
      });
    });
  }).catch(function () { return fetch(kunci('./'), { cache: 'no-store' }); });
}
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(SIMPAN).then(function (c) { return c.match(kunci('__app')); })
    .then(function (ada) { return ada ? null : ambilBaru(); }).catch(function () {}));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET') return;   /* data, versi.txt, ikon: langsung ke jaringan */
  var p = new URL(e.request.url).pathname, akar = new URL(self.registration.scope).pathname;
  if (p !== akar && p !== akar + 'index.html') return;
  e.respondWith(buka());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var id = (e.notification.data && e.notification.data.order) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    L = L.filter(function (c) { return c.url.indexOf(self.registration.scope) === 0; });
    for (var i = 0; i < L.length; i++) {
      var c = L[i];
      try { c.postMessage({ hub: 'bukaOrder', id: id }); } catch (x) {}
      if ('focus' in c) return c.focus();
    }
    return self.clients.openWindow('./');
  }));
});
