function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function $(i){return document.getElementById(i)}
function icon(n,cl){return '<svg class="'+(cl||'')+'" viewBox="0 0 256 256" aria-hidden="true">'+IC[n]+'</svg>'}
var seta=icon('caret-right','seta');

/* peças de tela */
function topo(t,sub,volta){return '<header class="topo">'+(volta?'<a class="volta" href="'+volta[0]+'">'+icon('caret-left')+volta[1]+'</a>':'')+'<h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</header>'}
function pag(h){return '<div class="pag">'+h+'</div>'}
function h2(t){return '<h2>'+t+'</h2>'}
function caixa(h){return '<div class="caixa">'+h+'</div>'}
function texto(h){return caixa('<div class="miolo txt">'+h+'</div>')}
function lin(i,t,s,extra,href,cor){var tag=href?'a':'div';return '<'+tag+' class="lin"'+(href?' href="'+href+'"':'')+'>'+(i?'<span class="ico '+(cor||'')+'">'+icon(i)+'</span>':'')+'<div><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'+(extra||(href?seta:''))+'</'+tag+'>'}
function marcas(a,i,cor){return caixa('<ul class="marcas '+(cor||'')+'">'+a.map(function(t){return '<li>'+icon(i)+'<span>'+t+'</span></li>'}).join('')+'</ul>')}
function aviso(i,t,h,cor){return '<div class="aviso '+(cor||'')+'">'+icon(i)+'<div>'+(t?'<b>'+t+'</b>':'')+h+'</div></div>'}
function ul(a){return '<ul><li>'+a.join('</li><li>')+'</li></ul>'}
function ol(a){return '<ol><li>'+a.join('</li><li>')+'</li></ol>'}
function det(frente,h){return '<details><summary>'+frente+seta+'</summary><div class="dentro txt">'+h+'</div></details>'}
function abas(lista,atual){return '<div class="abas">'+lista.map(function(a){return '<a href="#'+a[0]+'" data-troca'+(a[0]==atual?' class="on" aria-current="page"':'')+'>'+a[1]+'</a>'}).join('')+'</div>'}
function foto(s,alt){return '<button class="foto" data-z="'+s+'"><img src="'+s+'" alt="'+alt+'" loading="lazy"><span>'+icon('magnifying-glass-plus')+'Ampliar</span></button>'}
var V={};

/* início */
var DATAS=[['2027-01-04','04/01','segunda','Último dia para trocar nomes no SGC',''],
 ['2027-01-05','05/01','terça','Portões abrem à 0h','Chegada até as 18h. Depois disso, o veículo vai direto ao portão. Não há entrada antes.'],
 ['2027-01-06','06/01','quarta','Todas as provas (UCB)',''],
 ['2027-01-07','07/01','quinta','Projeto social, de manhã','Só a diretoria'],
 ['2027-01-08','08/01','sexta','Investidura','À noite'],
 ['2027-01-09','09/01','sábado','Escola Sabatina e culto','Uniforme A (gala) e Bíblia'],
 ['2027-01-10','10/01','domingo','Encerramento, troféus e saída','Veículos entram a partir das 8h']];
function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function contagem(){
 var f=Math.round((Date.parse('2027-01-05')-Date.parse(hoje()))/864e5);
 var q=function(n,a,b){return '<div class="conta">'+(n?'<strong>'+n+'</strong>':'')+'<div><b>'+a+'</b><span>'+b+'</span></div></div>'};
 if(f>1)return q(f,'dias para os portões abrirem','Terça, 05/01, à 0h');
 if(f==1)return q('','Os portões abrem amanhã','Terça, 05/01, à 0h');
 if(f>=-5)return q(1-f,'º dia do Campori','Parque do Peão, Barretos');
 return q('','O Campori já terminou','Barretos, 5 a 10/01/2027')}

V.inicio=function(){
 var h=hoje(),prox=false;
 var capa='<header class="capa"><div class="clube"><img src="logo_clube.jpg" alt="Logo do clube Falcão Azul"><div><b>Falcão Azul</b><span>Edição Alpha, Barretos 2027</span></div></div><img class="logo" src="logo_campori.webp" alt="VI Campori Sul-Americano: Sempre Desbravador">'+contagem()+'<a class="meuqr" href="#qr">'+icon('qr-code')+'Mostrar meu QR code</a><button class="qrclube" data-qr="clube">'+icon('qr-code')+'Mostrar QR do clube</button></header>';
 var tempo=DATAS.map(function(d){var cl=d[0]<h?'foi':(!prox&&(prox=true)?'prox':'');var p=principal(d[0].slice(-2)),tit=d[3],sub=d[4];
  if(p&&p.id!==PADRAO[d[0].slice(-2)]){tit=p.titulo;sub=[p.quando,p.detalhe.length<70?p.detalhe:''].filter(Boolean).join('. ')}
  return '<li class="'+cl+'"><time datetime="'+d[0]+'">'+d[1]+'<small>'+d[2]+'</small></time><a href="#roteiro/'+d[0].slice(-2)+'"><div>'+tit+(sub?'<em>'+sub+'</em>':'')+'</div>'+seta+'</a></li>'}).join('');
 var at=function(i,n,t,href){return '<a class="atalho" href="#'+href+'">'+icon(i+'-duotone')+'<b>'+n+'</b><span>'+t+'</span></a>'};
 return capa+pag('<div id="webslot"></div>'+
 '<a class="portao" href="#entrada"><span class="letra">G</span><div><b>Entrar pelo Portão&nbsp;G</b><small>Ônibus passa antes na triagem Norte. Ver o caminho</small></div>'+seta+'</a>'+
 h2('Nosso mapa')+caixa(nossoMapa())+
 caixa(lin('check-square','Roteiro do clube','O que fazer em cada dia do Campori','','#roteiro','o'))+
 caixa(lin('warning','Boletim 4: o que mudou','Chegada, horários, saúde e saída','','#novo','o'))+
 h2('Nossas datas (edição Alpha)')+caixa('<ul class="tempo">'+tempo+'</ul>')+
 h2('Nossas áreas')+'<div class="grade">'+at('tent','7 × 17,5 m','acampamento','areas/acampamento')+at('cooking-pot','6 × 10 m','cozinha','areas/cozinha')+at('arrow-fat-lines-up','3 m','altura máxima do portal','areas/portal')+at('lightning','220 V','só na cozinha','areas/cozinha')+'</div>'+
 h2('Nunca esquecer')+caixa(lin('users-three','Desbravador nunca anda sozinho')+lin('book-open','Bíblia em todos os programas','Há inspeção surpresa')+lin('cloud-rain','Capa de chuva sempre junto')+lin('drop','Beber água, usar boné e protetor solar')+lin('identification-badge','Não perder a pulseira','Outra custa R$ 50')+lin('sign-out','Ninguém sai do estádio durante a programação'))+
 h2('Mais')+caixa(lin('map-trifold','Mapas do parque','Portões, postos médicos, ônibus e lojas','','#areas')+lin('trophy','Ver a pontuação','5.000 pontos mais 550 de bônus','','#pontos','o')+lin('map-pin','Local','Parque do Peão, Rodovia SP 326, km 428, Barretos/SP'))+
 cartaoConta()+
 caixa('<div class="miolo"><b>Atualizações</b><p>Versão '+VERSAO+'. Com internet, o aplicativo se atualiza sozinho ao abrir.</p>'+NOVIDADE+'<a class="botao" href="app://atualizar">'+icon('arrows-clockwise')+'Procurar atualização agora</a></div>'))};

