// โปรแกรมดูแลร่างกาย: เก็บไฟล์ไว้ในเครื่องเพื่อเปิดได้แม้ไม่มีอินเทอร์เน็ต
// เมื่ออัปเดต index.html ให้เปลี่ยนเลขเวอร์ชันด้านล่าง เพื่อให้มือถือโหลดของใหม่
const CACHE = 'bodycare-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // หน้าแอป: ลองโหลดของใหม่จากเน็ตก่อน ถ้าออฟไลน์ใช้ของที่เก็บไว้
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // ไฟล์อื่นและฟอนต์ Google: ใช้ของในเครื่องก่อน แล้วค่อยเก็บของใหม่
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    })));
  }
});
