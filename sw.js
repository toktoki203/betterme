const cache = "betterme-v2-native-pro",
  files = [
    "./",
    "./index.html",
    "./BetterMe.svg",
    "./src/ui.css",
    "./src/rig.js",
    "./src/library.js",
    "./src/app.js",
    "./src/guest.js",
    "./src/engine.js",
    "./src/store.js",
    "./manifest.webmanifest",
  ];
self.oninstall = (e) =>
  e.waitUntil(caches.open(cache).then((c) => c.addAll(files)));
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k !== cache).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
self.onfetch = (e) => {
  if (e.request.method !== "GET") return;
  let u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  let clean = new URL(u.href);
  clean.search = "";
  let isCore = files.some(
    (f) => new URL(f, self.registration.scope).href === clean.href,
  );
  let isMedia = u.pathname.includes("/media/");
  if (isCore || isMedia) {
    e.respondWith(
      caches.open(cache).then((c) =>
        c.match(clean.href).then((hit) => {
          if (hit) return hit;
          return fetch(e.request)
            .then((res) => {
              if (res && res.ok && res.status === 200) {
                c.put(clean.href, res.clone());
              }
              return res;
            })
            .catch(() => new Response("", { status: 503 }));
        }),
      ),
    );
  }
};
