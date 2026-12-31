/* Base da diretoria: lista e carteirinhas iguais em todos os celulares.
   O celular guarda tudo e funciona sem sinal; o que mudou vai para a nuvem quando a internet volta.
   O acesso é só com o código do clube (conferido no servidor; não fica no app). */
var NUVEM_URL = 'https://zgjhcqjvmqfrkymvkywa.supabase.co/rest/v1/rpc/sincronizar';
var NUVEM_CHAVE = 'sb_publishable_gEmddwJ1lq-8EIIUIKVTVQ_DQWqJ5X5';  // chave pública, só alcança a função acima

var situacao = '', enviando = null, denovo = false, espera = null, pedindo = false;

function base() {
  var b;
  try { b = JSON.parse(get('nuvem', '{}')) || {}; } catch (e) { b = {}; }
  b.fila = b.fila || []; b.meta = b.meta || {};
  return b;
}
function gravarBase(b) { set('nuvem', JSON.stringify(b)); }
function ligado() { return !!base().codigo; }
function idDe(qr) { for (var h = 5381, i = 0; i < qr.length; i++) h = (h * 33 ^ qr.charCodeAt(i)) >>> 0; return 'q' + h.toString(36); }
function quemMarcou(chave) { var m = base().meta[chave]; return ligado() && m && m.quem ? m.quem : ''; }

/* Uma mudança feita neste celular. */
function mudou(op) {
  var b = base();
  if (!b.codigo) return;
  op.em = Date.now(); op.quem = b.quem;
  b.fila = b.fila.filter(function (f) { return op.t === 'i' ? !(f.t === 'i' && f.k === op.k) : !(f.t === 'c' && f.qr === op.qr); });
  b.fila.push(op);
  if (op.t === 'i') b.meta[op.k] = { quem: b.quem, em: op.em };
  gravarBase(b);
  clearTimeout(espera); espera = setTimeout(sincronizar, 600);
}

/* itens que o clube acrescentou e já estão marcados neste celular */
function marcasDoClube() { return itensClube().map(function (x) { return 'c:x:' + x.id; }).filter(function (k) { return get(k, '') === '1'; }); }

/* Tudo o que já está neste celular, com data antiga: só entra se a nuvem ainda não tiver. */
function doCelular(quem) {
  var ops = [];
  LISTAS.forEach(function (g) {
    g[1].forEach(function (t) { var k = 'c:' + g[0] + ':' + t; if (get(k, '') === '1') ops.push({ t: 'i', k: k, v: true, em: 1, quem: quem }); });
  });
  lerCartoes().forEach(function (c) { ops.push({ t: 'c', qr: c.qr, nome: c.nome, info: c.info || '', em: 1, quem: quem }); });
  var rot = doRoteiro();
  Object.keys(rot).forEach(function (k) { if (rot[k]) ops.push({ t: 'i', k: k, v: true, em: 1, quem: quem }); });
  marcasDoClube().forEach(function (k) { ops.push({ t: 'i', k: k, v: true, em: 1, quem: quem }); });
  return ops;
}

function pedir(codigo, quem, ops) {
  var corta = window.AbortController ? new AbortController() : null;
  var t = setTimeout(function () { if (corta) corta.abort(); }, 20000);
  return fetch(NUVEM_URL, {
    method: 'POST', cache: 'no-store', signal: corta && corta.signal,
    headers: { apikey: NUVEM_CHAVE, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_codigo: codigo, p_quem: quem, p_agora: Date.now(), p_ops: ops.slice(0, 900) })
  }).then(function (r) {
    clearTimeout(t);
    if (r.status === 403) throw 'codigo';
    if (!r.ok) throw 'servidor';
    return r.json();
  });
}

