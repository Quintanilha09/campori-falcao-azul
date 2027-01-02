/* Roteiro do clube: o que vem dos documentos oficiais e o que o diretor e a secretária acrescentam. */
/* Cada item oficial: [ordem no dia em minutos, quando, título, detalhe, [link, texto do link]] */
var ROTEIRO = {
 '04': { sem: 'seg', nome: 'Segunda', titulo: 'Antes de sair', itens: [
  [480, 'Até hoje', 'Trocar nomes no SGC', 'Último dia da edição Alpha.'],
  [600, 'Antes de viajar', 'Conferir a lista do que levar', 'Documentos, acampamento, cozinha e uniformes A (gala), B (do Clube) e C (da Associação) completos.', ['#lista', 'Abrir a lista']],
  [720, 'Antes de viajar', 'Combinar a chegada com o motorista', 'Triagem Norte, Portão G, Rodoviária 8. A saída é pelos mesmos.', ['#entrada', 'Mostrar o caminho ao motorista']]] },
 '05': { sem: 'ter', nome: 'Terça', titulo: 'Chegada e montagem', mercado: '8h às 19h30', itens: [
  [0, '0h às 18h', 'Chegada ao Parque do Peão', 'Ônibus: triagem Norte (SP-326, km 431, acesso Rio das Pedras), check-in no Portão G, descarga na Rodoviária 8 em até 30 minutos. Carros e caminhões vão direto ao Portão G.', ['#entrada', 'Ver o caminho até o Portão G']],
  [60, 'Na chegada', 'Entregar os documentos e receber o Kit Campori', 'Pulseiras, crachás da diretoria e o informativo com a programação e o rodízio de cada dia.'],
  [120, 'Ao longo do dia', 'Montar acampamento, cozinha e portal', 'Acampamento pronto para a abertura vale 10 pontos.', ['#areas/acampamento', 'Ver as medidas']],
  [1200, 'Noite', 'Abertura, com fogos', 'Levar Bíblia, capa de chuva e abafador para quem é sensível a barulho.']],
  falta: 'O horário da abertura.' },
 '06': { sem: 'qua', nome: 'Quarta', titulo: 'Provas da UCB', mercado: '8h às 19h30', itens: [
  [480, 'O dia', 'Provas e Desbrava Cross', 'Para o troféu: participar de no mínimo 5 das 8 atividades. Cada uma tem tempo máximo; ao terminar, seguir para a próxima.', ['#provas', 'Ver provas e vídeos']]],
  falta: 'O horário de início e a ordem das provas.' },
 '07': { sem: 'qui', nome: 'Quinta', titulo: 'Projeto social', mercado: '8h às 19h30', itens: [
  [480, 'Manhã', 'Projeto social (só a diretoria)', 'Uniforme C (da Associação). Deixar combinado quem fica com os desbravadores.']],
  falta: 'O que o clube faz no resto do dia.' },
 '08': { sem: 'sex', nome: 'Sexta', titulo: 'Investidura', mercado: '8h às 18h (fecha mais cedo)', itens: [
  [1200, 'Noite', 'Investidura, com fogos', 'Classes de Líder, Líder Máster e Avançado. Quem participa da cerimônia usa o uniforme A (gala).']],
  falta: 'O que o clube faz durante o dia.' },
 '09': { sem: 'sáb', nome: 'Sábado', titulo: 'Culto', mercado: '22h à 0h', itens: [
  [480, 'Manhã', 'Escola Sabatina e culto', 'Uniforme A (gala) e Bíblia. A Escola Sabatina é feita por duplas de clubes.'],
  [780, 'Tarde', 'Atividade especial', 'Prevista no Manual de Orientações.'],
  [810, '13h30', 'Concursos de oratória e música (assistir)', 'O Falcão Azul não participa. Palcos 2 e 3, na área central; a UCB é a primeira no Palco 2.']],
  falta: 'O horário do culto, a outra dupla da Escola Sabatina e qual é a atividade especial.' },
 '10': { sem: 'dom', nome: 'Domingo', titulo: 'Encerramento e saída', mercado: '9h às 14h', itens: [
  [360, 'Manhã', 'Desmontar e limpar a área', 'A área é vistoriada antes de o ônibus ser liberado.'],
  [480, 'A partir das 8h', 'Entrada dos veículos', 'Portão G e Rodoviária 8, os mesmos da chegada. Embarque em até 30 minutos.'],
  [600, 'No programa', 'Encerramento e troféus, com fogos', 'Uniforme C (da Associação).']],
  falta: 'O horário do encerramento.' }
};

var rascunho = {}, abertoNovo = false, editandoRot = null;

/* Atividade principal de cada dia (a que aparece no Início). O diretor e a secretária escolhem.
   chave na base: r:p|dia|id, onde id é #ordem (item oficial) ou o id da anotação do clube. */
