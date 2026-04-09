const CACHE_NAME = 'nexus-hack-v1';
const ASSETS = [
    './',
    './index.html',
    './registration.html',
    './submission.html',
    './judging.html',
    './admin.html',
    './css/style.css',
    './js/utils.js',
    './js/landing.js',
    './js/registration.js',
    './js/submission.js',
    './js/judging.js',
    './js/admin.js',
    './assets/hero-bg.png',
    './assets/prizes.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});
