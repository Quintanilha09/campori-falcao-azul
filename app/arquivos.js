/* Documentos e mapas que o diretor e a secretária enviam pelo app (PDF ou fotos).
   Todos veem; só eles enviam, renomeiam e apagam (o servidor confere a senha).
   Cada celular guarda uma cópia para abrir sem internet. */
var TIPOS = { doc: 'Documento', mapa: 'Mapa' };

function lerArquivos() { try { var a = JSON.parse(get('arquivos', '[]')); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function arquivoDe(id) { return lerArquivos().filter(function (a) { return a.id === id; })[0]; }

/* guarda grande do aparelho: uma entrada por página (p1, p2…) e por pedaço do PDF (f0, f1…) */
var BD = null;
function bd() {
  if (!BD) BD = new Promise(function (ok, nao) {
    var r = indexedDB.open('campori', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('partes'); };
    r.onsuccess = function () { ok(r.result); };
    r.onerror = function () { BD = null; nao(r.error); };
  });
  return BD;
}
function naGuarda(modo, faz) {
  return bd().then(function (db) {
    return new Promise(function (ok, nao) {
      var t = db.transaction('partes', modo), r = faz(t.objectStore('partes'));
      t.oncomplete = function () { ok(r && r.result); };
      t.onerror = t.onabort = function () { nao(t.error); };
    });
  });
}
function pegar(k) { return naGuarda('readonly', function (s) { return s.get(k); }); }
function guardarParte(k, v) { return naGuarda('readwrite', function (s) { s.put(v, k); }); }
function todasAsChaves() { return naGuarda('readonly', function (s) { return s.getAllKeys(); }); }
function apagarParte(k) { return naGuarda('readwrite', function (s) { s['delete'](k); }); }
function nomesPartes(a) {
  var l = [], i;
  for (i = 1; i <= a.paginas; i++) l.push('p' + i);
  for (i = 0; i < a.pdf; i++) l.push('f' + i);
  return l;
}
function credenciais() { var b = base(); return b.senha ? { p_login: b.login, p_senha: b.senha } : { p_codigo: b.codigo }; }

/* baixa o que falta e apaga o que saiu da lista */
var baixando = null, deNovoArq = false;
function baixarArquivos() {
  if (baixando) { deNovoArq = true; return baixando; }
  if (!temAcesso()) return Promise.resolve();
  baixando = todasAsChaves().then(function (tem) {
    var quer = {}, falta = [];
    lerArquivos().forEach(function (a) {
      nomesPartes(a).forEach(function (p) { var k = a.id + '/' + p; quer[k] = 1; if (tem.indexOf(k) < 0) falta.push([a.id, p, k]); });
    });
    var p = Promise.all(tem.filter(function (k) { return !quer[k]; }).map(apagarParte));
    falta.forEach(function (f) {
      p = p.then(function () {
        return pedir('baixar_parte', Object.assign({ p_id: f[0], p_parte: f[1] }, credenciais()), 90000)
          .then(function (d) { if (d) return guardarParte(f[2], d).then(preencher); });
      });
    });
    return p;
  }).then(fim, fim);
  function fim() { baixando = null; preencher(); if (deNovoArq) { deNovoArq = false; setTimeout(baixarArquivos, 500); } }
  return baixando;
}
/* coloca nas telas as imagens que já chegaram */
function preencher() {
  [].forEach.call(document.querySelectorAll('img[data-parte]'), function (img) {
    if (img.getAttribute('src')) return;
    pegar(img.getAttribute('data-parte')).then(function (d) {
      if (d) { img.src = 'data:image/jpeg;base64,' + d; img.parentNode.classList.remove('esperando'); }
    }, function () {});
  });
}
function imagemDe(k, alt) { return '<img data-parte="' + k + '" alt="' + alt + '">'; }

/* cartões usados em Documentos e em Mapas */
function cartoesDoClube(tipo) {
  var l = lerArquivos().filter(function (a) { return a.tipo === tipo; });
  var h = '';
  if (l.length) h += '<div class="docs">' + l.map(function (a) {
    return '<div class="doc"><a class="esperando" href="#arq/' + a.id + '">' + imagemDe(a.id + '/p1', '') + '<div><b>' + limpo(a.titulo) + '</b><small>' + a.paginas + (a.paginas > 1 ? ' páginas' : ' página') + '</small></div></a>' +
      '<button class="botao baixar" data-arq="compartilhar" data-id="' + a.id + '">' + icon('share-network') + 'Compartilhar</button></div>';
  }).join('') + '</div>';
  if (ehEditor()) h += '<a class="botao" href="#novoarq/' + tipo + '">' + icon('plus') + (tipo === 'mapa' ? 'Adicionar mapa' : 'Adicionar documento') + '</a>';
  if (l.length || ehEditor()) h = h2(tipo === 'mapa' ? 'Mapas adicionados pelo clube' : 'Adicionados pelo clube') + h;
  if (l.length || ehEditor()) setTimeout(function () { preencher(); baixarArquivos(); }, 0);
  return h;
}

V.arq = function (id) {
  var a = arquivoDe(id);
  if (!a) return V.docs();
  var h = '<div style="height:14px"></div><button class="botao" data-arq="compartilhar" data-id="' + a.id + '">' + icon('share-network') + 'Compartilhar</button><div style="height:14px"></div>';
  for (var i = 1; i <= a.paginas; i++) h += '<div class="caixa"><button class="foto esperando" data-arq="ampliar" data-id="' + a.id + '">' + imagemDe(a.id + '/p' + i, 'Página ' + i) + '<span>' + icon('magnifying-glass-plus') + 'Ampliar</span></button></div>' + (a.paginas > 1 ? '<p class="nota">Página ' + i + ' de ' + a.paginas + '</p>' : '');
  if (ehEditor()) h += '<div class="caixa"><div class="miolo"><label class="rot">Nome<input class="campo" id="anome" maxlength="80" autocomplete="off" value="' + limpo(a.titulo) + '"></label>' +
    '<button class="botao leve" data-arq="renomear" data-id="' + a.id + '">Salvar nome</button>' +
    '<button class="botao leve perigo" data-arq="apagar" data-id="' + a.id + '">' + icon('trash') + 'Apagar para todos</button></div></div>';
  setTimeout(function () { preencher(); baixarArquivos(); }, 0);
  return topo(limpo(a.titulo), TIPOS[a.tipo] + ' do clube', a.tipo === 'mapa' ? ['#areas', 'Mapas'] : ['#docs', 'Documentos']) + pag(h);
};

/* ---------- envio (só diretor e secretária) ---------- */
var novo = null;
function zerarNovo(tipo) { novo = { tipo: tipo === 'mapa' ? 'mapa' : 'doc', titulo: '', paginas: [], pdf: null, lendo: '', enviando: '', erro: '' }; }
function desenharNovo() { if (location.hash.indexOf('#novoarq') === 0) { var y = window.scrollY; show(); window.scrollTo(0, y); } }

V.novoarq = function (tipo) {
  if (!ehEditor()) return V.docs();
  if (!novo) zerarNovo(tipo);
  var ocupado = novo.lendo || novo.enviando;
  var h = '<div style="height:14px"></div><div class="caixa"><div class="miolo txt"><div class="chips">' +
    Object.keys(TIPOS).map(function (t) { return '<button class="chip' + (t === novo.tipo ? ' on' : '') + '" data-arq="tipo" data-v="' + t + '"' + (ocupado ? ' disabled' : '') + '>' + TIPOS[t] + '</button>'; }).join('') +
    '</div><label class="rot">Nome<input class="campo" id="anovo" maxlength="80" autocomplete="off" placeholder="' + (novo.tipo === 'mapa' ? 'Mapa das cozinhas' : 'Boletim 5') + '" value="' + limpo(novo.titulo) + '"></label>' +
    '<button class="botao leve" data-arq="galeria"' + (ocupado ? ' disabled' : '') + '>' + icon('image') + 'Foto da galeria</button>' +
    '<button class="botao leve" data-arq="pdf"' + (ocupado ? ' disabled' : '') + '>' + icon('files') + 'Arquivo PDF</button></div></div>';
  if (novo.paginas.length) h += '<div class="caixa"><div class="miolo txt"><b>' + novo.paginas.length + (novo.paginas.length > 1 ? ' páginas prontas' : ' página pronta') + '</b><div class="previa">' +
    novo.paginas.map(function (d, i) { return '<img src="data:image/jpeg;base64,' + d + '" alt="Página ' + (i + 1) + '">'; }).join('') + '</div></div></div>';
  if (ocupado) h += '<button class="botao girando" disabled>' + ocupado + '</button>';
  else if (novo.paginas.length) h += '<button class="botao" data-arq="enviar">' + icon('check') + 'Enviar para o clube</button>';
  h += '<p class="erro" role="alert">' + novo.erro + '</p>' + aviso('warning', '', 'Todos do clube vão ver. Precisa de internet para enviar.');
  return topo(novo.tipo === 'mapa' ? 'Novo mapa' : 'Novo documento', 'Foto ou PDF', novo.tipo === 'mapa' ? ['#areas', 'Mapas'] : ['#docs', 'Documentos']) + pag(h);
};

function seletor(aceita, varios, ao) {
  var i = document.createElement('input');
  i.type = 'file'; i.accept = aceita; i.multiple = varios; i.hidden = true; i.className = 'escolher-arq';
  [].forEach.call(document.querySelectorAll('.escolher-arq'), function (v) { v.remove(); });
  document.body.appendChild(i);
  i.addEventListener('change', function () { var f = [].slice.call(i.files || []); i.remove(); if (f.length) ao(f); });
  i.click();
}
function ler(arq, como) {
  return new Promise(function (ok, nao) {
    var r = new FileReader();
    r.onload = function () { ok(r.result); }; r.onerror = function () { nao('ler'); };
    r['readAs' + como](arq);
  });
}
/* JPEG que cabe no limite do servidor */
function jpeg(canvas) {
  var q = 0.86, d = canvas.toDataURL('image/jpeg', q);
  while (d.length > 2600000 && q > 0.45) { q -= 0.1; d = canvas.toDataURL('image/jpeg', q); }
  if (d.length > 2900000) throw 'grande';
  return d.slice(d.indexOf(',') + 1);
}
function tela(w, h) {
  var c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  return c;
}
function daImagem(arq) {
  return ler(arq, 'DataURL').then(function (url) {
    return new Promise(function (ok, nao) {
      var im = new Image();
      im.onload = function () {
        var max = novo.tipo === 'mapa' ? 3200 : 2000, e = Math.min(1, max / Math.max(im.width, im.height));
        var c = tela(Math.round(im.width * e), Math.round(im.height * e));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        try { ok(jpeg(c)); } catch (x) { nao(x); }
      };
      im.onerror = function () { nao('ler'); };
      im.src = url;
    });
  });
}
function script(src) {
  return new Promise(function (ok, nao) {
    var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); nao('lib'); };
    document.head.appendChild(s);
  });
}
var pdfPronto = null;
function leitorPDF() {
  if (!pdfPronto) pdfPronto = script('lib-pdf-worker.js').then(function () { return script('lib-pdf.js'); })
    .then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib-pdf-worker.js'; }, function (e) { pdfPronto = null; throw e; });
  return pdfPronto;
}
function doPDF(arq) {
  if (arq.size > 14 * 1024 * 1024) return Promise.reject('grande');
  var paginas = [], url;
  return ler(arq, 'DataURL').then(function (u) { url = u.slice(u.indexOf(',') + 1); return leitorPDF(); })
    .then(function () { return ler(arq, 'ArrayBuffer'); })
    .then(function (buf) { return pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; })
    .then(function (pdf) {
      if (pdf.numPages > 40) throw 'paginas';
      var p = Promise.resolve();
      for (var n = 1; n <= pdf.numPages; n++) (function (n) {
        p = p.then(function () {
          novo.lendo = 'Lendo a página ' + n + ' de ' + pdf.numPages + '…'; desenharNovo();
          return pdf.getPage(n).then(function (pg) {
            var v = pg.getViewport({ scale: 1 }), alvo = novo.tipo === 'mapa' ? 3000 : 1500;
            var e = Math.min(alvo / v.width, Math.sqrt(12e6 / (v.width * v.height)));
            v = pg.getViewport({ scale: e });
            var c = tela(Math.round(v.width), Math.round(v.height));
            return pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise.then(function () { paginas.push(jpeg(c)); });
          });
        });
      })(n);
      return p.then(function () { return { paginas: paginas, pdf: url }; });
    });
}
var MOTIVOS = { grande: 'O arquivo é grande demais (limite de 14 MB).', paginas: 'O PDF tem mais de 40 páginas.', ler: 'Não consegui ler esse arquivo.', lib: 'Não consegui abrir o leitor de PDF.' };
function escolheu(fazer) {
  novo.erro = ''; novo.lendo = 'Lendo o arquivo…'; desenharNovo();
  fazer().then(function (r) {
    novo.paginas = r.paginas; novo.pdf = r.pdf; novo.lendo = ''; desenharNovo();
  }).catch(function (e) {
    novo.lendo = ''; novo.erro = MOTIVOS[e] || MOTIVOS.ler; desenharNovo();
  });
}

