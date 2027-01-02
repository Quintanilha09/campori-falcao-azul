/* Mapas do parque (copiados do app oficial em 31/12/2026) e lojas da EXPO. */
var MAPAS = [
  ['falcao', 'Nosso mapa: Falcão Azul', 'O parque, o nosso caminho e o nosso lote', { w: 5088, h: 13018, base: 2160, t: 1024, n: [[1, 2544, 6509], [2, 5088, 13018]] }],
  ['geral', 'Planta geral do VI Campori', 'Onde fica cada União', { w: 10800, h: 7670, base: 2160, t: 1024, n: [[1, 5400, 3835], [2, 10800, 7670]] }],
  ['instituicoes', 'Instituições e parceiros', 'Berrantão', { w: 7000, h: 9888, base: 2160, t: 1024, n: [[1, 3500, 4944], [2, 7000, 9888]] }],
  ['expo', 'EXPO Campori', 'Lojas por bloco e estande', { w: 7000, h: 9554, base: 2160, t: 1024, n: [[1, 3500, 4777], [2, 7000, 9554]] }],
  ['quiosques', 'Quiosques de alimentação', '4 quiosques', { w: 7000, h: 5189, base: 2160, t: 1024, n: [[1, 3500, 2594], [2, 7000, 5189]] }],
  ['central', 'Área Central', 'Praça, banheiros, TI, tesouraria', { w: 7000, h: 5100, base: 2160, t: 1024, n: [[1, 3500, 2550], [2, 7000, 5100]] }],
  ['postos', 'Postos médicos', 'Hospital, farmácia e 10 postos', { w: 7000, h: 4964, base: 2160, t: 1024, n: [[1, 3500, 2482], [2, 7000, 4964]] }],
  ['transito', 'Guia rodoviário e trânsito', 'Portões, rodoviárias e estacionamentos', { w: 7000, h: 4961, base: 2160, t: 1024, n: [[1, 3500, 2480], [2, 7000, 4961]] }],
  ['transito_es', 'Guía de carreteras', 'O mesmo guia, em espanhol', { w: 7000, h: 5275, base: 2160, t: 1024, n: [[1, 3500, 2637], [2, 7000, 5275]] }],
  ['transito_en', 'Highway guide', 'O mesmo guia, em inglês', { w: 7000, h: 4740, base: 2160, t: 1024, n: [[1, 3500, 2370], [2, 7000, 4740]] }],
  ['desbravabus', 'Itinerário do DesbravaBus', 'Quarta a sábado, sai da Praça do Desbravador', { w: 7000, h: 4644, base: 2160, t: 1024, n: [[1, 3500, 2322], [2, 7000, 4644]] }]
];
/* [nome, bloco, estandes] */
var EXPO = [['3DBV','C e Q','18-19 e 118-119'],['3DRS','L','78'],['ADVEN Fashion','C','20-21'],['Advir7 personalizados','K','75'],['Aju 3D','G','51'],['Akka Supply','G','49-50'],['Arcakids','H','64'],['Arte com cordas','L','80'],['Bazar da Kombi Brindes','K','74'],['Bazar del pañolin','E','38-40'],['Bazar do Desbravador','A','1-8'],['Beteuniformes','C','17 e 24'],['Brindes e Artes','N','93-94'],['Chrisan','D e P','25-32, 105 e 112'],['Complexo das Camisetas','T','137-139 e 142-144'],['Conquis Design','L','79'],['Conquistiendas Peru','J','72'],['Dastribos LTDA','P','107-108'],['Desbrava Gift Loja de Personalizados DBV','P','106'],['Desbravacell','I','68'],['Desbravante','G','54-56'],['Desbravarte','H','62'],['Duramet','M','82-83'],['Eltz Celulares','J','71'],['Evolução Brindes & Personalizados','I','65'],['Gauterio','Q e S','116-117 e 129-136'],['Gripa Nautica/Gripa Tents','G','52'],['iD Mission Wear','N','89-91'],['Idealizze','I','66'],['Ipromove','M e O','86-87 e 97-104'],['Lenço Amarelo','R','126-127'],['Maranatha','C','22-23'],['Mario Estampas','G','53'],['Metal Color','H e N','58-59 e 95-96'],['Mundoconquist','E e M','36 e 85'],['Museu Internacional dos Desbravadores','Q','113 e 120'],['Papelana personalizados','E','37'],['Pedrito','T','140-141'],['Personal Vip Loja','Q','114-115'],['Pinfinder','F','41-48'],['Print','B','9-16'],['Recursos para Guia Mayor','H','57'],['Santtiago','R','121-122 e 128'],['Seven','E','33-34'],['Seven Camp','M','84'],['Seven studio digital','H','63'],['Teo / Teofinho','E','35'],['TIM','J','70'],['Titular Social Club','L','77'],['Toque de arte','K','73'],['Total Club - Peru Pins','P e R','109-110 e 123'],['Tribo 3D','I','67'],['UNASP','H','60-61'],['Vela Style','M','81 e 88'],['Vesty+Uniformes','K','76'],['VOCKES 3D','N e P','92 e 111'],['Yakuecuador','J','69']];
/* [nome, quiosque, estande] */
var QUIOSQUES = [['Pastelaria Smoler',1,1],['Tutty Mellow',1,2],['Açaí do Nan',1,3],['Carvalho Soluções Comerciais',2,1],['Evulion',2,2],['Papito Churros',2,3],['Sorvetes Bela Vista',2,4],['Bazar da Kombi Brindes',3,1],['Açaí do Ari',3,2],['R & A Fábrica de Salgados',3,3],['Zona Frappe',3,4],['JL Foods',4,1],['Club House Açaí',4,2],['Sorvetes Caprichado',4,3],['Terra Brasil Doces',4,4]];

