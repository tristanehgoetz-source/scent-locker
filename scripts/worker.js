const prefix = "scent-locker:" + self.registration.scope + ":";
const name = prefix + revision;
const isPhoto = (file) => file.startsWith("./photos/");
const photoUrls = new Set(
  files
    .filter(isPhoto)
    .map((path) => new URL(path, self.registration.scope).href),
);

// Keep the core installation atomic. A missing optional image must never block it.
async function cachePhoto(cache, request) {
  const response = await fetch(request);
  if (
    response.ok &&
    response.headers.get("Content-Type")?.startsWith("image/")
  ) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}
async function install() {
  const cache = await caches.open(name);
  await cache.addAll(
    files
      .filter((f) => !isPhoto(f))
      .map((f) => new Request(f, { cache: "reload" })),
  );
  // The small reviewed album is available offline even before opening Discover.
  const queue = [...photoUrls];
  // Limit the whole optional pass, even when every photo request stalls.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  async function next() {
    while (queue.length && !controller.signal.aborted) {
      const url = queue.shift();
      try {
        await cachePhoto(
          cache,
          new Request(url, {
            cache: "reload",
            signal: controller.signal,
          }),
        );
      } catch {
        /* retry on demand */
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, next));
  clearTimeout(timeout);
}
self.addEventListener("install", (event) => event.waitUntil(install()));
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
      const cached = await cache.match(file, { ignoreSearch: true });
      if (cached) return cached;
      return photoUrls.has(req.url) ? cachePhoto(cache, req) : fetch(req);
    })(),
  );
});