function enviar() {
  var n = novo, titulo = n.titulo.trim(), b = base();
  if (!titulo) { recado('Escreva o nome.'); return $('anovo').focus(); }
  var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  var partes = n.paginas.map(function (d, i) { return ['p' + (i + 1), d]; });
  var pedacos = 0;
  if (n.pdf) for (var i = 0; i < n.pdf.length; i += 1400000) partes.push(['f' + pedacos++, n.pdf.slice(i, i + 1400000)]);
  var quem = { p_login: b.login, p_senha: b.senha }, p = Promise.resolve();
  n.erro = '';
  partes.forEach(function (x, i) {
    p = p.then(function () {
      n.enviando = 'Enviando ' + (i + 1) + ' de ' + partes.length + '…'; desenharNovo();
      return pedir('enviar_parte', Object.assign({ p_id: id, p_parte: x[0], p_dados: x[1] }, quem), 120000);
    });
  });
  p.then(function () {
    return pedir('publicar_arquivo', Object.assign({ p_id: id, p_titulo: titulo, p_tipo: n.tipo, p_paginas: n.paginas.length, p_pdf_partes: pedacos }, quem), 60000);
  }).then(function (d) {
    return Promise.all(partes.map(function (x) { return guardarParte(id + '/' + x[0], x[1]); })).catch(function () {}).then(function () {
      aplicar(d); novo = null;
      location.replace('#arq/' + id); recado('Enviado. Todos do clube vão receber.');
    });
  }).catch(function (e) {
    n.enviando = ''; n.erro = e === 'recusado' ? 'A senha mudou. Entre de novo.' : 'Não deu para enviar. Confira a internet e tente de novo.'; desenharNovo();
  });
}

