/* Inscritos do clube e o QR code de cada um. Todos veem; só o diretor e a secretária alteram (nuvem.js). */
var APK = +((navigator.userAgent.match(/CamporiApp\/(\d+)/) || [0, 0])[1]);
var QR_CLUBE = '14071';  // o que o QR do clube traz no app oficial (número do clube, não é dado pessoal)

function lerCartoes() { try { var a = JSON.parse(get('carteirinhas', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function gravarCartoes(a) { var t = JSON.stringify(a); set('carteirinhas', t); if (get('carteirinhas', '') !== t) { recado('Não consegui salvar neste celular.'); return false; } return true; }
function limpo(s) { return esc(String(s || '')).replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function desenhoQR(texto) { var q = qrcode(0, 'M'); q.addData(texto); q.make(); return q.createSvgTag({ cellSize: 8, margin: 32, scalable: true }); }
function acao(nome, rotulo, icone, classe, id) { return '<button class="' + classe + '" data-qr="' + nome + '"' + (id ? ' data-id="' + id + '"' : '') + '>' + (icone ? icon(icone) : '') + rotulo + '</button>'; }

/* Pessoa sem QR ainda: fica com um marcador no lugar do código. */
function temQR(c) { return !!c.qr && c.qr.indexOf('sem:') !== 0; }
function pessoas() {
  return lerCartoes().filter(function (c) { return c.qr !== QR_CLUBE; })
    .sort(function (x, y) { return x.nome.localeCompare(y.nome, 'pt-BR'); });
}
var ficha = null;      // formulário aberto: {de, id, orig, nome, info, qr}
var colagem = { nomes: '', info: '' };
var filtroQR = { texto: '', sem: false };
var posLista = 0;      // rolagem da lista, para voltar no mesmo lugar
function guardar(c) {
  var a = lerCartoes().filter(function (x) { return x.qr !== c.qr; });
  a.push(c);
  if (!gravarCartoes(a)) return false;
  mudou({ t: 'c', qr: c.qr, nome: c.nome, info: c.info });
  return true;
}
function remover(qr) {
  gravarCartoes(lerCartoes().filter(function (c) { return c.qr !== qr; }));
  mudou({ t: 'c', qr: qr, apagado: true });
}
function campoTexto(id, rotulo, valor, max) {
  return '<label class="rot">' + rotulo + '<input class="campo" id="' + id + '" maxlength="' + max + '" autocomplete="off" value="' + limpo(valor) + '"></label>';
}
/* unidades e funções já usadas, para escolher com um toque */
function sugestoes(alvo) {
  var vistas = {};
  pessoas().forEach(function (c) { if (c.info) vistas[c.info] = (vistas[c.info] || 0) + 1; });
  var l = Object.keys(vistas).sort(function (a, b) { return vistas[b] - vistas[a]; }).slice(0, 8);
  return l.length ? '<div class="chips">' + l.map(function (u) { return '<button class="chip" data-qr="unidade" data-alvo="' + alvo + '" data-v="' + limpo(u) + '">' + limpo(u) + '</button>'; }).join('') + '</div>' : '';
}

function linhaPessoa(c) {
  var tem = temQR(c), meu = c.qr === get('meuqr', ''), edita = ehEditor();
  return '<div class="pessoa" data-sem="' + (tem ? 0 : 1) + '" data-nome="' + limpo(norm(c.nome + ' ' + (c.info || ''))) + '">' +
    '<button class="lin" data-qr="' + (tem ? 'abrir' : edita ? 'editar' : 'semqr') + '" data-id="' + c.id + '"><span class="ico' + (tem ? '' : ' o') + '">' + icon(tem ? 'qr-code' : 'warning') + '</span><div><b>' + limpo(c.nome) + (meu ? ' (eu)' : '') + '</b>' +
    '<small>' + (c.info ? limpo(c.info) : '') + (tem ? '' : (c.info ? '. ' : '') + '<strong>' + (edita ? 'Falta o QR code' : 'QR ainda não cadastrado') + '</strong>') + '</small></div></button>' +
    (edita ? '<button class="editar" data-qr="editar" data-id="' + c.id + '" aria-label="Editar ' + limpo(c.nome) + '">Editar</button>' : '') + '</div>';
}
function filtrarPessoas() {
  var q = norm(filtroQR.texto.trim()), n = 0;
  [].forEach.call(document.querySelectorAll('#pessoas .pessoa'), function (l) {
    var ve = l.dataset.nome.indexOf(q) >= 0 && (!filtroQR.sem || l.dataset.sem === '1');
    l.hidden = !ve; if (ve) n++;
  });
  if ($('nada')) $('nada').hidden = n > 0;
}

/* Lista numerada para colar no WhatsApp ou onde precisar. */
function textoDosNomes() { return pessoas().map(function (c, i) { return (i + 1) + '. ' + c.nome; }).join('\n'); }
function copiarNomes() {
  var texto = textoDosNomes(), n = pessoas().length;
  var ok = function () { $('copia').innerHTML = ''; recado(n + (n > 1 ? ' nomes copiados.' : ' nome copiado.') + ' Agora é só colar.'); };
  var t = document.createElement('textarea');
  t.value = texto; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(t); t.select(); t.setSelectionRange(0, texto.length);
  var foi = false;
  try { foi = document.execCommand('copy'); } catch (e) { }
  t.remove();
  if (foi) return ok();
  var naMao = function () {  // o celular não deixou copiar: mostra o texto já selecionado
    $('copia').innerHTML = '<p class="nota">Segure o dedo no texto e toque em Copiar.</p><textarea class="campo" id="copiatexto" rows="8" readonly>' + limpo(texto) + '</textarea>';
    $('copiatexto').select();
  };
  if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, naMao); else naMao();
}

function telaLista() {
  var a = pessoas(), meu = a.filter(function (c) { return c.qr === get('meuqr', '') && temQR(c); })[0];
  var faltam = a.filter(function (c) { return !temQR(c); }).length, edita = ehEditor(), h = '<div style="height:14px"></div>';
  if (!faltam || !edita) filtroQR.sem = false;
  if (meu) h += '<button class="cartao" data-qr="abrir" data-id="' + meu.id + '"><div class="qr">' + desenhoQR(meu.qr) + '</div><b>' + limpo(meu.nome) + '</b>' +
    (meu.info ? '<small>' + limpo(meu.info) + '</small>' : '') + '<span>' + icon('magnifying-glass-plus') + 'Meu QR code, toque para ampliar</span></button>';
  h += caixa('<button class="lin" data-qr="clube"><span class="ico o">' + icon('qr-code') + '</span><div><b>QR do clube</b><small>Falcão Azul, toque para mostrar</small></div>' + seta + '</button>');
  if (!temAcesso()) h += cartaoCodigo();
  if (temAcesso() || a.length) {
    h += h2('Inscritos (' + a.length + ')');
    if (a.length) h += '<p class="nota">' + (edita ? (a.length - faltam) + ' com QR code' + (faltam ? ', ' + faltam + ' sem. ' : '. ') : '') + 'Toque no nome para mostrar o QR.</p>';
    if (temAcesso()) h += '<p class="nota" id="estado">' + textoEstado() + '</p>';
    if (a.length) h += '<button class="botao leve" data-qr="copiar">' + icon('files') + 'Copiar todos os nomes</button><div id="copia"></div>';
    if (edita) h += '<button class="botao" data-qr="nova">' + icon('plus') + 'Adicionar pessoa</button>' +
      '<button class="botao leve" data-qr="colar">' + icon('list-numbers') + 'Adicionar vários nomes de uma vez</button>';
    if (a.length > 5) h += '<div class="busca">' + icon('magnifying-glass') + '<input type="search" id="qp" placeholder="Buscar por nome ou unidade" aria-label="Buscar pessoa" value="' + limpo(filtroQR.texto) + '"></div>';
    if (edita && faltam) h += '<div class="chips filtro"><button class="chip' + (filtroQR.sem ? '' : ' on') + '" data-qr="todos">Todos</button><button class="chip' + (filtroQR.sem ? ' on' : '') + '" data-qr="sem">Falta o QR (' + faltam + ')</button></div>';
    if (a.length) h += '<div id="pessoas" style="margin-top:12px">' + caixa(a.map(linhaPessoa).join('') + '<p id="nada" class="nota" style="padding:12px" hidden>Ninguém encontrado.</p>') + '</div>';
    else h += '<div class="caixa" style="margin-top:14px"><div class="miolo txt"><b>Ninguém cadastrado ainda</b><p>' + (edita ? 'Cada inscrito do clube entra aqui com nome, unidade e o próprio QR code.' : 'O diretor e a secretária é que cadastram os QR codes.') + '</p></div></div>';
  }
  h += aviso('warning', '', 'Mantenha o app oficial instalado: é ele que vale se a portaria pedir.') +
    caixa(lin('user-circle', edita ? 'Você entrou como ' + PAPEIS[base().login] : 'Sou diretor ou secretária', edita ? 'Atualizar ou sair' : 'Entrar para adicionar e editar', '', '#qr/login'));
  return topo('QR Codes', 'Dos desbravadores do clube') + pag(h);
}

function telaFicha(sub) {
  if (!ehEditor()) return telaLista();
  if (!ficha || ficha.de !== sub) {
    var c = sub === 'nova' ? null : lerCartoes().filter(function (x) { return 'p-' + x.id === sub; })[0];
    if (sub !== 'nova' && !c) return telaLista();
    ficha = c ? { de: sub, orig: c.qr, nome: c.nome, info: c.info || '', qr: temQR(c) ? c.qr : null } : { de: sub, orig: null, nome: '', info: '', qr: null };
  }
  var h = '<div style="height:14px"></div><div class="caixa"><div class="miolo">' +
    campoTexto('qnome', 'Nome', ficha.nome, 60) + campoTexto('qinfo', 'Unidade ou função', ficha.info, 60) + sugestoes('qinfo') +
    '</div></div><div class="caixa"><div class="miolo txt"><b>QR code</b>' +
    (ficha.qr ? '<div class="qr menor">' + desenhoQR(ficha.qr) + '</div>' + acao('escolher', 'Trocar pelo print certo', 'image', 'botao leve')
      : '<p>No app oficial do Campori, abra o QR code desta pessoa, tire um print e escolha o print aqui. Se ainda não tiver, salve sem ele e coloque depois.</p>' + acao('escolher', 'Escolher o print', 'image', 'botao leve')) +
    '</div></div>' + acao('salvar', ficha.orig ? 'Salvar alterações' : 'Salvar', 'check', 'botao') +
    (ficha.orig ? (ficha.qr && ficha.orig !== get('meuqr', '') && temQR({ qr: ficha.orig }) ? acao('meu', 'Este é o meu QR code', 'star', 'botao leve') : '') + acao('apagar', 'Apagar pessoa', 'trash', 'botao leve perigo') : '');
  return topo(ficha.orig ? 'Editar pessoa' : 'Nova pessoa', '', ['#qr', 'QR Codes']) + pag(h);
}

function telaColar() {
  if (!ehEditor()) return telaLista();
  var h = '<div style="height:14px"></div><div class="caixa"><div class="miolo txt"><p>Escreva ou cole um nome por linha. Depois é só abrir cada um e colocar o QR code.</p>' +
    '<label class="rot">Nomes<textarea class="campo" id="cnomes" rows="10" placeholder="Ana Souza&#10;Bruno Lima">' + limpo(colagem.nomes) + '</textarea></label>' +
    campoTexto('cinfo', 'Unidade de todos estes (opcional)', colagem.info, 60) + sugestoes('cinfo') +
    acao('incluir', 'Adicionar nomes', 'check', 'botao') + '</div></div>';
  return topo('Vários nomes', 'Uma pessoa por linha', ['#qr', 'QR Codes']) + pag(h);
}

V.qr = function (sub) {
  if (sub === 'login') return telaLogin();
  if (sub === 'colar') return telaColar();
  if (sub === 'nova' || (sub && sub.indexOf('p-') === 0)) return telaFicha(sub);
  if (filtroQR.texto || filtroQR.sem) setTimeout(filtrarPessoas, 0);
  return telaLista();
};
document.addEventListener('input', function (e) {
  var id = e.target.id;
  if (id === 'qp') { filtroQR.texto = e.target.value; filtrarPessoas(); }
  else if (ficha && (id === 'qnome' || id === 'qinfo')) ficha[id === 'qnome' ? 'nome' : 'info'] = e.target.value;
  else if (id === 'cnomes') colagem.nomes = e.target.value;
  else if (id === 'cinfo') colagem.info = e.target.value;
});

function voltarParaLista(msg) {
  ficha = null; guardaY = posLista;
  if (document.activeElement) document.activeElement.blur();
  history.back();
  recado(msg);
}
function irPara(sub) {
  if (location.hash === '#qr') posLista = window.scrollY;
  location.hash = 'qr/' + sub;
}
function salvarFicha() {
  var nome = ficha.nome.trim();
  if (!nome) { recado('Escreva o nome.'); return $('qnome').focus(); }
  var orig = ficha.orig, qr = ficha.qr || (orig && !temQR({ qr: orig }) ? orig : 'sem:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
  var meu = !!orig && orig === get('meuqr', '');
  if (!guardar({ id: idDe(qr), nome: nome, info: ficha.info.trim(), qr: qr })) return;
  if (orig && orig !== qr) { remover(orig); if (meu) set('meuqr', qr); }
  voltarParaLista(orig ? 'Alterações salvas.' : nome + ' entrou na lista.');
}
function incluirNomes() {
  var ja = {}, n = 0, lote = Date.now().toString(36);
  pessoas().forEach(function (c) { ja[norm(c.nome)] = 1; });
  var repetidos = 0;
  colagem.nomes.split(/\r?\n/).forEach(function (linha) {
    var p = linha.replace(/^\s*\d+\s*[.)\-]?\s+/, '').split(/\t|;| - /), nome = p[0].trim().slice(0, 60);
    if (!nome) return;
    if (ja[norm(nome)]) { repetidos++; return; }
    ja[norm(nome)] = 1;
    var qr = 'sem:' + lote + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
    guardar({ id: idDe(qr), nome: nome, info: (p[1] || colagem.info).trim().slice(0, 60), qr: qr });
  });
  if (!n) return recado(repetidos ? 'Esses nomes já estão na lista.' : 'Escreva pelo menos um nome.');
  colagem = { nomes: '', info: '' };
  voltarParaLista((n > 1 ? n + ' nomes adicionados.' : '1 nome adicionado.') + (repetidos ? ' ' + repetidos + ' já estava(m) na lista.' : ''));
}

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
      if (!ficha) return;
      var ja = lerCartoes().filter(function (c) { return c.qr === texto && c.qr !== ficha.orig; })[0];
      if (ja) return recado('Esse QR code já é de ' + ja.nome + '.');
      ficha.qr = texto;
      var y = window.scrollY; show(); window.scrollTo(0, y);
      recado('QR code lido. Falta salvar.');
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
    (c.info ? '<p>' + limpo(c.info) + '</p>' : '') + '<small>Falcão Azul, APS - UCB, edição Alpha</small></div><footer>' +
    (c.qr !== get('meuqr', '') ? acao('principal', 'É o meu', 'star', 'botao leve', id) : '') + (ehEditor() ? acao('editar', 'Editar', '', 'botao leve', id) : '') + '</footer>';
  document.body.appendChild(v); document.body.style.overflow = 'hidden';
  try { history.pushState({ cart: 1 }, ''); } catch (e) {}
  luz(true);
}
function abrirClube() {
  var v = document.createElement('div'); v.id = 'cart'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'QR do clube');
  v.innerHTML = '<header>' + acao('fechar', '', 'x', '') + '</header><div class="meio"><div class="qr">' + desenhoQR(QR_CLUBE) + '</div><b>Clube Falcão Azul</b><p>QR do clube</p><small>APS - UCB, edição Alpha</small></div><footer></footer>';
  document.body.appendChild(v); document.body.style.overflow = 'hidden';
  try { history.pushState({ cart: 1 }, ''); } catch (e) {}
  luz(true);
}
function fecharCartao() { var v = $('cart'); if (v) { v.remove(); document.body.style.overflow = ''; luz(false); } }
addEventListener('popstate', fecharCartao);
addEventListener('hashchange', function () {
  fecharCartao();
  if (ficha && location.hash !== '#qr/' + ficha.de) ficha = null;
});

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-qr]');
  if (!t) return;
  var q = t.getAttribute('data-qr'), id = t.getAttribute('data-id');
  if (q === 'escolher') {
    if (location.protocol === 'file:' && APK < 6) return recado('Para adicionar, instale a versão nova do app.');
    entrada.click();
  } else if (q === 'salvar') salvarFicha();
  else if (q === 'semqr') recado('Esse QR code ainda não foi cadastrado.');
  else if (q === 'copiar') copiarNomes();
  else if (q === 'nova') irPara('nova');
  else if (q === 'colar') irPara('colar');
  else if (q === 'incluir') incluirNomes();
  else if (q === 'editar') {
    if ($('cart')) { fecharCartao(); location.replace('#qr/p-' + id); }  // troca a tela cheia pela edição
    else irPara('p-' + id);
  }
  else if (q === 'unidade') {
    var campo = $(t.getAttribute('data-alvo')); campo.value = t.getAttribute('data-v');
    campo.dispatchEvent(new Event('input', { bubbles: true }));
  }
  else if (q === 'todos' || q === 'sem') {
    filtroQR.sem = q === 'sem';
    [].forEach.call(document.querySelectorAll('.filtro .chip'), function (c) { c.classList.toggle('on', c.getAttribute('data-qr') === q); });
    filtrarPessoas();
  }
  else if (q === 'abrir') abrirCartao(id);
  else if (q === 'clube') abrirClube();
  else if (q === 'fechar') history.back();
  else if (q === 'principal') {
    lerCartoes().forEach(function (c) { if (c.id === id) set('meuqr', c.qr); });
    history.back(); show(); recado('Pronto, o seu fica no topo da lista.');
  } else if (q === 'meu') { set('meuqr', ficha.orig); voltarParaLista('Pronto, o seu fica no topo da lista.'); }
  else if (q === 'apagar') {
    if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = 'Toque de novo: apaga para todos'; return; }
    remover(ficha.orig); voltarParaLista('Pessoa apagada para todos.');
  }
});
