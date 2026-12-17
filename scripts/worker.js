const prefix = "scent-locker:" + self.registration.scope + ":";
const name = prefix + revision;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      await cache.addAll(
        files.map((file) => new Request(file, { cache: "reload" })),
      );
    })(),
  ),
);
self.addEventListener("message", (event) => {
  if (event.data === "activate") event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      const file =
        new URL(req.url).pathname === new URL(self.registration.scope).pathname
          ? "./index.html"
          : req;
      return (await cache.match(file, { ignoreSearch: true })) || fetch(req);
    })(),
  );
});
