const version = "qs-v1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version),
        res = await fetch("/");
      if (!res.ok || !res.headers.get("Content-Type")?.includes("text/html"))
        return;
      const html = await res.clone().text();
      if (!html.includes("/assets/")) return;
      await cache.addAll([
        "/logo.svg",
        "/manifest.json",
        "/icon192.png",
        "/icon512.png",
        ...Array.from(
          html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g),
          (m) => m[1],
        ),
      ]);
      await cache.put("/", res);
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== "GET") return;
  if (u.pathname === "/")
    e.respondWith(fetch(e.request).catch(() => caches.match("/")));
  else if (/^\/(assets\/|logo.svg|icon\d+.png|manifest.json)/.test(u.pathname))
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
