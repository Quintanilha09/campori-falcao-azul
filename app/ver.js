/* Imagem em tela cheia: arrastar, pinça com dois dedos, dois toques e botões. */
var Z = null;
function abrir(src, titulo) {
  fechar();
  var v = document.createElement('div');
  v.id = 'ver'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', titulo || 'Imagem ampliada');
  v.innerHTML = '<header><b>' + (titulo || '') + '</b><button data-zm="-1" aria-label="Diminuir">' + icon('magnifying-glass-minus') + '</button><button data-zm="1" aria-label="Aumentar">' + icon('magnifying-glass-plus') + '</button><button data-fechar aria-label="Fechar">' + icon('x') + '</button></header><div class="rola"><img alt="" draggable="false"></div>';
  document.body.appendChild(v);
  document.body.style.overflow = 'hidden';
  var area = v.querySelector('.rola'), img = v.querySelector('img');
  Z = { area: area, img: img, e: 1, x: 0, y: 0, min: 1, max: 1 };
  img.onload = ajustar; img.src = src;
  var dedos = {}, ultimo = 0, moveu = false;
  function meio() {
    var k = Object.keys(dedos), a = dedos[k[0]], b = dedos[k[1]] || a;
    return { n: k.length, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  function ponto(ev) { var r = area.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
  area.addEventListener('pointerdown', function (ev) {
    try { area.setPointerCapture(ev.pointerId); } catch (e) {}
    dedos[ev.pointerId] = ponto(ev);
    if (Object.keys(dedos).length === 1) moveu = false; else moveu = true;
  });
  area.addEventListener('pointermove', function (ev) {
    if (!dedos[ev.pointerId]) return;
    var antes = meio(); dedos[ev.pointerId] = ponto(ev); var agora = meio();
    if (Math.hypot(agora.x - antes.x, agora.y - antes.y) > 3) moveu = true;
    Z.x += agora.x - antes.x; Z.y += agora.y - antes.y;
    if (agora.n > 1 && antes.d > 0) zoomEm(agora.d / antes.d, agora.x, agora.y); else desenhar();
  });
  function soltar(ev) {
    if (!dedos[ev.pointerId]) return;
    var p = dedos[ev.pointerId]; delete dedos[ev.pointerId];
    if (ev.type !== 'pointerup' || moveu || Object.keys(dedos).length) return;
    var t = Date.now();
    if (t - ultimo < 320) { if (Z.e > Z.min * 1.5) ajustar(); else zoomEm(Z.min * 4 / Z.e, p.x, p.y); t = 0; }
    ultimo = t;
  }
  area.addEventListener('pointerup', soltar);
  area.addEventListener('pointercancel', soltar);
  area.addEventListener('wheel', function (ev) { ev.preventDefault(); var p = ponto(ev); zoomEm(ev.deltaY < 0 ? 1.25 : 0.8, p.x, p.y); }, { passive: false });
  area.addEventListener('gesturestart', function (ev) { ev.preventDefault(); });
  try { history.pushState({ ver: 1 }, ''); } catch (e) {}
}
function ajustar() {
  if (!Z || !Z.img.naturalWidth) return;
  var W = Z.area.clientWidth, H = Z.area.clientHeight;
  Z.min = Math.min(W / Z.img.naturalWidth, H / Z.img.naturalHeight);
  Z.max = Math.max(Z.min * 6, 2);
  Z.e = Z.min; Z.x = 0; Z.y = 0; desenhar();
}
function zoomEm(f, px, py) {
  if (!Z) return;
  var e = Math.min(Z.max, Math.max(Z.min, Z.e * f)), k = e / Z.e;
  Z.x = px - (px - Z.x) * k; Z.y = py - (py - Z.y) * k; Z.e = e; desenhar();
}
function desenhar() {
  var W = Z.area.clientWidth, H = Z.area.clientHeight, w = Z.img.naturalWidth * Z.e, h = Z.img.naturalHeight * Z.e;
  Z.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, Z.x));
  Z.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, Z.y));
  Z.img.style.width = w + 'px'; Z.img.style.transform = 'translate(' + Z.x + 'px,' + Z.y + 'px)';
}
function fechar() { var v = $('ver'); if (v) { v.remove(); document.body.style.overflow = ''; } Z = null; }
addEventListener('popstate', fechar);
addEventListener('resize', ajustar);
