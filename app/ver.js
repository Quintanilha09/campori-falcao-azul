/* Imagem em tela cheia: arrastar, pinça com dois dedos, dois toques e botões. */
var Z = null;
function abrir(src, titulo) {
  fechar();
  var v = document.createElement('div');
  v.id = 'ver'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', titulo || 'Imagem ampliada');
  v.innerHTML = '<header><b>' + (titulo || '') + '</b>' + (COMP[src] ? '<button data-share="' + src + '" aria-label="Compartilhar">' + icon('share-network') + '</button>' : '') + '<button data-zm="-1" aria-label="Diminuir">' + icon('magnifying-glass-minus') + '</button><button data-zm="1" aria-label="Aumentar">' + icon('magnifying-glass-plus') + '</button><button data-fechar aria-label="Fechar">' + icon('x') + '</button></header><div class="rola"><div class="tela"><img alt="" draggable="false"></div></div>';
  document.body.appendChild(v);
  document.body.style.overflow = 'hidden';
  var area = v.querySelector('.rola'), img = v.querySelector('img');
  var mapa = MAPAS.filter(function (m) { return src === 'mapas/' + m[0] + '.jpg'; })[0];
  Z = { area: area, img: img, tela: v.querySelector('.tela'), e: 1, x: 0, y: 0, min: 1, max: 1, lad: mapa && mapa[3], id: mapa && mapa[0], pecas: {} };
  area.classList.add('carregando');
  img.onload = function () { area.classList.remove('carregando'); ajustar(); };
  img.onerror = function () { area.classList.remove('carregando'); recado('Não consegui abrir a imagem.'); };
  img.src = src;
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
    if (t - ultimo < 320) { suave(); if (Z.e > Z.min * 1.5) ajustar(); else zoomEm(Z.min * 4 / Z.e, p.x, p.y); t = 0; }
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
  Z.W = Z.lad ? Z.lad.w : Z.img.naturalWidth; Z.H = Z.lad ? Z.lad.h : Z.img.naturalHeight;
  Z.min = Math.min(W / Z.W, H / Z.H);
  Z.max = Z.lad ? 1.1 : Math.max(Z.min * 6, 2);
  Z.e = Z.min; Z.x = 0; Z.y = 0; desenhar();
}
function zoomEm(f, px, py) {
  if (!Z) return;
  var e = Math.min(Z.max, Math.max(Z.min, Z.e * f)), k = e / Z.e;
  Z.x = px - (px - Z.x) * k; Z.y = py - (py - Z.y) * k; Z.e = e; desenhar();
}
function desenhar() {
  if (!Z.W) return;
  var W = Z.area.clientWidth, H = Z.area.clientHeight, w = Z.W * Z.e, h = Z.H * Z.e;
  Z.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, Z.x));
  Z.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, Z.y));
  var cab = Z.area.parentNode.querySelectorAll('[data-zm]');
  cab[0].classList.toggle('fim', Z.e <= Z.min * 1.001); cab[1].classList.toggle('fim', Z.e >= Z.max * 0.999);
  Z.tela.style.width = w + 'px'; Z.tela.style.height = h + 'px'; Z.tela.style.transform = 'translate(' + Z.x + 'px,' + Z.y + 'px)';
  if (Z.lad) ladrilhos(W, H);
}
/* Zoom por botão ou dois toques desliza em vez de saltar. */
function suave() {
  if (!Z) return;
  var t = Z.tela; t.classList.add('suave'); clearTimeout(t.fimSuave);
  t.fimSuave = setTimeout(function () { t.classList.remove('suave'); }, 230);
}
/* Mapa grande: só carrega os pedaços nítidos que estão na tela. */
function ladrilhos(W, H) {
  var L = Z.lad, preciso = Z.e * L.w * Math.min(devicePixelRatio || 1, 3);
  if (preciso <= L.base * 1.15) return;
  var n = L.n.filter(function (x) { return x[1] * 1.15 >= preciso; })[0] || L.n[L.n.length - 1];
  var nivel = n[0], lw = n[1], lh = n[2], t = L.t, f = Z.e * L.w / lw, visiveis = {};
  var x0 = Math.max(0, Math.floor(-Z.x / f / t)), x1 = Math.min(Math.ceil(lw / t), Math.ceil((W - Z.x) / f / t));
  var y0 = Math.max(0, Math.floor(-Z.y / f / t)), y1 = Math.min(Math.ceil(lh / t), Math.ceil((H - Z.y) / f / t));
  for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
    var k = nivel + '_' + x + '_' + y; visiveis[k] = 1;
    if (Z.pecas[k]) continue;
    var i = new Image(); i.alt = ''; i.draggable = false; i.src = 'mapas/' + Z.id + '/' + k + '.jpg';
    i.style.cssText = 'left:' + x * t / lw * 100 + '%;top:' + y * t / lh * 100 + '%;width:' + Math.min(t, lw - x * t) / lw * 100 + '%;height:' + Math.min(t, lh - y * t) / lh * 100 + '%;z-index:' + nivel;
    Z.tela.appendChild(i); Z.pecas[k] = i;
  }
  var chaves = Object.keys(Z.pecas);
  if (chaves.length > 24) chaves.forEach(function (k) { if (!visiveis[k]) { Z.pecas[k].remove(); delete Z.pecas[k]; } });
}
function fechar() { var v = $('ver'); if (v) { v.remove(); document.body.style.overflow = ''; } Z = null; }
addEventListener('popstate', fechar);
addEventListener('resize', ajustar);