/* como entrar no parque: a UCB entra pela triagem Norte, Portão G e Rodoviária 8 */
V.entrada=function(){
 var passo=function(t,s,placa){return '<li><div><b>'+t+'</b><small>'+s+'</small>'+(placa?'<em>Placa: '+placa+'</em>':'')+'</div></li>'};
 var h='<div class="portao"><span class="letra">G</span><div><b>Entrar pelo Portão&nbsp;G</b><small>UCB, terça 05/01, da 0h às 18h</small></div></div>'+
 h2('Ônibus: por onde ir')+caixa('<ol class="caminho">'+
  passo('Triagem Norte','SP-326, km 431, acesso Rio das Pedras. Entrar na fila sem ultrapassar e receber o adesivo. A União vai identificada no vidro da frente.','Norte, Triagem')+
  passo('Portão G','Check-in dentro do ônibus, todos sentados. Só desce quem tiver pendência na secretaria.','Portão G, UCB')+
  passo('Rodoviária 8','Desembarcar e descarregar tudo em até 30 minutos. Depois o ônibus vazio vai para o pátio externo.','Rodoviárias 6, 7, 8 e depois Rodoviária 8, UCB')+'</ol>')+
 caixa(foto('mapas/entrada.jpg','Mapa da chegada com triagem Norte (1), Portão G (2) e Rodoviária 8 (3)'))+'<button class="botao" data-share="mapas/entrada.jpg">'+icon('share-network')+'Compartilhar este mapa</button>'+
 '<p class="nota">Mapa oficial de trânsito, com os três pontos marcados por nós em rosa.</p>'+
 h2('Carro ou caminhão')+marcas(['<b>Não passa pela triagem</b>: seguir as placas direto ao <b>Portão G</b>','Check-in no portão e descarga em até 30 minutos','Depois, estacionar fora do parque, em frente ao Parque do Peão'],'check-circle-fill')+
 aviso('warning','Chegando depois das 18h','O veículo segue direto ao Portão G.')+
 h2('Saída, domingo 10/01')+marcas(['Veículos entram a partir das 8h','Ônibus: fila a partir da triagem, depois <b>Portão G</b> e <b>Rodoviária 8</b>, os mesmos da chegada','Carros e caminhões: direto pelo Portão G'],'check-circle-fill');
 return topo('Como entrar','Portão G, Rodoviária 8',['#inicio','Início'])+pag(h)};

