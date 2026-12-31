/* Versão web (iPhone): guarda tudo no aparelho e só troca de versão quando todos os arquivos conferem. */
var PRE = 'campori-', emCurso = null;

async function lista() {
  const r = await fetch('../version.txt?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('versão');
  const l = (await r.text()).trim().split('\n');
  return { n: +l[0].split(' ')[1], f: l.slice(1).map(x => x.split(' ')) };
}
async function pronta() {
  const ks = (await caches.keys()).filter(k => k.startsWith(PRE))
    .sort((a, b) => b.slice(PRE.length) - a.slice(PRE.length));
  for (const k of ks) {
    const c = await caches.open(k);
    if (await c.match('ok')) return { c: c, n: +k.slice(PRE.length) };
  }
  return null;
}
async function sha(r) {
  const h = await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer());
  return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, '0')).join('');
}
async function baixar() {
  const m = await lista(), atual = await pronta();
  if (atual && atual.n >= m.n) return { n: atual.n, novo: false };
  const c = await caches.open(PRE + m.n);
  // seis arquivos por vez: são centenas de pedaços de mapa
  let prox = 0;
  async function fila() {
    while (prox < m.f.length) {
      const [soma, f] = m.f[prox++];
      let r = (await c.match(f)) || (atual && await atual.c.match(f));
      if (!r || await sha(r) !== soma) {
        r = await fetch(f + '?v=' + m.n, { cache: 'no-store' });
        if (!r.ok || await sha(r) !== soma) throw new Error(f);
      }
      await c.put(f, r);
    }
  }
  await Promise.all([fila(), fila(), fila(), fila(), fila(), fila()]);
  await c.put('ok', new Response('1'));
  for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== PRE + m.n) await caches.delete(k);
  return { n: m.n, novo: !!atual };
}
function atualizar() {
  if (!emCurso) emCurso = baixar().finally(() => { emCurso = null; });
  return emCurso;
}
self.addEventListener('install', e => e.waitUntil(atualizar().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => e.waitUntil(atualizar().then(
  r => e.source.postMessage(r), () => e.source.postMessage({ erro: true }))));
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0], base = self.registration.scope;
  if (e.request.method !== 'GET' || !u.startsWith(base)) return;
  e.respondWith((async () => {
    const p = await pronta();
    const r = p && await p.c.match(u === base ? 'index.html' : u);
    if (!r) return fetch(e.request);
    // O Safari pede vídeo em pedaços (Range): recorta do arquivo guardado.
    const m = /^bytes=(\d*)-(\d*)$/.exec(e.request.headers.get('range') || '');
    if (!m || (!m[1] && !m[2])) return r;
    const b = await r.blob(), ini = m[1] ? +m[1] : Math.max(0, b.size - +m[2]);
    const fim = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
    if (ini > fim) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + b.size } });
    return new Response(b.slice(ini, fim + 1), { status: 206, headers: {
      'Content-Type': u.endsWith('.mp4') ? 'video/mp4' : r.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': 'bytes ' + ini + '-' + fim + '/' + b.size, 'Content-Length': String(fim - ini + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
