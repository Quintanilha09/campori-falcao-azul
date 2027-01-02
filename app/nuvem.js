/* QR Codes, roteiro e itens do clube iguais em todos os celulares.
   Todos veem (com o código do clube); só o diretor e a secretária alteram (com senha).
   O celular guarda tudo e funciona sem sinal; a nuvem é atualizada quando a internet volta. */
var NUVEM_URL = 'https://zgjhcqjvmqfrkymvkywa.supabase.co/rest/v1/rpc/';
var NUVEM_CHAVE = 'sb_publishable_gEmddwJ1lq-8EIIUIKVTVQ_DQWqJ5X5';  // chave pública, só alcança as funções ver e gravar
var PAPEIS = { diretor: 'Diretor', secretaria: 'Secretária' };

var situacao = '', enviando = null, denovo = false, espera = null, pedindo = false, papel = 'diretor';

function base() {
  var b;
  try { b = JSON.parse(get('nuvem', '{}')) || {}; } catch (e) { b = {}; }
  b.fila = b.fila || [];
  return b;
}
function gravarBase(b) { set('nuvem', JSON.stringify(b)); }
function ehEditor() { return !!base().senha; }
function temAcesso() { var b = base(); return !!(b.codigo || b.senha); }
function idDe(qr) { for (var h = 5381, i = 0; i < qr.length; i++) h = (h * 33 ^ qr.charCodeAt(i)) >>> 0; return 'q' + h.toString(36); }

/* Uma mudança feita pelo diretor ou pela secretária. */
function mudou(op) {
  var b = base();
  if (!b.senha) return;
  op.em = Date.now();
  b.fila = b.fila.filter(function (f) { return op.t === 'i' ? !(f.t === 'i' && f.k === op.k) : !(f.t === 'c' && f.qr === op.qr); });
  b.fila.push(op);
  gravarBase(b);
  clearTimeout(espera); espera = setTimeout(sincronizar, 600);
}

/* O que já estava neste celular, com data antiga: só entra se a nuvem ainda não tiver. */
function doCelular() {
  var ops = [];
  lerCartoes().forEach(function (c) { ops.push({ t: 'c', qr: c.qr, nome: c.nome, info: c.info || '', em: 1 }); });
  var rot = doRoteiro();
  Object.keys(rot).forEach(function (k) { if (rot[k]) ops.push({ t: 'i', k: k, v: true, em: 1 }); });
  return ops;
}

function pedir(funcao, corpo, ms) {
  var corta = window.AbortController ? new AbortController() : null;
  var t = setTimeout(function () { if (corta) corta.abort(); }, ms || 20000);
  return fetch(NUVEM_URL + funcao, {
    method: 'POST', cache: 'no-store', signal: corta && corta.signal,
    headers: { apikey: NUVEM_CHAVE, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo)
  }).then(function (r) {
    clearTimeout(t);
    if (r.status === 403) throw 'recusado';
    if (!r.ok) throw 'servidor';
    return r.json();
  });
}

/* O que vem da nuvem vale; o que ainda não foi enviado continua por cima. */
function aplicar(d) {
  var b = base(), antes = JSON.stringify([lerCartoes(), doRoteiro(), lerArquivos()]);
  // antes da primeira leitura, separa o que só existia aqui (vai para a nuvem se esta pessoa entrar para editar)
  if (!b.v2) { if (!b.senha) b.antigas = doCelular(); b.v2 = true; }
  var cartoes = {}, rot = {};
  function cartao(c) { cartoes[c.qr] = { id: idDe(c.qr), nome: c.nome, info: c.info, qr: c.qr }; }
  d.carteirinhas.forEach(cartao);
  d.itens.forEach(function (i) { rot[i.k] = true; });
  b.fila.forEach(function (f) {
    if (f.t === 'i') { if (!/^[rx]:/.test(f.k)) return; if (f.v) rot[f.k] = true; else delete rot[f.k]; }
    else if (f.apagado) delete cartoes[f.qr];
    else cartao(f);
  });
  var lista = Object.keys(cartoes).map(function (q) { return cartoes[q]; }).sort(function (x, y) { return x.nome.localeCompare(y.nome, 'pt-BR'); });
  set('carteirinhas', JSON.stringify(lista));
  gravarRoteiro(rot);
  if (d.arquivos) set('arquivos', JSON.stringify(d.arquivos));
  b.ok = Date.now();
  gravarBase(b);
  setTimeout(baixarArquivos, 0);
  return antes !== JSON.stringify([lista, rot, lerArquivos()]);
}