/* boletim 4 */
V.novo=function(){
 var horas=function(a){return caixa(a.map(function(x){return '<div class="lin"><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div></div>'}).join(''))};
 var h='<p class="nota">Boletim Oficial nº 04, de 31/12/2026. O que vale para a UCB na edição Alpha.</p>'+
 h2('Chegada, terça 05/01')+marcas(['Entrada da 0h às 18h. Depois das 18h, o veículo segue direto ao portão','Ônibus entra na fila da <b>triagem Norte</b> (SP-326, km 431, acesso Rio das Pedras) e recebe o adesivo. Não precisa de documentos ali','Identificar a União no vidro da frente','<b>Portão G</b>: check-in dentro do ônibus, todos sentados','<b>Rodoviária 8</b>: descarregar tudo em até 30 minutos, antes de levar as bagagens','Carros e caminhões não passam pela triagem: vão direto ao Portão G, descarregam em até 30 minutos e estacionam fora do parque','Não há cota de estacionamento por clube. Veículo sem autorização pode ser guinchado'],'check-circle-fill')+
 h2('Saída, domingo 10/01')+marcas(['Área desmontada, limpa e <b>vistoriada</b> antes de o ônibus ser liberado','Veículos entram a partir das 8h','Mesmo portão e mesma rodoviária da chegada. Avisar o motorista','Clube pronto na Rodoviária 8 e embarque em até 30 minutos','Carros e caminhões entram pelo Portão G e carregam em até 30 minutos'],'check-circle-fill')+
 h2('Horários')+horas([['Restaurantes','Café 6h às 7h30, almoço 12h às 14h, jantar 18h às 19h30'],['EXPO, alimentação, Berrantão e mercado','Terça a quinta: 8h às 19h30. Sexta: 8h às 18h. Sábado: 22h à 0h. Domingo: 9h às 14h'],['Secretaria Geral (ao lado do Portão D)','Terça: 0h às 20h. Quarta a sábado: 8h às 18h30. Domingo: 8h às 12h'],['Ouvidoria','Terça a sábado: 8h às 23h. Domingo: 8h às 12h'],['Praça do Desbravador (Peãozinho)','8h30 às 18h30'],['Sala da Calma','Arena: 7h às 12h e 17h às 23h. Central: 7h às 23h'],['Perecíveis para a cozinha','8h às 9h e 16h às 17h, de terça a domingo']])+
 h2('Saúde')+marcas(['10 postos e 1 hospital. O hospital só recebe quem o posto encaminha','Ir ao posto com um responsável do clube e a <b>pasta de documentos</b>','Para a UCB: Posto 2, das 7h às 23h, e Posto 3'],'first-aid')+
 aviso('warning','O boletim se contradiz sobre os postos 24h','A página 5 cita os postos 4 e 10. A tabela da página 6 cita os postos 3 e 9, e o mapa mostra o 3. Confirmem na chegada. O hospital é 24h nas duas.')+
 h2('Fogos')+marcas(['Fogos na abertura, nas investiduras e no encerramento','Levar <b>abafador de ouvido</b> para quem é sensível a barulho','Há duas Salas da Calma na Arena'],'warning')+
 h2('Também mudou')+marcas(['Patinete: desbravador não pode. Líder só com capacete, e nunca na área central','Oratória e música: sábado 09/01, a partir das 13h30, nos palcos 2 e 3, sem disputa. A União Central abre o Palco 2','Troféus no domingo. Extras são retirados depois do encerramento, à esquerda do palco','DesbravaBus de quarta a sábado, saindo da Praça do Desbravador','Staff da UCB come na Mega Cozinha e leva prato, copo e talheres'],'check-circle-fill')+
 caixa(lin('files','Abrir o Boletim 4 completo','','','#d/boletim4'));
 return topo('O que mudou','Boletim Oficial nº 04',['#inicio','Início'])+pag(h)};

/* áreas */
V.areas=function(sub){
 sub=sub||'parque';
 var h=abas([['areas','Parque'],['areas/acampamento','Acampamento'],['areas/portal','Portal'],['areas/cozinha','Cozinha']],sub=='parque'?'areas':'areas/'+sub);
 if(sub=='parque'){h+=parque()}
 else if(sub=='acampamento'){
  h+=caixa(foto('map_camp.jpg','Planta do acampamento com o nosso lote em amarelo'))+'<p class="nota">Nosso lote, de 7 × 17,5 m, está em amarelo.</p>'+
  h2('O que montar (até 140 pontos)')+caixa([['Portal ecológico',10],['Demarcação e sinalização',10],['Bandeiras Desbravadores e clube',5],['Barracas alinhadas e Bíblia no colchão',10],['2 móveis com pioneirias',5],['Banquinhos para todos',10],['História do clube em fotos',5],['Quadro de nós',5],['Água para beber',10],['Primeiros socorros',10],['Extintor',5],['Local para lixo',10],['Organização',5],['Higiene',5],['Limpeza no encerramento',25],['Tudo pronto na Abertura',10]].map(function(r){return lin('',r[0],'','<span class="pt">'+r[1]+'</span>')}).join(''))+
  aviso('warning','Também','Lugar para sapatos, varal próprio e um segurança exclusivo do clube (maior de 18).');
 }else if(sub=='portal'){
  h+=caixa(foto('portal.jpg','Modelo do portal com quatro bandeiras')+foto('portal_med.jpg','Medidas do portal'))+'<p class="nota">Medidas estimadas pelas proporções da imagem. Testar a montagem antes.</p>'+
  h2('Bambus para cortar')+caixa([['A','Asa',2,'2,80 m'],['B','Poste da frente',2,'2,40 m'],['C','Poste de dentro',2,'2,00 m'],['D','Escora de trás',2,'1,20 m'],['E','Base',6,'1,10 m'],['F','Travessa',1,'2,40 m'],['','Mastros',4,'1,00 m']].map(function(r){return '<div class="lin"><span class="badge peca">'+(r[0]||icon('flag-banner-fill'))+'</span><div><b>'+r[1]+'</b><small>'+r[2]+(r[2]>1?' peças':' peça')+'</small></div><span class="pt">'+r[3]+'</span></div>'}).join(''))+
  aviso('ruler','Comprar 14 bambus de 3 m','12 para os cortes e 2 de reserva.')+
  h2('Regras do portal')+marcas(['Até 3 m de altura','Só material reciclável','Placa com clube, cidade, estado, país, Associação e União','Sem cavar buracos','Na saída, desmontar e levar','Confirmar com a Associação se o tecido das asas é aceito'],'check-circle-fill');
 }else{
  h+=caixa(foto('map_coz.jpg','Planta da cozinha com o nosso lote'))+'<p class="nota">Nosso lote de cozinha tem 6 × 10 m.</p>'+
  h2('Montagem (até 50 pontos)')+marcas(['Com 6 m de largura, planeje só uma tenda de 5 × 5 m','Tenda maior que 5 × 5 m exige contrato de locação, laudos de estabilidade e flamabilidade e ART','2 lâmpadas PL 26 W e 2 tomadas, 220 V','Extensão de 30 m ou mais, 3 pinos','Cardápio ovolactovegetariano visível','Cozinheiras com roupa apropriada e touca','Lixo seco separado do orgânico','Fogão e instalações seguras'],'check-circle-fill')+
  h2('Cardápio: não servir')+marcas(['Café, chá preto, chimarrão, refrigerante, bebida alcoólica e banha','Evitar fritura, temperos prontos, pimenta, mostarda e vinagre'],'prohibit','r')+
  aviso('coffee','','Cevada solúvel substitui o café.');
 }
 return topo('Mapas','O parque e os nossos lotes')+pag(h)};

