// Generado por scripts/build-pwa.js - no editar a mano
const VERSION = "32bf095b5b66";
const BASE = "/himnos";
const APP_CACHE = 'himnos-app-' + VERSION;
const SHEET_CACHE = 'himnos-partituras-v1';
const FILES = ["/himnos/_expo/static/js/web/entry-3df05768b6e4f8cd19f640738ae55cce.js","/himnos/assets/assets/sheet/melodies.d59c1b514a2fbd076c1f9a9b85ee6237.mel","/himnos/assets/node_modules/@expo-google-fonts/instrument-sans/400Regular/InstrumentSans_400Regular.2b81d5b6a0ff6239ab299c80e4fcceb7.ttf","/himnos/assets/node_modules/@expo-google-fonts/instrument-sans/500Medium/InstrumentSans_500Medium.e0b177a490e51f6ceac9eedac735288c.ttf","/himnos/assets/node_modules/@expo-google-fonts/instrument-sans/600SemiBold/InstrumentSans_600SemiBold.b0c4d14368e931d548bddc090025985c.ttf","/himnos/assets/node_modules/@expo-google-fonts/newsreader/400Regular/Newsreader_400Regular.b1d919187d5645f84124ef065868ba9e.ttf","/himnos/assets/node_modules/@expo-google-fonts/newsreader/400Regular_Italic/Newsreader_400Regular_Italic.f7b81d92eb42d85de96b6dc1c72d2c36.ttf","/himnos/assets/node_modules/@expo-google-fonts/newsreader/500Medium/Newsreader_500Medium.df89e83cfd4e37176dda53076a01b3b7.ttf","/himnos/assets/node_modules/@react-navigation/elements/lib/module/assets/back-icon-mask.5223c8d9b0d08b82a5670fb5f71faf78.png","/himnos/assets/node_modules/@react-navigation/elements/lib/module/assets/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/himnos/assets/node_modules/expo-router/assets/error.563d5e3294b67811d0a1aede6f601e30.png","/himnos/assets/node_modules/expo-router/assets/file.b6c297a501e289394b0bc5dc69c265e6.png","/himnos/assets/node_modules/expo-router/assets/forward.9d9c5644f55c2f6e4b7f247c378b2fe9.png","/himnos/assets/node_modules/expo-router/assets/pkg.5974eb3e1c5314e8d5a822702d7d0740.png","/himnos/favicon.ico","/himnos/icons/apple-touch-icon.png","/himnos/icons/icon-192.png","/himnos/icons/icon-512.png","/himnos/index.html","/himnos/manifest.webmanifest"];

// Versión nueva: se guarda completa antes de reemplazar a la anterior.
//  - Los archivos con huella en el nombre (entry-<hash>.js, fuente.<hash>.ttf...) no cambian: se copian de la versión
//    anterior y solo se descarga lo nuevo (importa en el iPhone con datos).
//  - Lo demás (index.html, manifest, íconos) se pide saltándose la caché del navegador: GitHub Pages deja copias
//    de 10 minutos y una vieja mezclaría versiones.
const HASHED = /[.-][0-9a-f]{16,}\.[a-z0-9]+$/i;
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    const olds = (await caches.keys()).filter((k) => k.startsWith('himnos-app-') && k !== APP_CACHE);
    const oldCaches = await Promise.all(olds.map((k) => caches.open(k)));
    await Promise.all(FILES.map(async (url) => {
      if (HASHED.test(url)) {
        for (const old of oldCaches) {
          const hit = await old.match(url);
          if (hit) return cache.put(url, hit);
        }
      }
      const res = await fetch(new Request(url, { cache: 'reload' }));
      if (!res.ok) throw new Error(url + ' ' + res.status);
      return cache.put(url, res);
    }));
    await self.skipWaiting();
  })());
});

// Toma el control de las páginas abiertas: index.html recarga la app (o avisa si la persona la está usando).
// Una página abierta en segundo plano se recarga de una vez: así también se actualizan las que traen
// el index.html de antes de este aviso.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('himnos-app-') && k !== APP_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    const pages = await self.clients.matchAll({ type: 'window' });
    for (const page of pages) {
      if (page.visibilityState === 'hidden' && page.navigate) page.navigate(page.url).catch(() => {});
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Cualquier ruta de la app (/hymn/S12, /categories...) abre la app guardada
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(APP_CACHE)
        .then((c) => c.match(BASE + '/index.html'))
        .then((r) => r || fetch(req))
    );
    return;
  }

  // Partituras, su letra en español y Verovio: se guardan la primera vez que se usan
  if (/\.(mei|lyr|vjs)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(SHEET_CACHE).then((c) =>
        c.match(req, { ignoreSearch: true }).then((hit) =>
          hit || fetch(req).then((res) => {
            if (res.ok) c.put(req, res.clone());
            return res;
          })
        )
      )
    );
    return;
  }

  // Las fuentes se piden con ?platform=web&hash=...; el nombre del archivo ya lleva su hash, así que se ignora
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