function lojas(q) {
  q = norm(q.trim());
  if (q.length < 2) return '';
  var o = '';
  EXPO.forEach(function (l) { if (norm(l[0]).indexOf(q) >= 0) o += lin('storefront', l[0], 'EXPO: bloco ' + l[1] + ', estande ' + l[2]); });
  QUIOSQUES.forEach(function (l) { if (norm(l[0]).indexOf(q) >= 0) o += lin('cooking-pot', l[0], 'Quiosque ' + l[1] + ', estande ' + l[2], '', '', 'o'); });
  return o ? caixa(o) : aviso('magnifying-glass', 'Nada encontrado', 'Tente parte do nome, como açaí ou seven.');
}
/* O mesmo mapa em partes, para ver e mandar separado. */
var PARTES = [
  ['parque', 'Mapa do parque', 'Uniões, banheiros e o caminho até o Portão G'],
  ['acampamento', 'Nosso acampamento', 'Nosso lote, 7 × 17,5 m'],
  ['cozinha', 'Nossa cozinha', 'Nosso lote, 6 × 10 m'],
  ['central', 'Área central', 'EXPO, quiosques e serviços']
];
/* o que cada imagem manda ao compartilhar: partes vão como imagem, o completo como PDF */
var COMP = { 'mapas/falcao.jpg': { arq: 'pdf/mapa-completo.pdf', nome: 'Mapa completo - Falcao Azul', tipo: 'pdf' } };
PARTES.forEach(function (p) { var a = 'mapas/partes/' + p[0] + '.jpg'; COMP[a] = { arq: a, nome: p[1] + ' - Falcao Azul', tipo: 'jpg' }; });
COMP['mapas/entrada.jpg'] = { arq: 'mapas/partes/entrada.jpg', nome: 'Caminho ate o Portao G', tipo: 'jpg' };
MAPAS.forEach(function (m) { if (m[0] !== 'falcao') COMP['mapas/' + m[0] + '.jpg'] = { arq: 'mapas/partes/of' + m[0].replace('_', '') + '.jpg', nome: m[1] + ' - Campori 2027', tipo: 'jpg' }; });
[['map_camp.jpg', 'pdf/camping.pdf', 'Planta do acampamento APS'], ['map_coz.jpg', 'pdf/cozinha.pdf', 'Planta das cozinhas APS'], ['portal.jpg', 'pdf/portal.pdf', 'Portal Falcao Azul - medidas'], ['portal_med.jpg', 'pdf/portal.pdf', 'Portal Falcao Azul - medidas']].forEach(function (x) { COMP[x[0]] = { arq: x[1], nome: x[2], tipo: 'pdf' }; });
/* botão de compartilhar ao lado de uma linha da lista */
function comEnvio(linha, src, nome) {
  return '<div class="parte">' + linha + '<button class="env" data-share="' + src + '" aria-label="Compartilhar ' + nome + '">' + icon('share-network') + '</button></div>';
}
/* o app Android antigo não abre a tela de compartilhar */
function avisoAntigo() {
  return location.protocol === 'file:' && APK < 7 ? aviso('warning', 'Instale o app 1.9 para compartilhar', 'O app deste celular é o antigo. Instale o arquivo APK novo por cima, sem desinstalar.') : '';
}
function partes() {
  return caixa(PARTES.map(function (p) {
    var src = 'mapas/partes/' + p[0] + '.jpg';
    return comEnvio('<button class="lin mapa" data-z="' + src + '" data-t="' + p[1] + '"><img src="mapas/partes/m_' + p[0] + '.jpg" alt=""><div><b>' + p[1] + '</b><small>' + p[2] + '</small></div></button>', src, p[1]);
  }).join(''));
}
/* Mapa desenhado para o clube: em destaque no Início e em Mapas. */
function nossoMapa() {
  return '<button class="foto" data-z="mapas/falcao.jpg" data-t="Mapa do Falcão Azul"><img src="mapas/falcao_capa.jpg" alt="Mapa do Campori do clube Falcão Azul: parque, Uniões e caminho até o Portão G"><span>' + icon('magnifying-glass-plus') + 'Abrir o mapa</span></button>';
}
function parque() {
  return avisoAntigo() + h2('Nosso mapa') + caixa(nossoMapa()) +
    '<button class="botao" data-share="mapas/falcao.jpg">' + icon('share-network') + 'Compartilhar o mapa completo</button>' +
    '<p class="nota">Feito para o clube a partir dos mapas oficiais e das plantas da APS. O nosso acampamento e a nossa cozinha estão marcados; no parque, a posição é aproximada.</p>' +
    h2('Cada parte separada') + '<p class="nota">Toque para abrir. O ícone ao lado manda pelo WhatsApp ou outro aplicativo.</p>' + partes() +
    cartoesDoClube('mapa') +
    h2('Para a UCB, nossa União') +
    '<a class="portao" href="#entrada"><span class="letra">G</span><div><b>Entrar pelo Portão&nbsp;G</b><small>Triagem Norte antes, Rodoviária 8 depois. Ver o caminho</small></div>' + seta + '</a>' +
    caixa(lin('first-aid', 'Posto médico 2', 'Dentro da área da UCB, das 7h às 23h', '', '', 'r') +
      lin('first-aid', 'Posto médico 3, 24h', 'Na divisa da UCB com a USB, perto do Staff Camping', '', '', 'r')) +
    h2('Mapas oficiais') + '<p class="nota">Toque para abrir, com zoom de dois dedos. O ícone ao lado compartilha.</p>' +
    caixa(MAPAS.filter(function (m) { return m[0] !== 'falcao'; }).map(function (m) {
      return comEnvio('<button class="lin mapa" data-z="mapas/' + m[0] + '.jpg" data-t="' + m[1] + '"><img src="mapas/m_' + m[0] + '.jpg" alt="" loading="lazy"><div><b>' + m[1] + '</b><small>' + m[2] + '</small></div></button>', 'mapas/' + m[0] + '.jpg', m[1]);
    }).join('')) +
    h2('Achar loja ou comida') +
    '<div class="busca">' + icon('magnifying-glass') + '<input type="search" id="qm" aria-label="Buscar loja na EXPO ou nos quiosques" placeholder="Buscar (ex.: açaí)"></div><div id="rm"></div>' +
    caixa(det('<div><b>Todas as lojas da EXPO</b></div>', ul(EXPO.map(function (l) { return '<b>' + l[0] + '</b>: bloco ' + l[1] + ', ' + l[2]; }))) +
      det('<div><b>Todos os quiosques</b></div>', ul(QUIOSQUES.map(function (l) { return '<b>' + l[0] + '</b>: quiosque ' + l[1] + ', estande ' + l[2]; })))) +
    aviso('warning', '', 'Mapas copiados do app oficial em 31/12. São ilustrativos e podem mudar.');
}
document.addEventListener('input', function (e) { if (e.target.id === 'qm') $('rm').innerHTML = lojas(e.target.value); });
