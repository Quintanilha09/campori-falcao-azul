/* Resposta ao toque: tudo que é clicável reage na hora (e vibra, onde o aparelho deixa). */
(function () {
  var CLICAVEL = 'a[href],button,summary,label';
  var alvo = null, espera = null, desde = 0, x0 = 0, y0 = 0;

  function vibra(t) { try { if (navigator.vibrate) navigator.vibrate(t); } catch (e) {} }
  function marca() { espera = null; if (alvo) { alvo.classList.add('apertou'); desde = Date.now(); } }
  function desiste() { clearTimeout(espera); espera = null; if (alvo) alvo.classList.remove('apertou'); alvo = null; }

  // um instante de espera para não piscar quando a pessoa só está rolando a tela
  document.addEventListener('pointerdown', function (e) {
    if (!e.isPrimary) return;
    desiste();
    alvo = e.target.closest && e.target.closest(CLICAVEL);
    if (!alvo) return;
    x0 = e.clientX; y0 = e.clientY; espera = setTimeout(marca, 60);
  }, true);
  document.addEventListener('pointerup', function () {
    if (!alvo) return;
    if (espera) { clearTimeout(espera); marca(); }
    var el = alvo; alvo = null;
    setTimeout(function () { el.classList.remove('apertou'); }, Math.max(0, 160 - (Date.now() - desde)));
  }, true);
  document.addEventListener('pointermove', function (e) { if (alvo && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) desiste(); }, true);
  document.addEventListener('pointercancel', desiste, true);
  addEventListener('scroll', desiste, true);

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a[href],button,summary');
    if (t) vibra(t.dataset.certeza ? [30, 60, 30] : 15);
  }, true);

  // caixinha da lista: este aviso roda depois de a tela ser redesenhada
  document.addEventListener('change', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-k');
    if (!k) return;
    vibra(e.target.checked ? 30 : 15);
    [].forEach.call(document.querySelectorAll('input[data-k]'), function (i) {
      if (i.getAttribute('data-k') === k) i.classList.add(i.checked ? 'marcou' : 'desmarcou');
    });
  });

  // troca de tela: o conteúdo entra e o ícone escolhido dá um pulo
  addEventListener('hashchange', function () {
    var m = $('m'), n = document.querySelector('nav a.on');
    m.classList.remove('entra'); void m.offsetWidth; m.classList.add('entra');
    if (n) n.classList.add('pula');
  });
})();