/* Junta o que veio da nuvem com o que está aqui. O que ainda não foi enviado continua valendo. */
function aplicar(d) {
  var b = base(), antes = JSON.stringify([lerCartoes(), b.meta, doRoteiro(), LISTAS.map(function (g) { return g[1].map(function (t) { return get('c:' + g[0] + ':' + t, ''); }); })]);
  var presaI = {}, presaC = {};
  b.fila.forEach(function (f) { if (f.t === 'i') presaI[f.k] = 1; else presaC[f.qr] = 1; });
  var vistos = {}, rot = doRoteiro();
  d.itens.forEach(function (i) {
    vistos[i.k] = 1;
    if (presaI[i.k]) return;
    if (/^[rx]:/.test(i.k)) rot[i.k] = !!i.v; else set(i.k, i.v ? '1' : '0');
    b.meta[i.k] = { quem: i.quem, em: i.em };
  });
  Object.keys(rot).forEach(function (k) { if (rot[k] && !vistos[k] && !presaI[k]) b.fila.push({ t: 'i', k: k, v: true, em: 1, quem: b.quem }); });
  gravarRoteiro(rot);
  var cartoes = {};
  lerCartoes().forEach(function (c) { cartoes[c.qr] = c; });
  var naNuvem = {};
  d.carteirinhas.forEach(function (c) {
    naNuvem[c.qr] = 1;
    if (presaC[c.qr]) return;
    if (c.apagado) delete cartoes[c.qr];
    else cartoes[c.qr] = { id: idDe(c.qr), nome: c.nome, info: c.info, qr: c.qr, quem: c.quem };
  });
  // se algo daqui não existe na nuvem, manda de novo (assim nada se perde)
  Object.keys(cartoes).forEach(function (q) {
    var c = cartoes[q];
    if (!naNuvem[q] && !presaC[q]) b.fila.push({ t: 'c', qr: q, nome: c.nome, info: c.info || '', em: 1, quem: c.quem || b.quem });
  });
  LISTAS.forEach(function (g) {
    g[1].forEach(function (t) {
      var k = 'c:' + g[0] + ':' + t;
      if (get(k, '') === '1' && !vistos[k] && !presaI[k]) b.fila.push({ t: 'i', k: k, v: true, em: 1, quem: b.quem });
    });
  });
  marcasDoClube().forEach(function (k) { if (!vistos[k] && !presaI[k]) b.fila.push({ t: 'i', k: k, v: true, em: 1, quem: b.quem }); });
  var lista = Object.keys(cartoes).map(function (q) { return cartoes[q]; }), meu = get('meuqr', '');
  lista.sort(function (x, y) { return (y.qr === meu) - (x.qr === meu) || x.nome.localeCompare(y.nome, 'pt-BR'); });
  set('carteirinhas', JSON.stringify(lista));
  b.ok = Date.now();
  gravarBase(b);
  return antes !== JSON.stringify([lista, b.meta, doRoteiro(), LISTAS.map(function (g) { return g[1].map(function (t) { return get('c:' + g[0] + ':' + t, ''); }); })]);
}

function redesenhar(tudo) {
  var tab = (location.hash.slice(1) || 'inicio').split('/')[0];
  var a = document.activeElement;
  if (a && a.tagName === 'INPUT' && a.type !== 'checkbox') return;
  if (tab === 'qr' && (location.hash !== '#qr' || $('cart'))) return;
  if (tab === 'equipe' || (tudo && (tab === 'lista' || tab === 'qr' || tab === 'inicio' || tab === 'roteiro'))) { var y = window.scrollY; show(); window.scrollTo(0, y); }
  else { var s = $('estado'); if (s) s.textContent = textoEstado(); }
}

function sincronizar() {
  var b = base();
  if (!b.codigo) return Promise.resolve();
  if (enviando) { denovo = true; return enviando; }
  var mandados = b.fila.slice(0, 900), mudouSituacao = situacao;
  situacao = 'indo'; redesenhar(false);
  enviando = pedir(b.codigo, b.quem, mandados).then(function (d) {
    var agora = base();
    if (agora.codigo !== b.codigo) return;
    var foram = {};
    mandados.forEach(function (o) { foram[JSON.stringify(o)] = 1; });
    agora.fila = agora.fila.filter(function (o) { return !foram[JSON.stringify(o)]; });
    gravarBase(agora);
    var mud = aplicar(d);
    situacao = 'ok';
    enviando = null;
    redesenhar(mud);
    if (denovo || base().fila.length) { denovo = false; setTimeout(sincronizar, 1500); }
  }).catch(function (e) {
    enviando = null; denovo = false;
    situacao = e === 'codigo' ? 'codigo' : 'sem';
    redesenhar(false);
  });
  return enviando;
}

function textoEstado() {
  var b = base(), n = b.fila.length, falta = n ? ' ' + n + (n > 1 ? ' mudanças esperando' : ' mudança esperando') + ' envio.' : '';
  if (situacao === 'codigo') return 'O código mudou. Saia e entre de novo.';
  if (situacao === 'indo') return 'Sincronizando…';
  var hora = b.ok ? new Date(b.ok).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  if (situacao === 'sem') return 'Sem conexão agora.' + falta + (hora ? ' Última vez: ' + hora + '.' : '');
  return (hora ? 'Atualizado em ' + hora + '.' : 'Ainda não sincronizou.') + falta;
}

/* O APK da diretoria já traz o código: o celular entra sozinho, até sem internet.
   Quem tocou em "Sair deste celular" não é colocado de volta. */
window.entrarSozinho = function (codigo) {
  var b = base();
  if (!codigo || b.saiu || b.codigo === codigo) return;
  b.codigo = codigo; b.quem = b.quem || 'Diretoria'; b.meta = {}; gravarBase(b);
  b.fila = doCelular(b.quem); gravarBase(b);
  redesenhar(true);
  sincronizar();
};

/* Cartão que aparece no Início, na Lista e na aba QR. */
function cartaoBase() {
  var b = base();
  if (!b.codigo) return caixa(lin('users-three', 'Entrar na base da diretoria', 'Lista e QR Codes iguais em todos os celulares', '', '#equipe'));
  return caixa('<a class="lin" href="#equipe"><span class="ico g">' + icon('users-three') + '</span><div><b>Base da diretoria</b><small id="estado">' + textoEstado() + '</small></div>' + seta + '</a>');
}