/* ---------- compartilhar ---------- */
var JUNTADOS = {};
function arquivosDe(a) {
  var nome = a.titulo.replace(/[\\\/:*?"<>|]/g, '-');
  if (a.pdf) {
    var l = []; for (var i = 0; i < a.pdf; i++) l.push(pegar(a.id + '/f' + i));
    return Promise.all(l).then(function (p) { if (p.some(function (x) { return !x; })) throw 'falta'; return [{ nome: nome + '.pdf', mime: 'application/pdf', dados: p.join('') }]; });
  }
  var pags = []; for (var j = 1; j <= a.paginas; j++) pags.push(pegar(a.id + '/p' + j));
  return Promise.all(pags).then(function (p) {
    if (p.some(function (x) { return !x; })) throw 'falta';
    return p.map(function (d, i) { return { nome: nome + (p.length > 1 ? ' ' + (i + 1) : '') + '.jpg', mime: 'image/jpeg', dados: d }; });
  });
}
function paraFile(x) {
  var s = atob(x.dados), u = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return new File([u], x.nome, { type: x.mime });
}
function compartilharArquivo(id) {
  var a = arquivoDe(id);
  if (!a) return;
  if (NO_APK && APK < 8) return recado('Para compartilhar este arquivo, instale o app 2.0.');
  function mandar(files) {
    if (navigator.canShare && navigator.canShare({ files: files }))
      navigator.share({ files: files }).catch(function (e) { if (e.name === 'NotAllowedError') recado('Pronto. Toque em compartilhar mais uma vez.'); });
    else files.forEach(function (f) { var u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); });
  }
  if (!NO_APK && JUNTADOS[id]) return mandar(JUNTADOS[id]);
  arquivosDe(a).then(function (l) {
    if (NO_APK) {
      if (!window.Ponte) return recado('Para compartilhar este arquivo, instale o app 2.0.');
      if (!l.every(function (x) { return Ponte.juntar(x.nome, x.dados); })) return recado('Não deu para compartilhar. Confira o espaço do celular.');
      Ponte.compartilhar(l.map(function (x) { return x.nome; }).join('\n'), l[0].mime);
    } else mandar(JUNTADOS[id] = l.map(paraFile));
  }).catch(function () { recado('Ainda baixando. Fique com internet e tente de novo.'); baixarArquivos(); });
}

document.addEventListener('input', function (e) { if (e.target.id === 'anovo' && novo) novo.titulo = e.target.value; });
addEventListener('hashchange', function () { if (location.hash.indexOf('#novoarq') !== 0 && novo && !novo.enviando) novo = null; });
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-arq]');
  if (!t) return;
  var q = t.getAttribute('data-arq'), id = t.getAttribute('data-id');
  if (q === 'compartilhar') compartilharArquivo(id);
  else if (q === 'ampliar') { var img = t.querySelector('img'), a = arquivoDe(id); if (img.getAttribute('src')) abrir(img.src, a ? limpo(a.titulo) : ''); else recado('Ainda baixando.'); }
  else if (!ehEditor()) return;
  else if (q === 'tipo') { novo.tipo = t.getAttribute('data-v'); novo.paginas = []; novo.pdf = null; desenharNovo(); }
  else if (q === 'galeria') seletor('image/*', true, function (f) {
    if (f.length > 40) { novo.erro = 'Escolha no máximo 40 fotos.'; return desenharNovo(); }
    escolheu(function () {
      var p = Promise.resolve([]);
      f.forEach(function (x) { p = p.then(function (l) { return daImagem(x).then(function (d) { l.push(d); return l; }); }); });
      return p.then(function (l) { return { paginas: l, pdf: null }; });
    });
  });
  else if (q === 'pdf') {
    if (NO_APK && APK < 8) return recado('Para enviar PDF, instale o app 2.0.');
    seletor('application/pdf', false, function (f) { escolheu(function () { return doPDF(f[0]); }); });
  }
  else if (q === 'enviar') enviar();
  else if (q === 'renomear') {
    var a2 = arquivoDe(id), nome = $('anome').value.trim(), b = base();
    if (!nome) return recado('Escreva o nome.');
    pedir('publicar_arquivo', { p_login: b.login, p_senha: b.senha, p_id: id, p_titulo: nome, p_tipo: a2.tipo, p_paginas: a2.paginas, p_pdf_partes: a2.pdf })
      .then(function (d) { if (document.activeElement) document.activeElement.blur(); aplicar(d); show(); recado('Nome alterado para todos.'); },
        function () { recado('Não deu para salvar. Confira a internet.'); });
  }
  else if (q === 'apagar') {
    if (!t.dataset.certeza) { t.dataset.certeza = 1; t.textContent = 'Toque de novo: apaga para todos'; return; }
    var b2 = base();
    pedir('apagar_arquivo', { p_login: b2.login, p_senha: b2.senha, p_id: id })
      .then(function (d) { aplicar(d); location.replace(location.hash.indexOf('#arq/') === 0 ? '#docs' : location.hash); recado('Apagado para todos.'); baixarArquivos(); },
        function () { recado('Não deu para apagar. Confira a internet.'); });
  }
});