var PADRAO = { '04': '#480', '05': '#0', '06': '#480', '07': '#480', '08': '#1200', '09': '#480', '10': '#600' };
function escolhida(dia) {
  var r = doRoteiro(), id = '';
  Object.keys(r).forEach(function (k) { if (r[k] && k.indexOf('r:p|' + dia + '|') === 0) id = k.split('|')[2]; });
  return id;
}
/* null quando não há escolha (ou a anotação escolhida foi apagada): vale o padrão */
function principal(dia) {
  var id = escolhida(dia), achou = null;
  ROTEIRO[dia].itens.forEach(function (i) { if ('#' + i[0] === id) achou = { id: id, titulo: i[2], quando: i[1], detalhe: i[3] }; });
  anotacoes(dia).forEach(function (a) { if (a.k.split('|')[2] === id) achou = { id: id, titulo: limpo(a.titulo), quando: a.hora, detalhe: limpo(a.detalhe) }; });
  return achou;
}
function tornarPrincipal(dia, id) {
  var r = doRoteiro(), nova = 'r:p|' + dia + '|' + id;
  Object.keys(r).forEach(function (k) { if (r[k] && k !== nova && k.indexOf('r:p|' + dia + '|') === 0) { r[k] = false; mudou({ t: 'i', k: k, v: false }); } });
  r[nova] = true; gravarRoteiro(r); mudou({ t: 'i', k: nova, v: true });
  mostrarDeNovo();
  recado('Pronto. O Início vai mostrar essa atividade.');
}

function doRoteiro() { try { return JSON.parse(get('roteiro', '{}')) || {}; } catch (e) { return {}; } }
function gravarRoteiro(r) { set('roteiro', JSON.stringify(r)); }
/* chave: r:dia|hora|id|o que é|detalhe */
function anotacoes(dia) {
  var r = doRoteiro();
  return Object.keys(r).filter(function (k) { return r[k] && k.indexOf('r:' + dia + '|') === 0; }).map(function (k) {
    var p = k.split('|');
    return { k: k, hora: p[1], titulo: p[3] || '', detalhe: p[4] || '' };
  });
}
/* aceita 8, 8h, 830, 8:30, 14h30 */
function lerHora(t) {
  t = t.trim().toLowerCase();
  if (!t) return '';
  var m = t.match(/^(\d{1,2})\s*(?:[:h.]\s*)?(\d{2})?\s*h?$/);
  if (!m || +m[1] > 23 || +(m[2] || 0) > 59) return null;
  return ('0' + +m[1]).slice(-2) + ':' + (m[2] || '00');
}
function diaDeHoje() {
  var h = hoje();
  return h >= '2027-01-04' && h <= '2027-01-10' ? h.slice(-2) : h > '2027-01-10' ? '10' : '05';
}

V.roteiro = function (dia) {
  if (!ROTEIRO[dia]) dia = diaDeHoje();
  if (editandoRot && editandoRot.indexOf('r:' + dia + '|') !== 0) limparRascunho();
  var d = ROTEIRO[dia];
  var chips = '<div class="dias">' + Object.keys(ROTEIRO).sort().map(function (n) {
    return '<a href="#roteiro/' + n + '" data-troca' + (n === dia ? ' class="on" aria-current="page"' : '') + (anotacoes(n).length ? ' data-tem' : '') + '><small>' + ROTEIRO[n].sem + '</small>' + n + '</a>';
  }).join('') + '</div>';
  var p = principal(dia), atual = p ? p.id : PADRAO[dia];
  var marca = function (id) {
    return id === atual ? '<span class="selo principal">' + icon('check-circle-fill') + 'Principal do dia</span>'
      : ehEditor() ? '<button class="tornar" data-principal="' + dia + '|' + limpo(id) + '">Tornar principal</button>' : '';
  };
  var linhas = d.itens.map(function (i) {
    return { ordem: i[0], h: '<li><time>' + i[1] + '</time><div><b>' + i[2] + '</b><em>' + i[3] + '</em>' + marca('#' + i[0]) + (i[4] ? '<a href="' + i[4][0] + '">' + i[4][1] + '</a>' : '') + '</div></li>' };
  }).concat(anotacoes(dia).map(function (a) {
    var m = a.hora.split(':');
    return { ordem: a.hora ? m[0] * 60 + +m[1] : 9999, h: '<li class="nosso"><time>' + (a.hora || 'Sem hora') + '</time><div><b>' + limpo(a.titulo) + '</b>' +
      (a.detalhe ? '<em>' + limpo(a.detalhe) + '</em>' : '') + '<span class="selo">Do clube</span>' + marca(a.k.split('|')[2]) +
      (ehEditor() ? '<button class="tirar" data-tirar="' + limpo(a.k) + '">Apagar</button><button class="tirar azul" data-editar="' + limpo(a.k) + '">Editar</button>' : '') + '</div></li>' };
  })).sort(function (x, y) { return x.ordem - y.ordem; });
  var campo = function (id, rotulo, max, extra) {
    return '<label class="rot">' + rotulo + '<input class="campo" id="' + id + '" maxlength="' + max + '" autocomplete="off" value="' + limpo(rascunho[id] || '') + '" ' + (extra || '') + '></label>';
  };
  var h = chips + h2(d.nome + ', ' + dia + '/01: ' + d.titulo) +
    caixa('<ul class="tempo roteiro">' + linhas.map(function (l) { return l.h; }).join('') + '</ul>') +
    (ehEditor() ? '<p class="nota">“Tornar principal” escolhe o que aparece no Início neste dia, para todos.</p>' : '') +
    (d.falta ? aviso('warning', 'Ainda não sabemos', d.falta + ' Conferir no informativo do Kit Campori e anotar aqui.') : '') +
    (d.mercado ? '<p class="nota">Mercado, EXPO e alimentação: ' + d.mercado + '.' + (dia > '05' && dia < '10' ? ' DesbravaBus funcionando.' : '') + ' Perecíveis para a cozinha: 8h às 9h e 16h às 17h.</p>' : '') +
    (ehEditor() ? '<details id="novoitem"' + (abertoNovo ? ' open' : '') + '><summary><div><b>' + (editandoRot ? 'Editar anotação' : 'Adicionar ao roteiro') + '</b><small>' + 'Todos vão ver' + '</small></div>' + seta + '</summary><div class="dentro">' +
      campo('rhora', 'Horário (opcional)', 5, 'inputmode="numeric" placeholder="14:30"') +
      campo('rtit', 'O que é', 60, 'placeholder="Reunião da diretoria"') +
      campo('rdet', 'Quem cuida ou onde (opcional)', 80) +
      '<button class="botao" data-rot="' + dia + '">' + (editandoRot ? 'Salvar alteração' : 'Adicionar') + '</button>' + (editandoRot ? '<button class="botao leve" data-cancelar-rot>Cancelar</button>' : '') + '<p id="rerro" class="erro" role="alert"></p></div></details>' : '') +
    caixa(lin('t-shirt', 'O que é cada uniforme', 'A (gala), B (do Clube) e C (da Associação)', '', '#regras/uniformes')) +
    h2('Todos os dias') + marcas(['Bíblia em todos os programas', 'Capa de chuva sempre junto', 'Desbravador nunca anda sozinho', 'Pulseira no braço', 'Uniforme B (do Clube) nos momentos sem indicação de A (gala) ou C (da Associação)', 'Ninguém sai do estádio durante a programação'], 'check-circle-fill');
  return topo('Roteiro do clube', 'Falcão Azul, 4 a 10 de janeiro', ['#inicio', 'Início']) + pag(h);
};

