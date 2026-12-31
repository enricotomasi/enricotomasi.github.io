const OLD = new Set([
  'New Game Project-sw-cache-1767121175|394186951',
  'New Game Project-sw-cache-1767121554|772834083',
  'New Game Project-sw-cache-1767170396|57664021',
  'New Game Project-sw-cache-1768126676|714391657',
  'RaccattaMonitorG-sw-cache-1768137772|1045069189',
  'RaccattaMonitorG-sw-cache-1768138616|1888313698',
  'RaccattaMonitorG-sw-cache-1768138778|2051103833',
  'RaccattaMonitorG-sw-cache-1768731843|3251379133',
  'RaccattaMonitorG-sw-cache-1768732530|3938504027',
  'RaccattaMonitorG-sw-cache-1786369359|3131731849',
  'RaccattaMonitorG-sw-cache-1786369972|3744758453'
]);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (OLD.has(key)) await caches.delete(key);
  await self.clients.claim();
  await self.registration.unregister();
})()));