/* regras */
V.regras=function(sub){
 sub=sub||'proibido';
 var h=abas([['regras','Proibido'],['regras/permitido','Permitido'],['regras/atencao','Atenção'],['regras/uniformes','Uniformes']],sub=='proibido'?'regras':'regras/'+sub);
 if(sub=='proibido'){
  h+=aviso('prohibit','O forninho não pode','São proibidos micro-ondas, forno elétrico e qualquer aparelho resistivo (por exemplo air fryer, sanduicheira, chaleira e panela elétricas).','r')+
  [['Patinete','prohibit','Desbravador não pode andar de patinete. Líderes e staff só com capacete, e nunca na área central nem ao redor da Arena'],['Levar','package','Animais, equipamento de som, televisor, fogos, laser e botijão de gás'],['Acampamento','tent','Cavar buracos, cruzar cercas, cortar árvores ou bambus do parque, usar cordas das barracas como varal, portal acima de 3 m ou não reciclável, propaganda de escola'],['Cozinha','cooking-pot','Ligação elétrica irregular, vender refeição, pedir marmita ou delivery na portaria'],['Arena','music-notes','Apito, tambor, flauta, buzina, laser, flash, fogos, fumaça colorida, banquinho na arquibancada'],['Comportamento','users-three','Andar sozinho, namoro com contato físico, circular após o silêncio, som pessoal sem autorização, sair do parque sem o diretor e autorização escrita'],['Roupa','t-shirt','Joias e bijuterias, short curto, calça justa, andar sem camisa'],['Pessoas','user-circle','Quem não está inscrito, trocar nome fora do SGC, motorista acampando, visitante depois das 18h'],['Apresentações','flag-banner','Grito de guerra parecido com música secular; música feita com inteligência artificial desclassifica']].map(function(r){
   var n=IC[r[1]]?r[1]:'prohibit';return det('<span class="ico r">'+icon(n)+'</span><div><b>'+r[0]+'</b></div>','<p>'+r[2]+'.</p>').replace('<details>','<details open>')}).join('');
 }else if(sub=='permitido'){
  h+=marcas(['Fogão a gás com botijão obtido no parque','Cozinha própria ou restaurante credenciado','Dividir cozinha (até 3 clubes) e portal (com 1 clube da mesma União)','Bandeiras de cidade, estado e país','Rádio FM com fone para tradução','Trocar pins e insígnias','Filhos da diretoria menores de 10 anos, inscritos e com seguro'],'check-circle-fill','g');
 }else if(sub=='uniformes'){
  h+=[['A (gala)','Camisa cáqui dos 10 aos 15 anos, branca a partir dos 16. Calça ou saia e cinto verde-petróleo, meias, sapato ou tênis preto e lenço amarelo. Faixa de especialidades para quem tem.','Sábado de manhã e, na sexta, quem participa da investidura.'],
   ['B (atividades do Clube)','Camiseta e roupa de atividades do Falcão Azul, com o lenço.','Nos demais momentos do Campori.'],
   ['C (atividades da Associação)','O uniforme de atividades definido pela APS. Na dúvida, confirmar com a Associação.','Quinta, no projeto social, e domingo, no encerramento.']]
   .map(function(u){return caixa('<div class="miolo txt"><b>Uniforme '+u[0]+'</b><p>'+u[1]+'</p><p><b>Quando:</b> '+u[2]+'</p></div>')}).join('')+
   aviso('warning','Levem os três completos','O manual diz que o A e o B serão inspecionados, e a tabela de pontos cita o A e o C.');
 }else{
  h+=marcas(['Chuva forte prevista: colchões e mochilas em sacos plásticos durante o dia','Não há pediatra no Campori: criança vai para hospital de Barretos ou Rio Preto','Falta de turno de profissional de saúde ou segurança tira o dobro dos pontos','A organização não recebe encomendas','Day Pass só de quarta a sexta, 8h às 18h, R$ 185 por dia'],'warning');
 }
 return topo('Regras','O que pode e o que não pode')+pag(h)};

/* vídeos das provas */
var VIDEOS={p1:'19 segundos',p2:'16 segundos',p3:'17 segundos',p4:'20 segundos',p5:'24 segundos',p6:'30 segundos'};
function videoLinha(id,titulo,tempo){return '<button class="video" data-video="'+id+'" data-t="'+titulo+'"><span class="mini"><img src="videos/'+id+'.jpg" alt="" loading="lazy"><i>'+icon('play-fill')+'</i></span><span><b>'+titulo+'</b><small>'+tempo+'</small></span></button>'}
function fecharVideo(){var v=$('filme');if(v){v.querySelector('video').pause();v.remove();document.body.style.overflow=''}}
function abrirVideo(id){
 fecharVideo();
 var nome=id=='intro'?'Visão geral das provas':(PROVAS.filter(function(p){return p[0].toLowerCase()==id})[0]||[])[1]||'Vídeo';
 var v=document.createElement('div');v.id='filme';v.setAttribute('role','dialog');v.setAttribute('aria-label',nome);
 v.innerHTML='<header><b>'+nome+'</b><button data-fechar aria-label="Fechar">'+icon('x')+'</button></header><video src="videos/'+id+'.mp4" poster="videos/'+id+'.jpg" controls playsinline autoplay controlslist="nofullscreen nodownload"></video>';
 document.body.appendChild(v);document.body.style.overflow='hidden';
 try{history.pushState({filme:1},'')}catch(e){}
 var t=v.querySelector('video').play();if(t&&t.catch)t.catch(function(){})}
addEventListener('popstate',fecharVideo);
addEventListener('hashchange',fecharVideo);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-video]');if(t){e.preventDefault();abrirVideo(t.getAttribute('data-video'))}});

