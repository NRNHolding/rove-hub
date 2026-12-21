/* ROVE HUB & App Rove — service worker (21 Des 2026; dulu hanya untuk notifikasi, patch274).
   User: "versi sebelumnya tetap di pakai, dan akan update ketika di pencet update app" · "rove hub juga sama".
   Satu berkas untuk dua alamat: rove-hub/ (simpanan 'rove-hub') dan rove-hub/app/ (simpanan 'rove-app').
   Halaman selalu dibuka dari versi yang TERPASANG di perangkat (kunci __app). Versi baru hanya dipasang oleh tombol
   "Update app" (HUB: versiUpdate · app: apUpdate). Berkas ini sendiri selalu ikut yang terbaru dari situs, jadi nama
   simpanan & kuncinya JANGAN diubah: halaman versi lama masih memakainya.
   Pengaman: versi terpasang yang 3x berturut-turut dibuka tapi tak pernah berhasil tampil diganti versi terbaru. */
var AKAR = new URL(self.registration.scope).pathname, SIMPAN = /\/app\/$/.test(AKAR) ? 'rove-app' : 'rove-hub';
function halaman(u) { var p = new URL(u).pathname; return p === AKAR || p === AKAR + 'index.html'; }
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
  if (!halaman(e.request.url)) return;   /* rove-hub/preview/ dan rove-hub/app/ bukan urusan sw HUB */
  e.respondWith(buka());
});
/* 21 Des 2026 (patch296): notifikasi dari server — tetap masuk walau HUB / app ditutup. Isinya {j,i,tag,o,n}.
   Sedang dilihat = tak perlu muncul (kecuali Safari / iPhone, yang mewajibkan tiap push ditampilkan). */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  var ua = self.navigator.userAgent || '', safari = /Safari/.test(ua) && !/Chrome|Chromium|Android/.test(ua);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    var lihat = function (c) { return c.focused && c.visibilityState === 'visible'; };
    L.forEach(function (c) { try { c.postMessage({ hub: 'tiba', j: d.j || '', lihat: lihat(c) }); } catch (x) {} });   /* halaman yang terbuka menarik data baru saat itu juga */
    if (!safari && d.tag !== 'rovehub-uji' && L.some(lihat)) return null;
    return self.registration.showNotification('ROVE — ' + (d.j || 'Ada tugas yang menunggumu'), { body: d.i || '', tag: d.tag || 'rovehub-ingat-ringkas', renotify: true, requireInteraction: true, icon: 'ikon-192.png', badge: 'ikon-192.png', data: { order: d.o || '', ke: d.ke || '' } });
  }).then(function () { try { if (d.n && self.navigator.setAppBadge) return self.navigator.setAppBadge(d.n); } catch (x) {} }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var id = (e.notification.data && e.notification.data.order) || '', ke = (e.notification.data && e.notification.data.ke) || '', hub = AKAR.replace(/app\/$/, '');
  if (ke === 'tim' && hub !== AKAR) { e.waitUntil(self.clients.openWindow(hub + '?ke=tim')); return; }   /* rangkuman pagi dibuka di HUB; keputusan Direktur juga ada di App Rove */
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    L = L.filter(function (c) { return halaman(c.url); });
    for (var i = 0; i < L.length; i++) {
      var c = L[i];
      try { c.postMessage(ke ? { hub: ke === 'tim' ? 'bukaTim' : ke === 'lapor' ? 'bukaLapor' : 'bukaPutus' } : { hub: 'bukaOrder', id: id }); } catch (x) {}
      if ('focus' in c) return c.focus();
    }
    return self.clients.openWindow(ke ? './?ke=' + encodeURIComponent(ke) : id ? './?o=' + encodeURIComponent(id) : './');
  }));
});
