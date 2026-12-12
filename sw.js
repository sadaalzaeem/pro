'use strict';
// Retire the old PRO cache handler without deleting saved data.
self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', function (event) {
  event.waitUntil(self.registration.unregister());
});