/* checklist */
/* itens que o clube acrescenta: chave x:id|texto, marcação c:x:id */
var rascItem='',editandoItem=null;
function itensClube(){var r=doRoteiro();return Object.keys(r).filter(function(k){return r[k]&&k.indexOf('x:')===0}).map(function(k){var i=k.indexOf('|');return{k:k,id:k.slice(2,i),texto:k.slice(i+1)}}).sort(function(a,b){return a.id<b.id?-1:1})}
function grupoClube(aberto){
 var n=0,l=itensClube(),linhas=l.map(function(x){var k='c:x:'+x.id,c=get(k,'')=='1';if(c)n++;
  return '<div class="extra"><label><input type="checkbox" data-k="'+k+'"'+(c?' checked':'')+'><span>'+limpo(x.texto)+'</span></label>'+(ehEditor()?'<div><button class="tirar azul" data-item="editar" data-k2="'+limpo(x.k)+'">Editar</button><button class="tirar" data-item="apagar" data-k2="'+limpo(x.k)+'">Apagar</button></div>':'')+'</div>'}).join('');
 if(!ehEditor()&&!l.length)return{n:0,total:0,h:''};
 return{n:n,total:l.length,h:'<details data-i="x"'+(aberto?' open':'')+'><summary><div><b>Itens do clube</b><small>'+(l.length?n+' de '+l.length:'Acrescente o que faltar na lista')+'</small></div>'+seta+'</summary>'+linhas+
  (ehEditor()?'<div class="dentro"><label class="rot">'+(editandoItem?'Editar item':'Novo item')+'<input class="campo" id="xtexto" maxlength="120" autocomplete="off" placeholder="Lona reserva" value="'+limpo(rascItem)+'"></label><button class="botao" data-item="salvar">'+(editandoItem?'Salvar alteração':'Adicionar item')+'</button>'+(editandoItem?'<button class="botao leve" data-item="cancelar">Cancelar</button>':'')+'</div>':'')+'</details>'}}
function refazerLista(){var y=window.scrollY;$('m').innerHTML=V.lista();window.scrollTo(0,y)}
function guardarItem(k,v){var r=doRoteiro();r[k]=v;gravarRoteiro(r);mudou({t:'i',k:k,v:v})}
document.addEventListener('input',function(e){if(e.target.id==='xtexto')rascItem=e.target.value});
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('[data-item]');if(!t)return;
 var q=t.getAttribute('data-item'),k=t.getAttribute('data-k2');
 if(q==='salvar'){var texto=$('xtexto').value.replace(/\|/g,'/').trim();if(!texto){recado('Escreva o item.');return $('xtexto').focus()}
  var id=editandoItem?editandoItem.slice(2,editandoItem.indexOf('|')):Date.now().toString(36)+Math.random().toString(36).slice(2,5),novo='x:'+id+'|'+texto;
  if(editandoItem&&editandoItem!==novo)guardarItem(editandoItem,false);
  guardarItem(novo,true);recado(editandoItem?'Item alterado.':'Item adicionado.');editandoItem=null;rascItem='';if(document.activeElement)document.activeElement.blur();refazerLista()}
 else if(q==='editar'){editandoItem=k;rascItem=k.slice(k.indexOf('|')+1);refazerLista();$('xtexto').focus()}
 else if(q==='cancelar'){editandoItem=null;rascItem='';refazerLista()}
 else if(q==='apagar'){if(!t.dataset.certeza){t.dataset.certeza=1;t.textContent='Apagar para todos?';return}
  guardarItem(k,false);if(editandoItem===k){editandoItem=null;rascItem=''}refazerLista();recado('Item apagado.')}
});
var ROTULO={'Uniformes A, B e C completos':'Uniformes completos: A (gala), B (do Clube) e C (da Associação)'};
V.lista=function(){
 var tot=0,ok=0,h='';
 var op={};[].forEach.call(document.querySelectorAll('details[data-i][open]'),function(d){op[d.dataset.i]=1});
 LISTAS.forEach(function(g,i){var n=0,b=g[1].map(function(t){var k='c:'+g[0]+':'+t,c=get(k,'')=='1';tot++;if(c){ok++;n++}return '<label><input type="checkbox" data-k="'+k+'"'+(c?' checked':'')+'><span>'+(ROTULO[t]||t)+'</span></label>'}).join('');
  h+='<details data-i="'+i+'"'+(op[i]?' open':'')+'><summary><div><b>'+g[0]+'</b><small>'+n+' de '+g[1].length+'</small><span class="barra"><i style="display:block;width:'+(100*n/g[1].length)+'%"></i></span></div>'+seta+'</summary>'+b+'</details>'});
 var meus=grupoClube(op.x);tot+=meus.total;ok+=meus.n;h+=meus.h;
 var p=Math.round(100*ok/tot);
 return topo('Checklist','O que levar e preparar')+pag('<div style="height:14px"></div>'+caixa('<div class="geral"><div class="anel" style="--p:'+p+'"><span>'+p+'%</span></div><div><b>'+ok+' de '+tot+' itens prontos</b><br><small>'+'As marcações ficam salvas neste celular.'+'</small></div></div>')+h)};