V.equipe = function () {
  var b = base(), h = '<div style="height:14px"></div>';
  if (!b.codigo) {
    h += '<div class="caixa"><div class="miolo txt"><p>Quem entra vê e altera a mesma lista, as mesmas carteirinhas e o mesmo roteiro. Só para a diretoria.</p>' +
      '<input class="campo" id="bnome" maxlength="30" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" value="' + limpo(b.quem || '') + '">' +
      '<input class="campo" id="bcod" maxlength="40" placeholder="Código do clube" aria-label="Código do clube" autocomplete="off" autocapitalize="none" spellcheck="false">' +
      '<button class="botao" data-base="entrar">Entrar</button><p id="berro" class="erro" role="alert"></p></div></div>' +
      aviso('warning', '', 'Precisa de internet só para entrar e para trocar as informações. Depois, tudo funciona sem sinal.');
  } else {
    h += caixa('<div class="miolo txt"><p>Você aparece como <b>' + limpo(b.quem) + '</b>.</p><p id="estado">' + textoEstado() + '</p>' +
      '<input class="campo" id="bnovo" maxlength="30" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" value="' + (b.quem === 'Diretoria' ? '' : limpo(b.quem)) + '">' +
      '<button class="botao leve" data-base="nome">Salvar meu nome</button>' +
      (pedindo ? '<button class="botao girando" disabled>Sincronizando…</button>'
        : '<button class="botao" data-base="agora">' + icon('arrows-clockwise') + 'Sincronizar agora</button>') +
      '<button class="botao leve perigo" data-base="sair">Sair deste celular</button></div>') +
      aviso('warning', '', 'Antes de sair de um lugar com sinal, abra o app e confira se não há mudança esperando envio.');
  }
  return topo('Base da diretoria', 'A mesma informação para todos', ['#inicio', 'Início']) + pag(h);
};

function entrarNaBase() {
  var nome = $('bnome').value.trim(), cod = $('bcod').value.trim().toLowerCase(), erro = $('berro'), bt = document.querySelector('[data-base="entrar"]');
  if (!nome) { erro.textContent = 'Escreva o seu nome.'; return $('bnome').focus(); }
  if (!cod) { erro.textContent = 'Escreva o código do clube.'; return $('bcod').focus(); }
  erro.textContent = ''; bt.disabled = true; bt.textContent = 'Entrando…'; bt.classList.add('girando');
  pedir(cod, nome, doCelular(nome)).then(function (d) {
    var b = base(); b.codigo = cod; b.quem = nome; b.fila = []; b.meta = {}; delete b.saiu; gravarBase(b);
    aplicar(d); situacao = 'ok';
    if (document.activeElement) document.activeElement.blur();
    show(); recado('Pronto. Este celular está na base da diretoria.');
    if (base().fila.length) sincronizar();
  }).catch(function (e) {
    bt.disabled = false; bt.textContent = 'Entrar'; bt.classList.remove('girando');
    erro.textContent = e === 'codigo' ? 'Código não confere. Peça de novo à diretoria.' : 'Não consegui conectar. Confira a internet e tente de novo.';
  });
}

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-base]');
  if (!t) return;
  var q = t.getAttribute('data-base');
  if (q === 'entrar') entrarNaBase();
  else if (q === 'nome') {
    var nome = $('bnovo').value.trim(), b2 = base();
    if (!nome) { recado('Escreva o seu nome.'); return $('bnovo').focus(); }
    b2.quem = nome; gravarBase(b2); if (document.activeElement) document.activeElement.blur(); show(); recado('Nome salvo.');
  }
  else if (q === 'agora') {
    // gira pelo menos meio segundo e sempre diz como terminou
    pedindo = true; show();
    var minimo = new Promise(function (ok) { setTimeout(ok, 600); });
    Promise.all([sincronizar(), minimo]).then(function () {
      pedindo = false;
      if (location.hash === '#equipe') show();
      recado(situacao === 'ok' ? 'Tudo atualizado.' : textoEstado());
    });
  }
  else if (q === 'sair') {
    var n = base().fila.length;
    if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = n ? 'Há mudanças não enviadas. Toque de novo para sair' : 'Toque de novo para sair'; return; }
    gravarBase({ quem: base().quem, saiu: true }); situacao = ''; show();
  }
});
document.addEventListener('change', function (e) {
  var k = e.target.getAttribute && e.target.getAttribute('data-k');
  if (k && ligado()) { mudou({ t: 'i', k: k, v: e.target.checked }); redesenhar(true); }
});
addEventListener('online', sincronizar);
document.addEventListener('visibilitychange', function () { if (!document.hidden) sincronizar(); });
setInterval(function () { if (!document.hidden) sincronizar(); }, 30000);
document.addEventListener('DOMContentLoaded', sincronizar);
