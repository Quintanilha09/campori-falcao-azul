/* Carteirinhas: o QR code de cada pessoa. Ficam no aparelho; para quem entrou na base da diretoria, também na nuvem (nuvem.js). */
var APK = +((navigator.userAgent.match(/CamporiApp\/(\d+)/) || [0, 0])[1]);
var novoQR = null;  // QR lido do print, esperando o nome
var QR_CLUBE = '14071';  // o que o QR do clube traz no app oficial (número do clube, não é dado pessoal)

function lerCartoes() { try { var a = JSON.parse(get('carteirinhas', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function gravarCartoes(a) { var t = JSON.stringify(a); set('carteirinhas', t); if (get('carteirinhas', '') !== t) { recado('Não consegui salvar neste celular.'); return false; } return true; }
function limpo(s) { return esc(String(s || '')).replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function desenhoQR(texto) { var q = qrcode(0, 'M'); q.addData(texto); q.make(); return q.createSvgTag({ cellSize: 8, margin: 32, scalable: true }); }
function acao(nome, rotulo, icone, classe, id) { return '<button class="' + classe + '" data-qr="' + nome + '"' + (id ? ' data-id="' + id + '"' : '') + '>' + (icone ? icon(icone) : '') + rotulo + '</button>'; }

V.qr = function () {
  var a = lerCartoes().filter(function (c) { return c.qr !== QR_CLUBE; }), h = '<div style="height:14px"></div>';
  if (!novoQR) h += caixa('<button class="lin" data-qr="clube"><span class="ico o">' + icon('qr-code') + '</span><div><b>QR do clube</b><small>Falcão Azul, toque para mostrar</small></div>' + seta + '</button>');
  if (novoQR) {
    h += '<div class="caixa"><div class="miolo"><div class="qr menor">' + desenhoQR(novoQR) + '</div>' +
      '<p class="ok">' + icon('check-circle-fill') + 'QR code lido. De quem é?</p>' +
      '<input class="campo" id="qnome" maxlength="60" placeholder="Nome" aria-label="Nome" autocomplete="off">' +
      '<input class="campo" id="qinfo" maxlength="60" placeholder="Unidade ou função (opcional)" aria-label="Unidade ou função" autocomplete="off">' +
      acao('salvar', 'Salvar carteirinha', 'check', 'botao') + acao('cancelar', 'Cancelar', '', 'botao leve') + '</div></div>';
  } else if (!a.length) {
    h += cartaoBase() + '<div class="caixa"><div class="miolo txt"><b>Coloque o QR code aqui</b>' +
      ol(['No app oficial do Campori, abra a tela do QR code.', 'Tire um print dessa tela.', 'Volte aqui, toque no botão e escolha o print.']) +
      acao('escolher', 'Escolher o print', 'image', 'botao') + '</div></div>';
  } else {
    var junto = ligado(), meu = get('meuqr', ''), p = junto ? a.filter(function (c) { return c.qr === meu; })[0] : a[0];
    if (p) h += '<button class="cartao" data-qr="abrir" data-id="' + p.id + '"><div class="qr">' + desenhoQR(p.qr) + '</div><b>' + limpo(p.nome) + '</b>' +
      (p.info ? '<small>' + limpo(p.info) + '</small>' : '') + '<span>' + icon('magnifying-glass-plus') + 'Toque para mostrar em tela cheia</span></button>';
    h += cartaoBase() + acao('escolher', 'Adicionar outra pessoa', 'plus', 'botao');
    var outros = a.filter(function (c) { return c !== p; });
    if (outros.length) {
      h += h2((junto ? 'Carteirinhas da diretoria' : 'Outras pessoas') + ' (' + outros.length + ')') +
        (outros.length > 6 ? '<div class="busca">' + icon('magnifying-glass') + '<input type="search" id="qp" placeholder="Buscar por nome ou unidade" aria-label="Buscar pessoa"></div>' : '') +
        '<div id="pessoas">' + caixa(outros.map(function (c) {
          return '<button class="lin" data-qr="abrir" data-id="' + c.id + '"><span class="ico">' + icon('qr-code') + '</span><div><b>' + limpo(c.nome) + '</b>' + (c.info ? '<small>' + limpo(c.info) + '</small>' : '') + '</div>' + seta + '</button>';
        }).join('')) + '</div>';
      if (junto && !p) h += '<p class="nota">Abra a sua e toque em “É a minha” para deixar em destaque neste celular.</p>';
    }
  }
  h += aviso('warning', '', (ligado() ? 'Visível só para quem tem o código do clube.' : 'Fica salvo só neste celular.') + ' Mantenha o app oficial instalado: é ele que vale se a portaria pedir.');
  return topo('Carteirinha', 'O QR code, também sem internet') + pag(h);
};
document.addEventListener('input', function (e) {
  if (e.target.id !== 'qp') return;
  var q = norm(e.target.value.trim());
  [].forEach.call(document.querySelectorAll('#pessoas .lin'), function (l) { l.style.display = norm(l.textContent).indexOf(q) >= 0 ? '' : 'none'; });
});

var entrada = document.createElement('input');
entrada.type = 'file'; entrada.accept = 'image/*'; entrada.hidden = true; entrada.id = 'print';
document.body.appendChild(entrada);
entrada.addEventListener('change', function () {
  var f = entrada.files && entrada.files[0]; entrada.value = '';
  if (!f) return;
  recado('Lendo o print…');
  var r = new FileReader();
  r.onerror = function () { recado('Não consegui abrir a imagem.'); };
  r.onload = function () {
    var im = new Image();
    im.onerror = r.onerror;
    im.onload = function () {
      var texto = null;
      [1000, 1800, 600].some(function (maximo) {
        var e = Math.min(1, maximo / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * e); c.height = Math.round(im.height * e);
        var x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
        var q = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        if (q && q.data && q.data.length <= 200) texto = q.data;
        return !!texto;
      });
      if (!texto) return recado('Não achei um QR code. Tire o print com o QR inteiro na tela.');
      if (texto === QR_CLUBE) return recado('Esse é o QR do clube. Ele já está no app.');
      var ja = lerCartoes().filter(function (c) { return c.qr === texto; })[0];
      if (ja) return recado('Esse QR code já está salvo: ' + ja.nome + '.');
      var av = $('recado'); if (av) av.remove();
      novoQR = texto; show(); $('qnome').focus();
    };
    im.src = r.result;
  };
  r.readAsDataURL(f);
});

var trava = null;
function luz(ligar) {
  if (APK >= 6) { location.href = 'app://brilho?v=' + (ligar ? 1 : 0); return; }
  if (ligar && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (t) { trava = t; }).catch(function () {});
  else if (!ligar && trava) { trava.release(); trava = null; }
}
function abrirCartao(id) {
  var a = lerCartoes(), c = a.filter(function (c) { return c.id === id; })[0];
  if (!c) return;
  var v = document.createElement('div'); v.id = 'cart'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Carteirinha');
  v.innerHTML = '<header>' + acao('fechar', '', 'x', '') + '</header><div class="meio"><div class="qr">' + desenhoQR(c.qr) + '</div><b>' + limpo(c.nome) + '</b>' +
    (c.info ? '<p>' + limpo(c.info) + '</p>' : '') + '<small>Falcão Azul, APS - UCB, edição Alfa</small></div><footer>' +
    ((ligado() ? c.qr !== get('meuqr', '') : a[0].id !== id) ? acao('principal', ligado() ? 'É a minha' : 'Mostrar primeiro', 'star', 'botao leve', id) : '') + acao('apagar', 'Apagar', 'trash', 'botao leve perigo', id) + '</footer>';
  document.body.appendChild(v); document.body.style.overflow = 'hidden';
  try { history.pushState({ cart: 1 }, ''); } catch (e) {}
  luz(true);
}
function abrirClube() {
  var v = document.createElement('div'); v.id = 'cart'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'QR do clube');
  v.innerHTML = '<header>' + acao('fechar', '', 'x', '') + '</header><div class="meio"><div class="qr">' + desenhoQR(QR_CLUBE) + '</div><b>Clube Falcão Azul</b><p>QR do clube</p><small>APS - UCB, edição Alfa</small></div><footer></footer>';
  document.body.appendChild(v); document.body.style.overflow = 'hidden';
  try { history.pushState({ cart: 1 }, ''); } catch (e) {}
  luz(true);
}
function fecharCartao() { var v = $('cart'); if (v) { v.remove(); document.body.style.overflow = ''; luz(false); } }
addEventListener('popstate', fecharCartao);
addEventListener('hashchange', function () { fecharCartao(); if (location.hash !== '#qr') novoQR = null; });

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-qr]');
  if (!t) return;
  var q = t.getAttribute('data-qr'), id = t.getAttribute('data-id');
  if (q === 'escolher') {
    if (location.protocol === 'file:' && APK < 6) return recado('Para adicionar, instale a versão nova do app.');
    entrada.click();
  } else if (q === 'salvar') {
    var nome = $('qnome').value.trim();
    if (!nome) { recado('Escreva o nome.'); return $('qnome').focus(); }
    var a = lerCartoes();
    a.push({ id: 'c' + Date.now().toString(36), nome: nome, info: $('qinfo').value.trim(), qr: novoQR });
    if (gravarCartoes(a)) { var n = a[a.length - 1]; mudou({ t: 'c', qr: n.qr, nome: n.nome, info: n.info }); novoQR = null; show(); window.scrollTo(0, 0); recado('Carteirinha salva.'); }
  } else if (q === 'cancelar') { novoQR = null; show(); }
  else if (q === 'abrir') abrirCartao(id);
  else if (q === 'clube') abrirClube();
  else if (q === 'fechar') history.back();
  else if (q === 'principal') {
    var l = lerCartoes(); l.forEach(function (c) { if (c.id === id) set('meuqr', c.qr); }); l.sort(function (x, y) { return (y.id === id) - (x.id === id); });
    gravarCartoes(l); history.back(); show(); recado(ligado() ? 'Pronto, essa é a sua neste celular.' : 'Pronto, ela aparece primeiro.');
  } else if (q === 'apagar') {
    if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = ligado() ? 'Toque de novo: apaga para todos' : 'Toque de novo para apagar'; return; }
    var x = lerCartoes().filter(function (c) { return c.id === id; })[0];
    gravarCartoes(lerCartoes().filter(function (c) { return c.id !== id; })); if (x) mudou({ t: 'c', qr: x.qr, apagado: true }); history.back(); show(); recado(ligado() ? 'Carteirinha apagada para todos.' : 'Carteirinha apagada.');
  }
});