/* provas */
var PROVAS=[['P1','Sempre no Alvo','8 min por grupo','Clube em 6 grupos. 6 desbravadores, um por classe, recitam; atiradores de 10 a 15 anos.','Textos de cor e arco com ventosa. No último desafio, o acerto pode derrubar o diretor na água.'],['P2','Sempre Rumo ao Alto','4 min','7 pessoas: uma de cada idade de 10 a 15 e um da diretoria (mais de 16).','Escalada. Pelo menos 5 dos 7 no topo.'],['P3','Labirinto das Classes','5 min','3 desbravadores.','Rastejo; ordem das classes no estilingue. Máximo com 5 esferas.'],['P4','Sempre Usando a Armadura','12 min','12 desbravadores: 1 içado e 11 nas cordas; depois o diretor no tanque.','Lugar de cada insígnia no uniforme (RUD). Depois, os desbravadores enchem com bastão de água o recipiente que o diretor segura, até ele cair no tanque.'],['P5','A Volta do Fiel e Verdadeiro','12 min','2 desbravadores de cada classe.','Requisitos da classe e 5 nós às cegas.'],['P6','Cross e Portas','10 + 10 min','Até 59 inscritos: 18 pessoas; 60 a 90: 36; acima de 90: 56.','Obstáculos e uma porta sorteada pela ordem de chegada. Treinar as seis.']];
var CLASSES=[['Amigo','#1D5FD1','azul'],['Companheiro','#D0342C','vermelho'],['Pesquisador','#2E8B57','verde'],['Pioneiro','#8A92A3','cinza'],['Excursionista','#7B1E3A','vinho'],['Guia','#F2B01E','amarelo']];
function classe(i,h){var c=CLASSES[i];return det('<span class="cor" style="--c:'+c[1]+'"></span><div><b>'+c[0]+'</b><small>'+(10+i)+' anos</small></div>',h)}
function treino(i,t,h){return det('<span class="ico">'+icon(i)+'</span><div><b>'+t+'</b></div>',h)}

V.provas=function(sub){
 sub=sub||'equipes';
 var h=abas([['provas','Provas'],['provas/estudo','Estudo (P1)'],['provas/treino','Treino']],sub=='equipes'?'provas':'provas/'+sub);
 if(sub=='equipes'){
  h+=aviso('clock','','Todas num único dia, com tempo contado. Para o troféu: no mínimo 5 das 8 atividades (a P6 vale 2). A oitava é o Desbrava Cross, que o Manual de Eventos não detalha.')+
  h2('Vídeo: visão geral')+caixa(videoLinha('intro','Como funcionam as provas e o troféu','23 segundos'))+h2('Quem escalar')+
  PROVAS.map(function(p){return '<div class="prova">'+det('<span class="badge">'+p[0]+'</span><div><b>'+p[1]+'</b><small>'+p[2]+'</small></div>',(p[0]=='P1'||p[0]=='P4'?'<p><small>O vídeo não mostra o final com o diretor na água. Está no texto abaixo.</small></p>':'')+'<p><b>Equipe:</b> '+p[3]+'</p><p><b>Treinar:</b> '+p[4]+'</p>')+videoLinha(p[0].toLowerCase(),'Ver o vídeo da '+p[0],VIDEOS[p[0].toLowerCase()])+'</div>'}).join('')+
  '<p class="nota">Vídeos: perfil ScarfClub (@scarfclub_) no Instagram.</p>'+
  caixa(lin('files','Abrir o Manual de Eventos','','','#d/eventos'));
 }else if(sub=='estudo'){
  h+=h2('Estudo por classe')+
  classe(0,'<p><b>Recitar Daniel 1:8 e Mateus 7:12.</b> Decore direto da Bíblia, na versão que o clube usa.</p>')+
  classe(1,'<p><b>Voto:</b> Pela graça de Deus, serei puro, bondoso e leal; guardarei a Lei do Desbravador, serei servo de Deus e amigo de todos.</p><p><b>1 Coríntios 9:24-27</b> (pistas):</p>'+ul(['24: todos correm, um leva o prêmio','25: o atleta se controla; nossa coroa não estraga','26: correr com rumo, não lutar no ar','27: disciplinar o corpo para não ser reprovado']))+
  classe(2,'<p><b>Lei do Desbravador.</b> Ordena-me:</p>'+ol(['Observar a devoção matinal.','Cumprir fielmente a parte que me corresponde.','Cuidar do meu corpo.','Manter a consciência limpa.','Ser cortês e obediente.','Andar com reverência na casa de Deus.','Ter sempre um cântico no coração.','Ir aonde Deus mandar.']))+
  classe(3,'<p><b>Alvo:</b> A mensagem do advento a todo o mundo em minha geração.</p><p><b>Lema:</b> O amor de Cristo me motiva.</p><p><b>Mateus 5:3-10</b> (bem-aventurados os..., porque...):</p><dl class="par">'+[['3','humildes de espírito','deles é o reino dos céus'],['4','que choram','serão consolados'],['5','mansos','herdarão a terra'],['6','que têm fome e sede de justiça','serão fartos'],['7','misericordiosos','alcançarão misericórdia'],['8','limpos de coração','verão a Deus'],['9','pacificadores','serão chamados filhos de Deus'],['10','perseguidos por causa da justiça','deles é o reino dos céus']].map(function(v){return '<dt>'+v[0]+'</dt><dd><b>Os '+v[1]+',</b> porque '+v[2]+'.</dd>'}).join('')+'</dl>')+
  classe(4,'<p><b>12 apóstolos:</b> Simão Pedro e André, Tiago e João, Filipe e Bartolomeu, Tomé e Mateus, Tiago (de Alfeu) e Tadeu, Simão (o Zelote) e Judas Iscariotes.</p><p><b>Fruto do Espírito (Gálatas 5:22-23):</b> amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão e domínio próprio.</p>')+
  classe(5,'<p><b>Três mensagens angélicas (Apocalipse 14):</b></p>'+ol(['Evangelho eterno: temam a Deus, deem glória, chegou o juízo, adorem o Criador.','Caiu Babilônia.','Quem adorar a besta e receber o sinal beberá da ira de Deus. Perseverança dos santos, mandamentos e fé em Jesus.'])+'<p><b>Sete igrejas:</b> Éfeso, Esmirna, Pérgamo, Tiatira, Sardes, Filadélfia, Laodiceia.</p>');
 }else{
  h+=h2('Treino para todos')+
  treino('target','Os 5 nós (P5)','<dl class="defs">'+[['Simples','Uma volta e a ponta por dentro.'],['Oito','Volta, ponta por trás da corda e por dentro da volta.'],['Direito','Direita sobre esquerda, depois esquerda sobre direita.'],['Lais de guia','Pequena volta; a ponta sai, contorna a corda e volta pela mesma volta.'],['Pescador','Pontas em sentidos opostos; cada uma faz um nó simples na outra corda.']].map(function(n){return '<div><dt>'+n[0]+'</dt><dd>'+n[1]+'</dd></div>'}).join('')+'</dl>')+
  treino('list-numbers','Ordem das classes','<ol>'+CLASSES.map(function(c){return '<li>'+c[0]+' ('+c[2]+')</li>'}).join('')+'</ol>')+
  treino('backpack','Mochila','<p>Levar: Bíblia, lanterna, capa, água, roupa extra, agasalho, higiene, protetor e repelente.</p><p>Leve e grande embaixo; pesado no meio, junto às costas; agasalho e capa em cima; uso rápido nos bolsos.</p>')+
  treino('first-aid-kit','Primeiros socorros',ol(['Ver se o local é seguro.','Chamar um adulto e o socorro (192).','Ver se a vítima responde e respira.','Sangramento: apertar com pano limpo.','Suspeita de fratura: não mexer, imobilizar.','Transportar em equipe, protegendo a cabeça.']))+
  treino('flag-banner','Bandeiras','<p>A Nacional sobe primeiro e desce por último, fica no lugar de honra (centro) e nunca toca o chão.</p>');
 }
 return topo('Provas','Equipes, estudo e treino')+pag(h)};