function redesenhar(tudo) {
  var h = location.hash, tab = (h.slice(1) || 'inicio').split('/')[0];
  var a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox') return;
  if (precisaEntrar() || $('ver') || $('cart') || (tab === 'qr' && h !== '#qr')) return;
  if (tab === 'conta' || (tudo && (tab === 'lista' || tab === 'qr' || tab === 'roteiro' || tab === 'inicio' || tab === 'docs' || tab === 'areas' || tab === 'arq'))) { var y = window.scrollY; show(); window.scrollTo(0, y); }
  else { var s = $('estado'); if (s) s.textContent = textoEstado(); }
}

function sincronizar() {
  var b = base();
  if (!b.codigo && !b.senha) return Promise.resolve();
  if (enviando) { denovo = true; return enviando; }
  var mandados = b.senha ? b.fila.slice(0, 900) : [];
  situacao = 'indo'; redesenhar(false);
  enviando = (b.senha ? pedir('gravar', { p_login: b.login, p_senha: b.senha, p_agora: Date.now(), p_ops: mandados })
    : pedir('ver', { p_codigo: b.codigo })).then(function (d) {
    enviando = null;
    var agora = base();
    if (agora.senha !== b.senha) { setTimeout(sincronizar, 100); return; }  // entrou ou saiu no meio do caminho
    var foram = {};
    mandados.forEach(function (o) { foram[JSON.stringify(o)] = 1; });
    agora.fila = agora.fila.filter(function (o) { return !foram[JSON.stringify(o)]; });
    gravarBase(agora);
    var mud = aplicar(d);
    situacao = 'ok';
    redesenhar(mud);
    if (denovo || (agora.senha && base().fila.length)) { denovo = false; setTimeout(sincronizar, 1500); }
  }).catch(function (e) {
    enviando = null; denovo = false;
    situacao = e === 'recusado' ? (b.senha ? 'senha' : 'codigo') : 'sem';
    redesenhar(false);
  });
  return enviando;
}

function textoEstado() {
  var b = base(), n = b.senha ? b.fila.length : 0, falta = n ? ' ' + n + (n > 1 ? ' mudanças esperando' : ' mudança esperando') + ' envio.' : '';
  if (situacao === 'senha') return 'A senha mudou. Saia e entre de novo.';
  if (situacao === 'codigo') return 'O código do clube mudou. Peça o novo.';
  if (situacao === 'indo') return 'Atualizando…';
  var hora = b.ok ? new Date(b.ok).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  if (situacao === 'sem') return 'Sem internet agora.' + falta + (hora ? ' Mostrando o que foi baixado em ' + hora + '.' : '');
  return (hora ? 'Atualizado em ' + hora + '.' : 'Ainda não baixou a lista. Abra com internet.') + falta;
}

/* O APK do clube já traz o código: a lista aparece sem digitar nada. */
window.entrarSozinho = function (codigo) {
  var b = base();
  if (!codigo || b.codigo === codigo) return;
  b.codigo = codigo; gravarBase(b);
  redesenhar(true);
  sincronizar();
};

