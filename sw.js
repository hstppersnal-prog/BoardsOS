/* BoardTopper OS offline service worker — no push server or external requests. */
const CACHE = "boardtopper-os-v1.2.0";
const CORE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./USER-GUIDE.md",
  "./syllabus.js",
  "./guide.mp4",
  "./guide-poster.png",
  "./guide.vtt",
  "./guide-narration.md",
  "./icon.svg",
  "./icon-192.png",
  "./apple-touch-icon.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("boardtopper-os-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function rangeResponse(cached, range) {
  // Support the single byte ranges used by common audio/video players. The
  // complete MP4 remains in the cache; a partial network response is never
  // allowed to replace it.
  const match = /^bytes=(\d*)-(\d*)$/.exec(String(range || "").trim());
  if (!match || (!match[1] && !match[2])) return null;
  const buffer = await cached.arrayBuffer(), size = buffer.byteLength;
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) return new Response(null, {status:416, headers:{"Content-Range":`bytes */${size}`}});
    start = Math.max(0, size - suffix); end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= size || end < start) {
    return new Response(null, {status:416, headers:{"Content-Range":`bytes */${size}`}});
  }
  const headers = new Headers(cached.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Length", String(end - start + 1));
  return new Response(buffer.slice(start, end + 1), {status:206, statusText:"Partial Content", headers});
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) caches.open(CACHE).then((cache) => cache.put("./index.html", response.clone()));
          return response;
        })
        .catch(() => caches.match("./index.html").then((response) => response || caches.match("./")))
    );
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request) || await caches.match(request.url);
    if (cached && request.headers.has("range")) {
      const ranged = await rangeResponse(cached, request.headers.get("range"));
      if (ranged) return ranged;
    }
    const network = fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200 && response.type === "basic" && !request.headers.has("range")) {
          caches.open(CACHE).then((cache) => cache.put(request, response.clone()));
        }
        return response;
      })
      .catch(() => null);
    return cached || network.then((response) => response || new Response("Offline asset unavailable", {status:504, headers: {"Content-Type": "text/plain"}}));
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({type: "window", includeUncontrolled: true}).then((clients) => {
      const existing = clients.find((client) => "focus" in client);
      if (existing) return existing.focus();
      if (self.clients.openWindow) return self.clients.openWindow("./");
    })
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