/* pontos */
V.pontos=function(){
 var r=[['Requisitos (SGC)',3650,'3.650',''],['Documentos',150,'150',''],['Inspeção: uniforme 60, acampamento 140, cozinha 50',250,'250',''],['Eventos',300,'300','150'],['Impacto Barretos/Olímpia',200,'200',''],['Presença',100,'100','50'],['Disciplina',200,'200',''],['Concursos (oratória, música, portal)',150,'150',''],['Segurança pública, visitas, restaurante, banda, ordem unida',0,'','350']];
 var h='<div style="height:14px"></div>'+caixa(r.map(function(x){return '<div class="lin"><div><b>'+x[0]+'</b>'+(x[3]?'<small>Bônus: '+x[3]+'</small>':'')+(x[1]?'<span class="peso" style="width:'+Math.max(3,100*x[1]/3650)+'%"></span>':'')+'</div><span class="pt">'+(x[2]||'bônus')+'</span></div>'}).join(''))+
 h2('Estrelas')+marcas(['5 estrelas: 80% a 100% da maior pontuação','4 estrelas: 60% a 79,9%','3 estrelas: abaixo de 60%'],'trophy')+
 h2('Pontos fáceis')+marcas(['Visitar os museus e o Túnel do Tempo (100)','Todos com Bíblia nos cultos (50)','Limpeza final do acampamento (25)'],'check-circle-fill','g')+
 aviso('warning','Perde pontos','Indisciplina, lixo, vestimenta, visitante fora do horário, buracos e mau uso das instalações.','r');
 return topo('Pontuação','5.000 pontos mais 550 de bônus',['#inicio','Início'])+pag(h)};

/* documentos */
/* baixar PDF */
var PDF={manual:'Manual de Orientações - Campori 2027',boletim4:'Boletim Oficial 04-2026 - Campori 2027',boletim:'Boletim Oficial 02-2026 - Campori 2027',eventos:'Manual de Eventos - Campori 2027',camping:'Planta do acampamento APS',cozinha:'Planta das cozinhas APS',apostila:'Apostila de estudos - Campori 2027',portal:'Portal Falcão Azul - medidas'};
var NO_APK=location.protocol=='file:',APK_NOVO=/CamporiApp\/\d+/.test(navigator.userAgent),PRONTO={};
function botao(id){return PDF[id]?'<button class="botao baixar" data-baixar="'+id+'">'+icon('download-simple')+'Baixar PDF</button><button class="botao baixar" data-share="pdf/'+id+'.pdf">'+icon('share-network')+'Compartilhar</button>':''}
function recado(t){var r=$('recado');if(r){clearTimeout(r.t);r.remove()}r=document.createElement('div');r.id='recado';r.setAttribute('role','status');document.body.appendChild(r);r.textContent=t;r.t=setTimeout(function(){r.remove()},5000)}
function entregar(id){
 var f=PRONTO[id],nome=PDF[id]+'.pdf';
 var a=function(){var u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=nome;document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)};
 if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches)
  navigator.share({files:[f]}).catch(function(e){if(e.name=='NotAllowedError')recado('Pronto. Toque em Baixar PDF mais uma vez.');else if(e.name!='AbortError')a()});
 else a()}
function baixar(id){
 if(NO_APK){
  if(APK_NOVO)recado('Salvando o PDF…'),location.href='app://baixar?f=pdf/'+id+'.pdf&n='+encodeURIComponent(PDF[id]+'.pdf');
  else recado('Para baixar, instale a versão nova do app. Suas marcações continuam salvas.');
  return}
 if(PRONTO[id])return entregar(id);
 recado('Preparando o PDF…');
 fetch('pdf/'+id+'.pdf').then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){PRONTO[id]=new File([b],PDF[id]+'.pdf',{type:'application/pdf'});var r=$('recado');if(r)r.remove();entregar(id)}).catch(function(){recado('Não deu para baixar agora. Abra o app com internet e tente de novo.')})}