/* Onde o código não vem junto (iPhone), a pessoa digita uma vez. */
function cartaoCodigo() {
  return '<div class="caixa"><div class="miolo txt"><b>Ver os QR Codes do clube</b><p>Digite uma vez o código do clube. Precisa de internet.</p>' +
    '<input class="campo" id="ccod" maxlength="40" placeholder="Código do clube" aria-label="Código do clube" autocomplete="off" autocapitalize="none" spellcheck="false">' +
    '<button class="botao" data-base="codigo">Ver os QR Codes</button><p id="berro" class="erro" role="alert"></p></div></div>';
}

/* Entrada do app: aparece só na primeira vez (ou depois de sair). Quem é do clube só vê; o diretor e a secretária entram com senha, que fica salva. */
function precisaEntrar() { var b = base(); return !b.senha && !b.entrou; }

function formSenha() {
  return '<div class="chips">' +
    Object.keys(PAPEIS).map(function (p) { return '<button class="chip' + (p === papel ? ' on' : '') + '" data-base="papel" data-p="' + p + '">' + PAPEIS[p] + '</button>'; }).join('') +
    '</div><input class="campo" id="lsenha" type="password" maxlength="40" placeholder="Senha" aria-label="Senha" autocomplete="off" autocapitalize="none" spellcheck="false">' +
    '<button class="botao" data-base="entrar">Entrar</button><p id="berro" class="erro" role="alert"></p>';
}

function telaEntrada() {
  var semCodigo = !base().codigo && !NO_APK;
  var h = '<header class="entrada-capa"><img src="logo_clube.jpg" alt=""><h1>Falcão Azul</h1><p>Campori Alpha, Barretos 2027</p></header>';
  h += '<div class="caixa"><div class="miolo txt"><b>Sou do clube</b><p>Para ver tudo: QR codes, mapas, roteiro e documentos.</p>' +
    (semCodigo ? '<input class="campo" id="ccod" maxlength="40" placeholder="Código do clube" aria-label="Código do clube" autocomplete="off" autocapitalize="none" spellcheck="false">' : '') +
    '<button class="botao" data-base="' + (semCodigo ? 'codigo' : 'clube') + '">Entrar</button>' +
    (semCodigo ? '<p id="cerro" class="erro" role="alert"></p><button class="elo" data-base="clube">Não tenho o código agora</button>' : '') + '</div></div>';
  h += '<div class="caixa"><div class="miolo txt"><b>Diretor ou secretária</b><p>Para adicionar, editar e apagar. A senha fica salva neste celular.</p>' + formSenha() + '</div></div>';
  return pag(h);
}

V.conta = function () {
  var b = base(), h = '<div style="height:14px"></div>';
  if (!b.senha) h += '<div class="caixa"><div class="miolo txt"><p>Só o diretor e a secretária adicionam, editam e apagam.</p>' + formSenha() + '</div></div>' +
    aviso('warning', '', 'Precisa de internet para entrar. Depois dá para editar sem sinal, e as mudanças sobem quando a internet voltar.');
  else h += caixa('<div class="miolo txt"><p>Você entrou como <b>' + PAPEIS[b.login] + '</b>.</p><p id="estado">' + textoEstado() + '</p>' +
      (pedindo ? '<button class="botao girando" disabled>Atualizando…</button>'
        : '<button class="botao" data-base="agora">' + icon('arrows-clockwise') + 'Atualizar agora</button>') +
      '<button class="botao leve perigo" data-base="sair">Sair deste celular</button></div>') +
      aviso('warning', '', 'Antes de sair de um lugar com sinal, confira se não há mudança esperando envio.');
  return topo(b.senha ? 'Sua conta' : 'Entrar para editar', '', ['#inicio', 'Início']) + pag(h);
};

function cartaoConta() {
  var b = base();
  return caixa(lin('user-circle', b.senha ? 'Você entrou como ' + PAPEIS[b.login] : 'Sou diretor ou secretária', b.senha ? 'Atualizar ou sair' : 'Entrar para adicionar e editar', '', '#conta'));
}

