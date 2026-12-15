const cache = "betterme-v17-guest",
  files = [
    "./",
    "./index.html",
    "./BetterMe.svg",
    "./src/ui.css",
    "./src/app.js",
    "./src/guest.js",
    "./src/engine.js",
    "./src/store.js",
    "./manifest.webmanifest",
  ];
self.oninstall = (e) =>
  e.waitUntil(caches.open(cache).then((c) => c.addAll(files)));
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  let u = new URL(e.request.url);
  u.search = "";
  if (
    e.request.method === "GET" &&
    files.some((f) => new URL(f, self.registration.scope).href === u.href)
  )
    e.respondWith(
      caches
        .open(cache)
        .then((c) => c.match(u.href))
        .then((hit) => hit || fetch(e.request)),
    );
};
