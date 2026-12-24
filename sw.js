// โปรแกรมดูแลร่างกาย: เก็บไฟล์ไว้ในเครื่องเพื่อเปิดได้แม้ไม่มีอินเทอร์เน็ต
// เมื่ออัปเดต index.html ให้เปลี่ยนเลขเวอร์ชันด้านล่าง เพื่อให้มือถือโหลดของใหม่
const CACHE = 'bodycare-v7';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png',
  './assets/badge.webp',
  './assets/bars.webp',
  './assets/bed.webp',
  './assets/body-1.webp',
  './assets/body-2.webp',
  './assets/body-3.webp',
  './assets/body-4.webp',
  './assets/bottle.webp',
  './assets/bowl-chicken.webp',
  './assets/bowl-salad.webp',
  './assets/calendar.webp',
  './assets/dumbbell.webp',
  './assets/fruit.webp',
  './assets/girl-drink.webp',
  './assets/girl-lunge.webp',
  './assets/girl-run.webp',
  './assets/girl-salad.webp',
  './assets/girl-sidestretch.webp',
  './assets/girl-sleep.webp',
  './assets/heart-pulse.webp',
  './assets/heart.webp',
  './assets/i-apple.webp',
  './assets/i-bars.webp',
  './assets/i-bone.webp',
  './assets/i-bowl.webp',
  './assets/i-calc.webp',
  './assets/i-flame.webp',
  './assets/i-heart.webp',
  './assets/i-moon.webp',
  './assets/i-plus.webp',
  './assets/i-run.webp',
  './assets/i-scale.webp',
  './assets/i-stretch.webp',
  './assets/medal.webp',
  './assets/mountain.webp',
  './assets/ribbon.webp',
  './assets/salmon.webp',
  './assets/scale.webp',
  './assets/shoe.webp',
  './assets/smoothie.webp',
  './assets/stopwatch.webp',
  './assets/sun.webp',
  './assets/tape.webp',
  './assets/target.webp',
  './assets/towel.webp',
  './assets/trophy.webp',
  './assets/yogurt.webp'];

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