function irParaInicio() {
  if (document.activeElement) document.activeElement.blur();
  if (location.hash === '#inicio' || !location.hash) show(); else location.replace('#inicio');
}

function digitar(botao, campo, vazio, fazer, recusado) {
  var v = $(campo).value.trim().toLowerCase(), erro = $(campo === 'ccod' && $('cerro') ? 'cerro' : 'berro'), bt = document.querySelector('[data-base="' + botao + '"]'), rotulo = bt.textContent;
  if (!v) { erro.textContent = vazio; return $(campo).focus(); }
  erro.textContent = ''; bt.disabled = true; bt.textContent = 'Conferindo…'; bt.classList.add('girando');
  fazer(v).catch(function (e) {
    bt.disabled = false; bt.textContent = rotulo; bt.classList.remove('girando');
    erro.textContent = e === 'recusado' ? recusado : 'Não consegui conectar. Confira a internet e tente de novo.';
  });
}
function verComCodigo() {
  digitar('codigo', 'ccod', 'Escreva o código do clube.', function (cod) {
    return pedir('ver', { p_codigo: cod }).then(function (d) {
      var b = base(), entrando = precisaEntrar(); b.codigo = cod; b.entrou = true; gravarBase(b);
      aplicar(d); situacao = 'ok';
      if (document.activeElement) document.activeElement.blur();
      if (entrando) irParaInicio(); else show();
      recado('Pronto. Tudo fica salvo neste celular.');
    });
  }, 'Código não confere. Peça de novo ao diretor.');
}
function entrarParaEditar() {
  digitar('entrar', 'lsenha', 'Escreva a senha.', function (senha) {
    var login = papel;
    return pedir('gravar', { p_login: login, p_senha: senha, p_agora: Date.now(), p_ops: [] }).then(function (d) {
      var b = base(), antigas = b.v2 ? b.antigas || [] : doCelular();
      b.login = login; b.senha = senha; b.entrou = true; delete b.antigas; gravarBase(b);
      aplicar(d); situacao = 'ok';
      b = base(); b.fila = antigas.concat(b.fila); gravarBase(b);
      irParaInicio(); recado('Pronto. Você já pode adicionar e editar.');
      sincronizar();
    });
  }, 'Senha não confere.');
}

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-base]');
  if (!t) return;
  var q = t.getAttribute('data-base');
  if (q === 'entrar') entrarParaEditar();
  else if (q === 'codigo') verComCodigo();
  else if (q === 'clube') { var bc = base(); bc.entrou = true; gravarBase(bc); irParaInicio(); }
  else if (q === 'papel') {
    papel = t.getAttribute('data-p');
    [].forEach.call(document.querySelectorAll('[data-base="papel"]'), function (c) { c.classList.toggle('on', c === t); });
  }
  else if (q === 'agora') {
    // gira pelo menos meio segundo e sempre diz como terminou
    pedindo = true; show();
    var minimo = new Promise(function (ok) { setTimeout(ok, 600); });
    Promise.all([sincronizar(), minimo]).then(function () {
      pedindo = false;
      if (location.hash === '#conta') show();
      recado(situacao === 'ok' ? 'Tudo atualizado.' : textoEstado());
    });
  }
  else if (q === 'sair') {
    var b = base(), n = b.fila.length;
    if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = n ? 'Há mudanças não enviadas. Toque de novo para sair' : 'Toque de novo para sair'; return; }
    delete b.senha; delete b.login; delete b.entrou; b.fila = []; gravarBase(b); situacao = ''; irParaInicio(); sincronizar();
  }
});
addEventListener('online', sincronizar);
document.addEventListener('visibilitychange', function () { if (!document.hidden) sincronizar(); });
setInterval(function () { if (!document.hidden) sincronizar(); }, 30000);
document.addEventListener('DOMContentLoaded', sincronizar);
