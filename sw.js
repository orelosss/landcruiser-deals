// אפליקציית המועדון: תמיד מנסים רשת קודם (תוכן טרי), ורק בלי קליטה מציגים את העותק האחרון שנשמר
const C = "lc-v27";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./index.html", "./data.json", "./brand/logo.png", "./img/tilt-150-side.webp", "./img/tilt-150-rear.webp"]).catch(() => {}))) });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)) } return res })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === "navigate" ? caches.match("./") : Response.error()))));
});

// התראות מהמועדון (אוראל 1.1.27): הודעה שנשלחת מהמחשב של המועדון, ולחיצה פותחת את הקישור שבה
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {} } catch (x) { d = { body: e.data ? e.data.text() : "" } }
  e.waitUntil(self.registration.showNotification(d.title || "לאנדקרוזר ישראל", {
    body: d.body || "", icon: "app/icon-192.png", badge: "app/badge-96.png", dir: "rtl", lang: "he",
    tag: d.tag || undefined, data: { url: d.url || "./" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if ("focus" in w) { w.navigate(url).catch(() => {}); return w.focus() }
    return clients.openWindow(url);
  }));
});
