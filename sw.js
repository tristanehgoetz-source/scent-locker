const revision="3a155f93945e9b75",files=["./NOTICE.txt","./assets/cormorant-garamond-latin-500-normal-BsRWmXhO.woff2","./assets/cormorant-garamond-latin-500-normal-zIXX3Q-H.woff","./assets/cormorant-garamond-latin-600-normal-2CBVLo0M.woff","./assets/cormorant-garamond-latin-600-normal-Co1r35X9.woff2","./assets/dm-sans-latin-ext-wght-normal-BOFOeGcA.woff2","./assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","./assets/index-B6Z4PwN1.css","./assets/index-ChughhxN.js","./icon.svg","./icon180.png","./icon192.png","./icon512.png","./index.html","./manifest.webmanifest","./photos/armani-acqua-di-gio-eau-de-toilette-sm.webp","./photos/armani-acqua-di-gio-eau-de-toilette.webp","./photos/armani-armani-code-eau-de-toilette-sm.webp","./photos/armani-armani-code-eau-de-toilette.webp","./photos/bvlgari-aqva-pour-homme-sm.webp","./photos/bvlgari-aqva-pour-homme.webp","./photos/calvin-klein-ck-one-toilette-sm.webp","./photos/calvin-klein-ck-one-toilette.webp","./photos/calvin-klein-eternity-for-men-toilette-sm.webp","./photos/calvin-klein-eternity-for-men-toilette.webp","./photos/calvin-klein-euphoria-men-sm.webp","./photos/calvin-klein-euphoria-men.webp","./photos/calvin-klein-euphoria-sm.webp","./photos/calvin-klein-euphoria.webp","./photos/dior-eau-sauvage-sm.webp","./photos/dior-eau-sauvage.webp","./photos/dior-fahrenheit-toilette-sm.webp","./photos/dior-fahrenheit-toilette.webp","./photos/dior-sauvage-eau-de-toilette-sm.webp","./photos/dior-sauvage-eau-de-toilette.webp","./photos/dolce-gabbana-intenso-sm.webp","./photos/dolce-gabbana-intenso.webp","./photos/dolce-gabbana-light-blue-toilette-sm.webp","./photos/dolce-gabbana-light-blue-toilette.webp","./photos/hugo-boss-boss-alive-sm.webp","./photos/hugo-boss-boss-alive.webp","./photos/hugo-boss-hugo-man-sm.webp","./photos/hugo-boss-hugo-man.webp","./photos/jean-paul-gaultier-le-male-toilette-sm.webp","./photos/jean-paul-gaultier-le-male-toilette.webp","./photos/lancome-la-vie-est-belle-parfum-sm.webp","./photos/lancome-la-vie-est-belle-parfum.webp","./photos/lancome-tresor-parfum-sm.webp","./photos/lancome-tresor-parfum.webp","./photos/le-labo-santal-33-sm.webp","./photos/le-labo-santal-33.webp","./photos/nina-ricci-nina-toilette-sm.webp","./photos/nina-ricci-nina-toilette.webp","./photos/prada-paradoxe-sm.webp","./photos/prada-paradoxe.webp","./photos/rabanne-1-million-lucky-sm.webp","./photos/rabanne-1-million-lucky.webp","./photos/rabanne-1-million-toilette-sm.webp","./photos/rabanne-1-million-toilette.webp","./photos/rabanne-invictus-toilette-sm.webp","./photos/rabanne-invictus-toilette.webp","./photos/walnut-sm.webp","./photos/walnut.webp","./photos/ysl-black-opium-sm.webp","./photos/ysl-black-opium.webp","./photos/ysl-libre-sm.webp","./photos/ysl-libre.webp","./photos/ysl-mon-paris-sm.webp","./photos/ysl-mon-paris.webp"];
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
