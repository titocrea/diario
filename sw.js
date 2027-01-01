// Ogni versione ha la sua cache, riempita tutta insieme e controllata file per file.
// Nome e impronte li scrive build.py: se la pubblicazione e' incompleta resta in uso la versione vecchia.
const C = 'diario-18-0eb6e267b5',
  FILES = {
  "./": "c22303919a96208676bafc633bc110f5190038f22e9a34c2e7664eb32116f431",
  "./arte.css": "837b80bd1108ec79a96c0ddf65fe01f5cf52c1b8a7bbbe97727544af77ec2d4b",
  "./lessico.bin": "e57cc693811d854b5460ba9cac16f9e6dbcfb1a3c2167c4fc301c17c05f4dc2c",
  "./manifest.webmanifest": "c89ab834e7cc142982aa98ea39ea9dee6063d990a9886a5e79314275fad0211d",
  "./icon-180.png": "8fb0b86dcea380189878fdb544bda7ca1b54fcc897ca172e9a42df1c87c8b9d8",
  "./icon-192.png": "dcf2e8d51f818317372163221901594f941f3febf6dc840a4f5e127f3b88673c",
  "./icon-512.png": "3f8d263d82ba16f90d1e40e9eac3cb2be32983a3e14a6c451022895561ba90ad"
};
const impronta = async (b) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
self.addEventListener('install', (e) =>
  e.waitUntil(
    Promise.all(
      Object.entries(FILES).map(async ([f, h]) => {
        const r = await fetch(new Request(f, { cache: 'reload' }));
        if (!r.ok || r.redirected || (await impronta(await r.clone().arrayBuffer())) !== h) throw new Error('File diverso: ' + f);
        return [f, r];
      }),
    ).then(async (L) => {
      const c = await caches.open(C);
      await Promise.all(L.map(([f, r]) => c.put(f, r)));
    }),
  ),
);
// niente skipWaiting automatico: lo chiede la pagina quando il diario e' chiuso
self.addEventListener('message', (e) => {
  if (e.data === 'avanti') self.skipWaiting();
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x !== C && x.startsWith('diario-')).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const k = /(\/|\/index\.html)$/.test(u.pathname) ? './' : r;
  e.respondWith(
    caches
      .open(C)
      .then((c) => c.match(k, { ignoreSearch: true }))
      .then((h) => h || fetch(r)),
  );
});
