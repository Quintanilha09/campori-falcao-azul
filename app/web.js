/* Só na versão web (iPhone). No app Android (file://) não faz nada. */
(function () {
  if (!/^https?:$/.test(location.protocol)) return;
  var box = document.createElement('div');
  box.className = 'aviso web';
  window.WEBBOX = box;  // o app.js coloca o aviso na tela Início
  var slot = document.getElementById('webslot'); if (slot) slot.appendChild(box);
  document.addEventListener('DOMContentLoaded', function () { var s = document.getElementById('webslot'); if (s) s.appendChild(box); });
  function diz(t) { box.innerHTML = '<div>' + t + '</div>'; }
  if (!('serviceWorker' in navigator)) return diz('Este navegador não guarda o conteúdo. No iPhone, abra pelo Safari.');

  var instalado = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  var pronto = instalado
    ? '<b>✔ Pronto para usar sem internet.</b>'
    : '<b>Instale no iPhone:</b> no Safari, toque em Compartilhar e em <b>Adicionar à Tela de Início</b>. Depois abra pelo ícone uma vez com internet e espere aparecer “Pronto”.';
  var manual = false;
  diz('<b>Baixando para usar sem internet…</b> Não feche ainda.');
  var falhou = setTimeout(function () {
    diz('<b>O download ainda não terminou.</b> Fique num Wi-Fi bom e abra de novo se necessário.');
  }, 90000);
  navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data.novo) return location.reload();
    if (!manual) return;
    manual = false;
    diz(e.data.erro ? '<b>Não deu para atualizar agora.</b> O conteúdo salvo continua disponível.'
      : '<b>✔ Você já está na versão mais nova.</b>');
    scrollTo(0, 0);
  });
  function pedir() { navigator.serviceWorker.ready.then(function (r) { r.active.postMessage('atualizar'); }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="app://atualizar"]');
    if (!a) return;
    e.preventDefault(); manual = true; diz('Procurando atualização…'); scrollTo(0, 0); pedir();
  });
  navigator.serviceWorker.register('sw.js').catch(function () {
    diz('<b>Não foi possível salvar no aparelho.</b> Abra de novo com internet.');
  });
  navigator.serviceWorker.ready.then(function () { clearTimeout(falhou); diz(pronto); pedir(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
})();