function limparRascunho() { rascunho = {}; abertoNovo = false; editandoRot = null; }
function mostrarDeNovo() { var y = window.scrollY; show(); window.scrollTo(0, y); }
function adicionar(dia) {
  var limpa = function (id) { return $(id).value.replace(/\|/g, '/').trim(); };
  var hora = lerHora($('rhora').value), tit = limpa('rtit'), det = limpa('rdet');
  if (hora === null) { $('rerro').textContent = 'Horário não entendido. Escreva como 14:30.'; return $('rhora').focus(); }
  if (!tit) { $('rerro').textContent = 'Escreva o que é.'; return $('rtit').focus(); }
  var antiga = editandoRot, id = antiga ? antiga.split('|')[2] : Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  var k = 'r:' + dia + '|' + hora + '|' + id + '|' + tit + '|' + det;
  var r = doRoteiro(); if (antiga && antiga !== k) { r[antiga] = false; } r[k] = true; gravarRoteiro(r);
  if (antiga && antiga !== k) mudou({ t: 'i', k: antiga, v: false });
  mudou({ t: 'i', k: k, v: true });
  limparRascunho();
  if (document.activeElement) document.activeElement.blur();
  mostrarDeNovo();
  recado(antiga ? 'Anotação alterada.' : 'Adicionado ao roteiro.');
}
document.addEventListener('input', function (e) { if (/^r(hora|tit|det)$/.test(e.target.id)) rascunho[e.target.id] = e.target.value; });
document.addEventListener('toggle', function (e) { if (e.target.id === 'novoitem') abertoNovo = e.target.open; }, true);
document.addEventListener('click', function (e) {
  var pr = e.target.closest && e.target.closest('[data-principal]');
  if (pr) { var v = pr.getAttribute('data-principal').split('|'); return tornarPrincipal(v[0], v[1]); }
  var t = e.target.closest && e.target.closest('[data-rot],[data-tirar],[data-editar],[data-cancelar-rot]');
  if (!t) return;
  if (t.hasAttribute('data-rot')) return adicionar(t.getAttribute('data-rot'));
  if (t.hasAttribute('data-cancelar-rot')) { limparRascunho(); return mostrarDeNovo(); }
  if (t.hasAttribute('data-editar')) {
    editandoRot = t.getAttribute('data-editar'); var p = editandoRot.split('|');
    rascunho = { rhora: p[1], rtit: p[3] || '', rdet: p[4] || '' }; abertoNovo = true;
    mostrarDeNovo();
    return $('novoitem').scrollIntoView({ block: 'center' });
  }
  if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = 'Apagar para todos?'; return; }
  var k = t.getAttribute('data-tirar'), r = doRoteiro();
  r[k] = false; gravarRoteiro(r);
  if (editandoRot === k) limparRascunho();
  mudou({ t: 'i', k: k, v: false });
  mostrarDeNovo();
  recado('Apagado do roteiro.');
});
