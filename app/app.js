function get(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function $(i){return document.getElementById(i)}
function card(t,h,cl){return '<div class="c '+(cl||'')+'">'+(t?'<h3>'+t+'</h3>':'')+h+'</div>'}
function ul(a){return '<ul><li>'+a.join('</li><li>')+'</li></ul>'}
function tb(rows){return '<table>'+rows.map(function(r,i){var t=i?'td':'th';return '<tr><'+t+'>'+r.join('</'+t+'><'+t+'>')+'</'+t+'></tr>'}).join('')+'</table>'}
function det(t,h){return '<details><summary>'+t+'</summary><div>'+h+'</div></details>'}
function img(s){return '<img src="'+s+'" loading="lazy" alt="">'}
var V={};

V.inicio=function(){
 var e=get('edicao','');
 var d={alfa:['05/01, à 0h','quarta, 06/01','quinta, 07/01','08/01','04/01','5 a 10/01/2027'],omega:['12/01, à 0h','quarta, 13/01','quinta, 14/01','15/01','11/01','12 a 17/01/2027']}[e];
 var h=card('','<img src="logo_campori.jpg" alt="VI Campori Sul-Americano: Sempre Desbravador" style="margin:0">')+'<h2>Qual é a nossa edição?</h2><div class="seg"><button data-e="alfa" class="'+(e=='alfa'?'on':'')+'">Alfa</button><button data-e="omega" class="'+(e=='omega'?'on':'')+'">Ômega</button></div>';
 h+=d?card('Nossas datas',tb([['O quê','Quando'],['Campori',d[5]],['Portões abrem (não há entrada antes)',d[0]],['Todas as provas (UCB)',d[1]],['Projeto social, de manhã (só diretoria)',d[2]],['Investidura (noite)',d[3]],['Último dia para trocar nomes no SGC',d[4]]]))
    :card('', 'Toque em Alfa ou Ômega para ver as datas do clube.','w');
 h+='<h2>Nossas áreas</h2><div class="g">'+card('','<b>7 × 17,5 m</b><span>acampamento</span>')+card('','<b>6 × 10 m</b><span>cozinha</span>')+card('','<b>3 m</b><span>altura máxima do portal</span>')+card('','<b>220 V</b><span>só na cozinha</span>')+'</div>';
 h+=card('Nunca esquecer',ul(['Desbravador nunca anda sozinho','Bíblia em todos os programas (há inspeção surpresa)','Capa de chuva sempre junto','Beber água, usar boné e protetor solar','Não perder a pulseira (outra custa R$ 50)','Ninguém sai do estádio durante a programação']),'w');
 h+=card('Local','Parque do Peão, Rodovia SP 326, km 428, Barretos/SP.');
 h+=card('','<a class="row" href="#pontos">🏆 Ver a pontuação<small>5.000 pontos mais 550 de bônus</small></a>');
 h+=card('Atualizações','<p>Versão '+VERSAO+'. Com internet, o aplicativo se atualiza sozinho ao abrir.</p><p><a href="app://atualizar">Procurar atualização agora</a></p>'+NOVIDADE);
 return h};

V.areas=function(){return '<h2>Acampamento: 7 × 17,5 m</h2>'+card('Onde fica',img('map_camp.jpg')+'<p class="pg">Nosso lote em amarelo. Use dois dedos para ampliar.</p>')+
 card('O que montar (até 140 pontos)',tb([['Item','Pontos'],['Portal ecológico','10'],['Demarcação e sinalização','10'],['Bandeiras Desbravadores e clube','5'],['Barracas alinhadas e Bíblia no colchão','10'],['2 móveis com pioneirias','5'],['Banquinhos para todos','10'],['História do clube em fotos','5'],['Quadro de nós','5'],['Água para beber','10'],['Primeiros socorros','10'],['Extintor','5'],['Local para lixo','10'],['Organização','5'],['Higiene','5'],['Limpeza no encerramento','25'],['Tudo pronto na Abertura','10']])+
 '<p>Também: lugar para sapatos, varal próprio e um segurança exclusivo do clube (maior de 18).</p>')+
 '<h2>Portal</h2>'+card('Nosso modelo',img('portal.jpg')+img('portal_med.jpg')+'<p class="pg">Medidas estimadas pelas proporções da imagem. Testar a montagem antes.</p>')+
 card('Bambus para cortar',tb([['Peça','Qtd.','Tamanho'],['A · Asa','2','2,80 m'],['B · Poste da frente','2','2,40 m'],['C · Poste de dentro','2','2,00 m'],['D · Escora de trás','2','1,20 m'],['E · Base','6','1,10 m'],['F · Travessa','1','2,40 m'],['Mastros','3','1,00 m']])+'<p><b>Comprar 13 bambus de 3 m</b> (com reserva).</p>')+
 card('Regras do portal',ul(['Até 3 m de altura','Só material reciclável','Placa com clube, cidade, estado, país, Associação e União','Sem cavar buracos','Na saída, desmontar e levar','Confirmar com a Associação se o tecido das asas é aceito']))+
 '<h2>Cozinha: 6 × 10 m</h2>'+card('Onde fica',img('map_coz.jpg'))+
 card('Montagem (até 50 pontos)',ul(['Com 6 m de largura, planeje só uma tenda de 5 × 5 m','Tenda maior que 5 × 5 m exige contrato de locação, laudos de estabilidade e flamabilidade e ART','2 lâmpadas PL 26 W e 2 tomadas, 220 V','Extensão de 30 m ou mais, 3 pinos','Cardápio ovolactovegetariano visível','Cozinheiras com roupa apropriada e touca','Lixo seco separado do orgânico','Fogão e instalações seguras']))+
 card('Cardápio: não servir','Café, chá preto, chimarrão, refrigerante, bebida alcoólica e banha. Evitar fritura, temperos prontos, pimenta, mostarda e vinagre. Cevada solúvel substitui o café.')};

V.regras=function(){return card('O forninho não pode','São proibidos micro-ondas, forno elétrico e qualquer aparelho resistivo (por exemplo air fryer, sanduicheira, chaleira e panela elétricas).','red')+
 '<h2>Proibido</h2>'+[['Levar','Animais, equipamento de som, televisor, fogos, laser e botijão de gás'],['Acampamento','Cavar buracos, cruzar cercas, cortar árvores ou bambus do parque, usar cordas das barracas como varal, portal acima de 3 m ou não reciclável, propaganda de escola'],['Cozinha','Ligação elétrica irregular, vender refeição, pedir marmita ou delivery na portaria'],['Arena','Apito, tambor, flauta, buzina, laser, flash, fogos, fumaça colorida, banquinho na arquibancada'],['Comportamento','Andar sozinho, namoro com contato físico, circular após o silêncio, som pessoal sem autorização, sair do parque sem o diretor e autorização escrita'],['Roupa','Joias e bijuterias, short curto, calça justa, andar sem camisa'],['Pessoas','Quem não está inscrito, trocar nome fora do SGC, motorista acampando, visitante depois das 18h'],['Apresentações','Grito de guerra parecido com música secular; música feita com inteligência artificial desclassifica']].map(function(r){return card(r[0],r[1],'red')}).join('')+
 '<h2>Permitido</h2>'+card('',ul(['Fogão a gás com botijão obtido no parque','Cozinha própria ou restaurante credenciado','Dividir cozinha (até 3 clubes) e portal (com 1 clube da mesma União)','Bandeiras de cidade, estado e país','Rádio FM com fone para tradução','Trocar pins e insígnias','Filhos da diretoria menores de 10 anos, inscritos e com seguro']),'green')+
 '<h2>Atenção</h2>'+card('',ul(['Chuva forte prevista: colchões e mochilas em sacos plásticos durante o dia','Não há pediatra no Campori: criança vai para hospital de Barretos ou Rio Preto','Falta de turno de profissional de saúde ou segurança tira o dobro dos pontos','A organização não recebe encomendas','Day Pass só de quarta a sexta, 8h às 18h, R$ 185 por dia']),'w')};

V.lista=function(){
 var tot=0,ok=0,h='';
 var op={};[].forEach.call(document.querySelectorAll('details[open]'),function(d){op[d.dataset.i]=1});
 LISTAS.forEach(function(g,i){var n=0,b=g[1].map(function(t){var k='c:'+g[0]+':'+t,c=get(k,'')=='1';tot++;if(c){ok++;n++}return '<label><input type="checkbox" data-k="'+k+'"'+(c?' checked':'')+'><span>'+t+'</span></label>'}).join('');
  h+='<details data-i="'+i+'"'+(op[i]?' open':'')+'><summary>'+g[0]+' ('+n+'/'+g[1].length+')</summary><div>'+b+'</div></details>'});
 return card(ok+' de '+tot+' itens prontos','<div class="bar"><i style="width:'+(100*ok/tot)+'%"></i></div><p class="pg">As marcações ficam salvas neste celular.</p>')+h};

V.provas=function(){
 var h=card('','Todas num único dia, com tempo contado. Para o troféu: no mínimo 5 das 8 atividades (a P6 vale 2).','w')+'<h2>Quem escalar</h2>';
 [['P1 Sempre no Alvo','8 min por grupo','Clube em 6 grupos. 6 desbravadores, um por classe, recitam; atiradores de 10 a 15 anos.','Textos de cor e arco com ventosa.'],['P2 Sempre Rumo ao Alto','4 min','7 pessoas: uma de cada idade de 10 a 15 e um da diretoria (mais de 16).','Escalada. Pelo menos 5 dos 7 no topo.'],['P3 Labirinto das Classes','5 min','3 desbravadores.','Rastejo; ordem das classes no estilingue. Máximo com 5 esferas.'],['P4 Sempre Usando a Armadura','12 min','12 desbravadores: 1 içado e 11 nas cordas; depois o diretor no tanque.','Lugar de cada insígnia no uniforme (RUD).'],['P5 A Volta do Fiel e Verdadeiro','12 min','2 desbravadores de cada classe.','Requisitos da classe e 5 nós às cegas.'],['P6 Cross e Portas','10 + 10 min','Até 59 inscritos: 18 pessoas; 60 a 90: 36; acima de 90: 56.','Obstáculos e uma porta sorteada pela ordem de chegada. Treinar as seis.']].forEach(function(p){h+=det(p[0]+' · '+p[1],'<p><b>Equipe:</b> '+p[2]+'</p><p><b>Treinar:</b> '+p[3]+'</p>')});
 h+='<h2>Estudo por classe (P1)</h2>'+
 det('Amigo (10 anos)','<p><b>Recitar Daniel 1:8 e Mateus 7:12.</b> Decore direto da Bíblia, na versão que o clube usa.</p>')+
 det('Companheiro (11 anos)','<p><b>Voto:</b> Pela graça de Deus, serei puro, bondoso e leal; guardarei a Lei do Desbravador, serei servo de Deus e amigo de todos.</p><p><b>1 Coríntios 9:24-27</b> (pistas):</p>'+ul(['24: todos correm, um leva o prêmio','25: o atleta se controla; nossa coroa não estraga','26: correr com rumo, não lutar no ar','27: disciplinar o corpo para não ser reprovado']))+
 det('Pesquisador (12 anos)','<p><b>Lei do Desbravador.</b> Ordena-me:</p><ol><li>Observar a devoção matinal.</li><li>Cumprir fielmente a parte que me corresponde.</li><li>Cuidar do meu corpo.</li><li>Manter a consciência limpa.</li><li>Ser cortês e obediente.</li><li>Andar com reverência na casa de Deus.</li><li>Ter sempre um cântico no coração.</li><li>Ir aonde Deus mandar.</li></ol>')+
 det('Pioneiro (13 anos)','<p><b>Alvo:</b> A mensagem do advento a todo o mundo em minha geração.</p><p><b>Lema:</b> O amor de Cristo me motiva.</p><p><b>Mateus 5:3-10</b> (bem-aventurados os..., porque...):</p>'+tb([['V.','Os...','Porque...'],['3','humildes de espírito','deles é o reino dos céus'],['4','que choram','serão consolados'],['5','mansos','herdarão a terra'],['6','que têm fome e sede de justiça','serão fartos'],['7','misericordiosos','alcançarão misericórdia'],['8','limpos de coração','verão a Deus'],['9','pacificadores','serão chamados filhos de Deus'],['10','perseguidos por causa da justiça','deles é o reino dos céus']]))+
 det('Excursionista (14 anos)','<p><b>12 apóstolos:</b> Simão Pedro e André, Tiago e João, Filipe e Bartolomeu, Tomé e Mateus, Tiago (de Alfeu) e Tadeu, Simão (o Zelote) e Judas Iscariotes.</p><p><b>Fruto do Espírito (Gálatas 5:22-23):</b> amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão e domínio próprio.</p>')+
 det('Guia (15 anos)','<p><b>Três mensagens angélicas (Apocalipse 14):</b></p><ol><li>Evangelho eterno: temam a Deus, deem glória, chegou o juízo, adorem o Criador.</li><li>Caiu Babilônia.</li><li>Quem adorar a besta e receber o sinal beberá da ira de Deus. Perseverança dos santos, mandamentos e fé em Jesus.</li></ol><p><b>Sete igrejas:</b> Éfeso, Esmirna, Pérgamo, Tiatira, Sardes, Filadélfia, Laodiceia.</p>');
 h+='<h2>Treino para todos</h2>'+
 det('Os 5 nós (P5)',tb([['Nó','Como fazer'],['Simples','Uma volta e a ponta por dentro.'],['Oito','Volta, ponta por trás da corda e por dentro da volta.'],['Direito','Direita sobre esquerda, depois esquerda sobre direita.'],['Lais de guia','Pequena volta; a ponta sai, contorna a corda e volta pela mesma volta.'],['Pescador','Pontas em sentidos opostos; cada uma faz um nó simples na outra corda.']]))+
 det('Ordem das classes','<ol><li>Amigo (azul)</li><li>Companheiro (vermelho)</li><li>Pesquisador (verde)</li><li>Pioneiro (cinza)</li><li>Excursionista (vinho)</li><li>Guia (amarelo)</li></ol>')+
 det('Mochila','<p>Levar: Bíblia, lanterna, capa, água, roupa extra, agasalho, higiene, protetor e repelente.</p><p>Leve e grande embaixo; pesado no meio, junto às costas; agasalho e capa em cima; uso rápido nos bolsos.</p>')+
 det('Primeiros socorros','<ol><li>Ver se o local é seguro.</li><li>Chamar um adulto e o socorro (192).</li><li>Ver se a vítima responde e respira.</li><li>Sangramento: apertar com pano limpo.</li><li>Suspeita de fratura: não mexer, imobilizar.</li><li>Transportar em equipe, protegendo a cabeça.</li></ol>')+
 det('Bandeiras','<p>A Nacional sobe primeiro e desce por último, fica no lugar de honra (centro) e nunca toca o chão.</p>')+
 card('','<a class="row" href="#d/eventos">📄 Abrir o Manual de Eventos</a>');
 return h};

V.pontos=function(){return '<h2>Pontuação</h2>'+card('',tb([['Etapa','Pontos','Bônus'],['Requisitos (SGC)','3.650','–'],['Documentos','150','–'],['Inspeção: uniforme 60, acampamento 140, cozinha 50','250','–'],['Eventos','300','150'],['Impacto Barretos/Olímpia','200','–'],['Presença','100','50'],['Disciplina','200','–'],['Concursos (oratória, música, portal)','150','–'],['Segurança pública, visitas, restaurante, banda, ordem unida','–','350']]))+
 card('Estrelas',ul(['5 estrelas: 80% a 100% da maior pontuação','4 estrelas: 60% a 79,9%','3 estrelas: abaixo de 60%']))+
 card('Pontos fáceis',ul(['Visitar os museus e o Túnel do Tempo (100)','Todos com Bíblia nos cultos (50)','Limpeza final do acampamento (25)']),'green')+
 card('Perde pontos','Indisciplina, lixo, vestimenta, visitante fora do horário, buracos e mau uso das instalações.','red')};

function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function busca(q){
 q=norm(q.trim());var o='';if(q.length<3)return '';var n=0;
 DOCS.forEach(function(d){d.x.forEach(function(x,i){var p=norm(x).indexOf(q);if(p<0||n>=40)return;n++;
  var a=Math.max(0,p-50);o+=card('','<a class="row" href="#d/'+d.id+'/'+i+'">'+d.t+' · pág. '+(i+1)+'<small>…'+esc(x.substr(a,p-a))+'<mark>'+esc(x.substr(p,q.length))+'</mark>'+esc(x.substr(p+q.length,70))+'…</small></a>')})});
 return o||card('','Nada encontrado.')}
V.docs=function(){return '<input type="search" id="q" placeholder="Buscar nos documentos (ex.: forno)" value="'+esc(get('q','')).replace(/"/g,'&quot;')+'"><div id="r">'+busca(get('q',''))+'</div><h2>Documentos</h2>'+DOCS.map(function(d){return card('','<a class="row" href="#d/'+d.id+'">📄 '+d.t+'<small>'+d.p.length+(d.p.length>1?' páginas':' página')+'</small></a>')}).join('')};

function show(){
 var p=(location.hash.slice(1)||'inicio').split('/');var tab=p[0];
 if(p[0]=='d'){tab='docs';var d=DOCS.filter(function(d){return d.id==p[1]})[0];
  $('m').innerHTML='<h2>'+d.t+'</h2><p class="pg">Use dois dedos para ampliar.</p>'+d.p.map(function(s,i){return '<div id="p'+i+'">'+'<img src="'+s+'" alt="Página '+(i+1)+'" style="min-height:120px"><p class="pg">página '+(i+1)+' de '+d.p.length+'</p></div>'}).join('');
  window.scrollTo(0,0);
  if(p[2]){var go=function(){var el=$('p'+p[2]);if(el)el.scrollIntoView()};setTimeout(go,100);setTimeout(go,600)}
 }else{$('m').innerHTML=(V[tab]||V.inicio)();window.scrollTo(0,0)}
 [].forEach.call($('n').children,function(a){a.className=a.getAttribute('href')=='#'+(tab=='pontos'?'inicio':tab)?'on':''})}
document.addEventListener('click',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-e');if(k){set('edicao',k);show()}});
document.addEventListener('change',function(e){var k=e.target.getAttribute('data-k');if(k){set(k,e.target.checked?'1':'0');var y=window.scrollY;$('m').innerHTML=V.lista();window.scrollTo(0,y)}});
document.addEventListener('input',function(e){if(e.target.id=='q'){set('q',e.target.value);$('r').innerHTML=busca(e.target.value)}});
window.addEventListener('hashchange',show);show();