/* compartilhar mapas e documentos: no Android pelo app 1.9, no iPhone pela própria página */
function compartilhar(src){
 var c=COMP[src],m=/^pdf\/([a-z0-9]+)\.pdf$/.exec(src);
 if(!c&&m&&PDF[m[1]])c={arq:src,nome:PDF[m[1]],tipo:'pdf'};
 if(!c)return;
 var arq=c.arq,nome=c.nome.replace(/\//g,'-')+'.'+c.tipo;
 if(NO_APK){
  if(APK>=7)location.href='app://compartilhar?f='+arq+'&n='+encodeURIComponent(nome);
  else recado('Para compartilhar, instale o app 1.9. O deste celular é o antigo.');
  return}
 var manda=function(){
  var f=PRONTO[arq];
  var salvar=function(){var u=URL.createObjectURL(f),l=document.createElement('a');l.href=u;l.download=nome;document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)};
  if(navigator.canShare&&navigator.canShare({files:[f]}))
   navigator.share({files:[f]}).catch(function(e){if(e.name=='NotAllowedError')recado('Pronto. Toque em compartilhar mais uma vez.');else if(e.name!='AbortError')salvar()});
  else salvar()};
 if(PRONTO[arq])return manda();
 recado('Preparando o arquivo…');
 fetch(arq).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){PRONTO[arq]=new File([b],nome,{type:c.tipo=='pdf'?'application/pdf':'image/jpeg'});var r=$('recado');if(r)r.remove();manda()}).catch(function(){recado('Não deu para abrir o arquivo. Abra o app com internet e tente de novo.')})}

function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function busca(q){
 q=norm(q.trim());var o='';if(q.length<3)return '';var n=0;
 DOCS.forEach(function(d){d.x.forEach(function(x,i){var p=norm(x).indexOf(q);if(p<0||n>=40)return;n++;
  var a=Math.max(0,p-50);o+=lin('',d.t+', página '+(i+1),'…'+esc(x.substr(a,p-a))+'<mark>'+esc(x.substr(p,q.length))+'</mark>'+esc(x.substr(p+q.length,70))+'…','','#d/'+d.id+'/'+i)})});
 return o?caixa(o):aviso('magnifying-glass','Nada encontrado','Tente outra palavra, como forno ou barraca.')}
V.docs=function(){return topo('Documentos','Os arquivos oficiais, com busca')+pag(avisoAntigo()+'<div class="busca">'+icon('magnifying-glass')+'<input type="search" id="q" aria-label="Buscar nos documentos" placeholder="Buscar (ex.: forno)" value="'+esc(get('q','')).replace(/"/g,'&quot;')+'"></div><div id="r">'+busca(get('q',''))+'</div>'+cartoesDoClube('doc')+h2('Documentos oficiais')+'<div class="docs">'+DOCS.map(function(d){return '<div class="doc"><a href="#d/'+d.id+'"><img src="'+d.p[0]+'" alt="" loading="lazy"><div><b>'+d.t+'</b><small>'+d.p.length+(d.p.length>1?' páginas':' página')+'</small></div></a>'+botao(d.id)+'</div>'}).join('')+'</div>')};
V.d=function(id){var d=DOCS.filter(function(d){return d.id==id})[0];if(!d)return V.docs();
 return topo(d.t,'Toque numa página para ampliar',['#docs','Documentos'])+pag(botao(d.id)+'<div style="height:14px"></div>'+d.p.map(function(s,i){return '<div class="folha" id="p'+i+'">'+caixa(foto(s,'Página '+(i+1)))+'<p class="nota">Página '+(i+1)+' de '+d.p.length+'</p></div>'}).join(''))};

/* navegação */
var MENU=[['inicio','tent','Início'],['areas','map-trifold','Mapas'],['regras','shield-warning','Regras'],['qr','qr-code','QR'],['lista','check-square','Lista'],['provas','target','Provas'],['docs','files','Docs']];
var guardaY=null;
function show(){
 fechar();
 var fora=precisaEntrar();document.body.classList.toggle('fora',fora);
 if(fora){$('m').innerHTML=telaEntrada();$('n').innerHTML='';window.scrollTo(0,0);return}
 var p=(location.hash.slice(1)||'inicio').split('/'),tab=p[0];
 if(!V[tab])tab='inicio';
 $('m').innerHTML=V[tab](p[1]);
 var w=window.WEBBOX;if(w&&$('webslot'))$('webslot').appendChild(w);
 var ativo=tab=='pontos'||tab=='novo'||tab=='roteiro'||tab=='entrada'||tab=='conta'?'inicio':tab=='d'||tab=='arq'||tab=='novoarq'?'docs':tab;
 $('n').innerHTML=MENU.map(function(m){var on=m[0]==ativo;return '<a href="#'+m[0]+'"'+(on?' class="on" aria-current="page"':'')+'><i>'+icon(m[1]+(on?'-fill':''))+'</i>'+m[2]+'</a>'}).join('');
 window.scrollTo(0,guardaY||0);guardaY=null;
 if(tab=='d'&&p[2]){var go=function(){var el=$('p'+p[2]);if(el)el.scrollIntoView()};setTimeout(go,100);setTimeout(go,600)}}
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('[data-z],[data-zm],[data-fechar],[data-troca],[data-baixar],[data-share]');if(!t)return;
 if(t.hasAttribute('data-share'))compartilhar(t.getAttribute('data-share'));
 else if(t.hasAttribute('data-baixar'))baixar(t.getAttribute('data-baixar'));
 else if(t.hasAttribute('data-z'))abrir(t.getAttribute('data-z'),t.getAttribute('data-t'));
 else if(t.hasAttribute('data-zm')){suave();zoomEm(t.getAttribute('data-zm')=='1'?1.6:1/1.6,Z.area.clientWidth/2,Z.area.clientHeight/2)}
 else if(t.hasAttribute('data-fechar'))history.back();
 else guardaY=Math.min(window.scrollY,document.querySelector('.topo').offsetHeight)});
document.addEventListener('change',function(e){var k=e.target.getAttribute('data-k');if(k){set(k,e.target.checked?'1':'0');var y=window.scrollY;$('m').innerHTML=V.lista();window.scrollTo(0,y)}});
document.addEventListener('input',function(e){if(e.target.id=='q'){set('q',e.target.value);$('r').innerHTML=busca(e.target.value)}});
window.addEventListener('hashchange',show);document.addEventListener('DOMContentLoaded',show);
