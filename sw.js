const CACHE_NAME = '9g-diary-v1';

// Файлы интерфейса, которые сохраняются в память телефона
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.jpg'
];

// 1. Установка Service Worker и кэширование оболочки сайта
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// 2. Очистка старого кэша при обновлении версии
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 3. Обработка запросов: Firebase всегда из сети, интерфейс — сеть с запасом из кэша
self.addEventListener('fetch', (event) => {
  self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("firebasedatabase.app")) return;
  // дальше остаётся твой старый код без изменений
});
  const url = event.request.url;

  // Не кэшируем запросы к базе Firebase и хранилищу фото ДЗ
  if (
    url.includes('firebaseio.com') ||
    url.includes('googleapis.com') ||
    url.includes('firebasestorage') ||
    url.includes('gstatic.com')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
