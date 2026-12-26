/* Mundo das Cores — o pouco de JavaScript que as três propostas partilham (tudo funciona sem ele, menos o pedido de
   orçamento, que sem JavaScript abre o WhatsApp com a mensagem geral, e o vídeo da capa, que fica no poster). */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement;
  var menosMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var parametro = function (n) { var m = new RegExp('[?&]' + n + '=([\\w-]+)').exec(location.search); return m ? m[1] : ''; };

  /* ——— o que mede a página espera pelo CSS ———
     O Safari pode correr este ficheiro antes de o CSS chegar. Medir a página nessa altura (o rodapé, as filas, a altura
     da página) faz o WebKit calcular os estilos sem o CSS, e quando o CSS chega o que está marcado para aparecer
     apaga-se com transição: no primeiro ecrã via-se logo, quase inteiro, em vez de entrar. Então as medidas esperam
     pelas folhas de estilo (e não pelo «load» da página: na D, o primeiro ecrã fica escondido até a vigia o mostrar). */
  var cssPronto = false, depoisDoCss = [];
  function comCss(fn) { if (cssPronto) fn(); else depoisDoCss.push(fn); }
  (function () {
    var falta = $$('link[rel="stylesheet"]').filter(function (l) { return !l.sheet; }), n = falta.length;
    var pronto = function () { if (cssPronto) return; cssPronto = true; depoisDoCss.splice(0).forEach(function (fn) { fn(); }); };
    if (!n) { cssPronto = true; return; }
    falta.forEach(function (l) {
      var uma = function () { if (--n <= 0) pronto(); };
      l.addEventListener('load', uma); l.addEventListener('error', uma);
    });
    window.addEventListener('load', pronto); // de reserva
  })();

  /* ——— menu do telemóvel ——— */
  var botaoMenu = $('[data-menu-botao]'), menu = $('[data-menu]');
  function fecharMenu(devolverFoco) {
    if (!menu || menu.hidden) return;
    menu.hidden = true; botaoMenu.setAttribute('aria-expanded', 'false'); html.classList.remove('menu-aberto');
    /* sem rolar: o botão está sempre à vista, preso no cimo do ecrã, mas fica dentro dos 104 px do scroll-padding-top
       (o das âncoras) e, desde que o cabeçalho é «sticky», o foco fazia a página subir (no Safari ao tocar em
       «Fechar»; no Chrome com o Esc) */
    if (devolverFoco) botaoMenu.focus({ preventScroll: true });
  }
  if (botaoMenu && menu) {
    botaoMenu.addEventListener('click', function () {
      if (menu.hidden) {
        menu.hidden = false; botaoMenu.setAttribute('aria-expanded', 'true'); html.classList.add('menu-aberto');
        var primeiro = $('a, button', menu); if (primeiro) primeiro.focus();
      } else fecharMenu(true);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(true); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { fecharMenu(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) fecharMenu(false); });
  }

  /* ——— cabeçalho: muda quando se desce (por cima do vídeo é transparente) ———
     Na D também encolhe ao descer, a acompanhar o dedo: --p vai de 0 (no topo) a 1 (depois de descer a diferença entre a
     altura grande e a pequena, --topo-max e --topo-min no d.css), e o CSS faz com ele SÓ o tamanho do logótipo. A
     posição da barra é toda do CSS (dois «sticky»): se dependesse daqui, a subir depressa chegava um fotograma atrasada
     (o Renato, 19 dez 2026: «tem de ser fluido e ir direto para o sitio certo»). As medidas leem-se do CSS quando ele
     chega, no «resize», no «load» e quando muda o «reduzir movimento», nunca a cada fotograma; antes de o CSS chegar não
     se lê nada (ver «comCss») e volta-se a tentar no deslizar seguinte. */
  var cab = $('[data-cabecalho]'), medido = false, encolher = 0, pAgora = -1;
  function medirCabecalho() {
    if (!cab || !cssPronto) return;
    var cs = getComputedStyle(cab);
    encolher = Math.max(0, (parseFloat(cs.getPropertyValue('--topo-max')) || 0) - (parseFloat(cs.getPropertyValue('--topo-min')) || 0));
    medido = true;
  }
  function estadoCabecalho() {
    if (!cab) return;
    var y = window.scrollY || 0;
    cab.classList.toggle('rolado', y > 8);
    if (!medido) medirCabecalho();
    // com «reduzir movimento» as duas alturas são iguais: nada encolhe e o --p fica a 0
    var p = encolher ? Math.round(Math.min(1, Math.max(0, y / encolher)) * 1000) / 1000 : 0;
    if (p !== pAgora) { pAgora = p; cab.style.setProperty('--p', String(p)); }
  }
  function remedirCabecalho() { medido = false; estadoCabecalho(); }

  /* ——— as coisas aparecem quando chegam ao ecrã (19 dez; só a D as marca): data-r (cada uma por si), data-r-grelha
     (cada filho por si), data-r-fila (os filhos todos, um a um). A classe «revelar» vem do <head>, para nada piscar;
     sem IntersectionObserver, com menos movimento ou se este ficheiro tardar mais de 3 s, fica tudo à vista. As que
     chegam juntas aparecem por ordem (de cima para baixo, da esquerda para a direita), umas atrás das outras. ——— */
  window.mcRevela = true;
  var porRevelar = [], vigia = null;
  function revelar(el, atraso) { el.style.setProperty('--atraso', atraso + 'ms'); el.classList.add('visto'); }
  if (html.classList.contains('revelar')) {
    porRevelar = $$('[data-r], [data-r-grelha] > *, [data-r-fila]');
    if (menosMovimento || !('IntersectionObserver' in window) || !porRevelar.length) { html.classList.remove('revelar'); porRevelar = []; }
    else {
      $$('[data-r-fila]').forEach(function (f) { Array.prototype.forEach.call(f.children, function (c, i) { c.style.setProperty('--i', String(Math.min(i, 7))); }); });
      vigia = new IntersectionObserver(function (es) {
        es.filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { var ra = a.boundingClientRect, rb = b.boundingClientRect; return Math.abs(ra.top - rb.top) > 12 ? ra.top - rb.top : ra.left - rb.left; })
          .forEach(function (e, k) { revelar(e.target, Math.min(k, 6) * 90); vigia.unobserve(e.target); });
      }, { rootMargin: '0px 0px -10% 0px' });
      comCss(function () { porRevelar.forEach(function (el) { vigia.observe(el); }); });
    }
  }
  /* no fim da página (ou numa página que nem chega a rolar) o que ainda falta aparece já: a vigia só vê o que passa
     acima dos últimos 10% do ecrã. Só depois da primeira volta da vigia (900 ms): antes disso apareciam sem a ordem e,
     se a página ainda não se tivesse visto, sem a animação. */
  var fimLigado = false;
  function revelarNoFim() {
    if (!fimLigado || !porRevelar.length || window.scrollY + window.innerHeight < doc.documentElement.scrollHeight - 40) return;
    porRevelar.forEach(function (el) { if (!el.classList.contains('visto')) revelar(el, 0); });
    porRevelar = []; if (vigia) vigia.disconnect();
  }
  if (porRevelar.length) comCss(function () { setTimeout(function () { fimLigado = true; revelarNoFim(); }, 900); });

  /* ——— filas que deslizam (setas no computador; o dedo no telemóvel) ——— */
  $$('[data-fila]').forEach(function (fila) {
    var lista = $('[data-fila-lista]', fila), ant = $('[data-fila-ant]', fila), seg = $('[data-fila-seg]', fila);
    if (!lista) return;
    function passo() {
      var li = lista.querySelector('li'); if (!li) return lista.clientWidth * 0.85;
      var gap = parseFloat(getComputedStyle(lista).columnGap) || 0, w = li.getBoundingClientRect().width + gap;
      return Math.max(1, Math.floor((lista.clientWidth + gap) / w)) * w;
    }
    function atualizar() {
      var max = lista.scrollWidth - lista.clientWidth - 2;
      fila.classList.toggle('fila--sem-setas', max <= 0);
      if (ant) ant.disabled = lista.scrollLeft <= 2;
      if (seg) seg.disabled = lista.scrollLeft >= max;
    }
    if (ant) ant.addEventListener('click', function () { lista.scrollBy({ left: -passo(), behavior: menosMovimento ? 'auto' : 'smooth' }); });
    if (seg) seg.addEventListener('click', function () { lista.scrollBy({ left: passo(), behavior: menosMovimento ? 'auto' : 'smooth' }); });
    lista.addEventListener('scroll', atualizar, { passive: true });
    window.addEventListener('resize', atualizar);
    comCss(atualizar);
  });

  /* ——— filtro dos insufláveis (muda só a lista, a página fica onde está); ?tipo=agua vindo de outra página ——— */
  var filtrada = $('[data-filtrada]');
  if (filtrada) {
    var botoes = $$('[data-filtro]');
    var aplicar = function (f, guardar) {
      botoes.forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-filtro') === f)); });
      $$('[data-tipo]', filtrada).forEach(function (li) { li.hidden = !!f && li.getAttribute('data-tipo') !== f; });
      if (guardar && history.replaceState) history.replaceState(null, '', location.pathname + (f ? '?tipo=' + f : ''));
    };
    botoes.forEach(function (b) { b.addEventListener('click', function () { aplicar(b.getAttribute('data-filtro'), true); }); });
    var inicial = parametro('tipo');
    if (inicial && $('[data-filtro="' + inicial + '"]')) aplicar(inicial, false);
  }

  /* ——— o pedido de orçamento: escreve a mensagem e abre o WhatsApp (nada fica guardado no site) ——— */
  var form = $('[data-pedido]');
  if (form) {
    var numero = (form.getAttribute('action').match(/wa\.me\/(\d+)/) || [])[1];
    var marcar = function (valor) { var c = form.querySelector('input[name="atividade"][value="' + valor + '"]'); if (c) c.checked = true; };
    var ins = parametro('insuflavel');
    if (ins && form.insuflavel.querySelector('option[value="' + ins + '"]')) { form.insuflavel.value = ins; marcar('insuflaveis'); }
    var at = parametro('atividade'); if (at) marcar(at);
    form.insuflavel.addEventListener('change', function () { if (form.insuflavel.value) marcar('insuflaveis'); });
    var aviso = doc.createElement('p'); aviso.className = 'pedido__aviso'; aviso.setAttribute('role', 'alert'); aviso.hidden = true;
    var fim = form.querySelector('[class$="__fim"]'); if (fim) fim.prepend(aviso); else form.appendChild(aviso);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form[n].value || '').trim(); };
      var atividades = $$('input[name="atividade"]:checked', form).map(function (i) { return i.getAttribute('data-nome').toLowerCase(); });
      var insuflavel = form.insuflavel.value ? form.insuflavel.selectedOptions[0].textContent : '';
      if (!v('data') && !v('local') && !v('criancas') && !atividades.length && !insuflavel && !v('notas')) {
        aviso.textContent = 'Diga-nos pelo menos a data, o local ou quantas crianças.'; aviso.hidden = false;
        form.data.focus(); return;
      }
      aviso.hidden = true;
      var linhas = ['Olá! Gostava de pedir um orçamento à Mundo das Cores.'];
      if (v('data')) linhas.push('• Data: ' + v('data').split('-').reverse().join('/'));
      if (v('local')) linhas.push('• Local: ' + v('local'));
      if (v('criancas')) linhas.push('• Crianças: ' + v('criancas'));
      if (v('horas')) linhas.push('• Duração: ' + v('horas'));
      if (v('tema')) linhas.push('• Tema: ' + v('tema'));
      if (v('crianca')) linhas.push('• Nome da criança: ' + v('crianca'));
      if (atividades.length) linhas.push('• Atividades: ' + atividades.join(', '));
      if (insuflavel) linhas.push('• Insuflável: ' + insuflavel);
      if (v('notas')) linhas.push('• ' + v('notas'));
      if (v('nome')) linhas.push('O meu nome é ' + v('nome') + '.');
      var destino = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(linhas.join('\n'));
      var w = window.open(destino, '_blank', 'noopener');
      if (!w) location.href = destino;
    });
  }

  /* ——— o vídeo da capa: só depois do «load» (o poster é o que se vê primeiro), só a tocar quando está à vista,
     parado para quem pediu menos movimento ——— */
  function ligarVideos() {
    if (menosMovimento) return;
    $$('video[data-video]').forEach(function (v) {
      v.preload = 'auto';
      v.addEventListener('playing', function () { v.classList.add('a-tocar'); });
      var tocar = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) tocar(); else v.pause(); }); }).observe(v);
      } else tocar();
    });
  }
  if (doc.readyState === 'complete') setTimeout(ligarVideos, 150);
  else window.addEventListener('load', function () { setTimeout(ligarVideos, 150); });

  /* ——— fixos em baixo (a barrinha das propostas): saem quando a última linha do rodapé lhes chega ——— */
  var fixos = $$('[data-fixo]'), fimRodape = $('[data-rodape-fim]');
  function aoRolar() {
    estadoCabecalho();
    revelarNoFim();
    if (!fimRodape || !fixos.length) return;
    var r = fimRodape.getBoundingClientRect();
    fixos.forEach(function (f) {
      var baixo = parseFloat(getComputedStyle(f).bottom) || 0;
      var topoDescanso = window.innerHeight - f.offsetHeight - baixo;
      var fr = f.getBoundingClientRect();
      var tapa = r.top < topoDescanso + f.offsetHeight && r.bottom > topoDescanso && r.left < fr.right && r.right > fr.left;
      f.classList.toggle('no-fim', tapa);
    });
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', function () { medido = false; aoRolar(); });
  window.addEventListener('load', remedirCabecalho);
  var mqMenos = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mqMenos && mqMenos.addEventListener) mqMenos.addEventListener('change', remedirCabecalho);
  estadoCabecalho(); // só mede o CSS se ele já chegou: pode ser já
  comCss(function () {
    if ('ResizeObserver' in window) new ResizeObserver(aoRolar).observe(doc.body);
    aoRolar(); // também lê as medidas do cabeçalho, se ainda não as tinha
    /* as transições do cabeçalho (o fundo, a troca dos logótipos e o tamanho do logótipo) só ligam depois de a página
       se ver como está, já com o --p lido do CSS: aberta a meio, não encolhe à vista */
    if (cab && window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(function () { cab.classList.add('pronto'); }); });
  });
})();

/* ——— assinatura-r-digital 1.3.1: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã, mas não a lê enquanto a página ressalta no fim: por isso a cor entra mal o rodapé lá chega, numa tira de 12 px, e já está certa quando
   a faixa aparece. Por baixo da faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Noutros programas do iPhone, sem essa zona, a tira só
   entra quando a faixa a tapa. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, faixa = document.querySelector('.assinatura-rd'), rodape, cedo, tira, cauda, fechada = false, posta = false, pressa = 0, toques, dedo, onde = 0, quando = 0, impulso = 0, largou = 0, calma;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(rodape, 'assinatura-rd-rodape'); diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  cedo = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor da faixa tal como se vê: o véu dela por cima do que tiver atrás
  function cor() {
    var soma = [0, 0, 0], falta = 1, e, c, n, k, i;
    for (e = faixa; falta > .001; e = e && e.parentElement) {
      c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)';
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // entra na página e sai dela (display), e não só da vista: o Safari só torna a ler quando uma peça fixa entra ou sai
  function por(c) { tira.style.backgroundColor = c; tira.style.display = c ? 'block' : 'none'; }
  function ver() {
    // a faixa tem de fechar a página, de lado a lado. No Safari a tira entra já com 48 px de rodapé: com menos, via-se por baixo dos cantos redondos
    var f = faixa.getBoundingClientRect(), chao = rodape.getBoundingClientRect().top, c,
      fecha = f.bottom + scrollY >= html.scrollHeight - 1 && f.width >= html.clientWidth - 1,
      quer = fecha && (posta && pressa > 0 || (cedo ? chao - pressa * 120 : f.top) <= innerHeight - (cedo ? 48 : 12) + .5); // depois de entrar, fica enquanto a página descer: há notícias mal medidas, e a cor piscava
    if (fecha === fechada && quer === posta) return;
    c = fecha ? cor() : '';
    cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    if (quer !== posta) {
      html.classList.toggle('assinatura-rd-rodape', quer || chao < innerHeight); // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      por(quer ? c : '');
    }
    fechada = fecha; posta = quer;
  }
  function peca(nome) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); return faixa.appendChild(e); }
  tira = peca('tira'); cauda = peca('cauda'); por(''); cauda.style.display = 'none';
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Enquanto encolhe a barra dele, o Safari só diz por onde vai a página de 100 em 100 ms. Num rodapé curto, com um impulso forte, a primeira notícia já
  // vinha do ressalto, tarde demais para ele ler. Por isso conta-se com a pressa do dedo, em px por ms: se o rodapé lá chega antes da notícia seguinte,
  // a cor entra já. Se afinal a página parar antes, sai. Logo depois de levantar o dedo vale a pressa dele: as primeiras notícias ainda vêm atrasadas
  function corre(v) { pressa = Math.max(0, Math.min(v, 12)); ver(); clearTimeout(calma); calma = setTimeout(function () { pressa = 0; if (!toques) dedo = false; ver(); }, 200); }
  addEventListener('scroll', function () {
    var t = performance.now(), v = (scrollY - onde) / Math.max(16, Math.min(t - quando, 100));
    onde = scrollY; quando = t;
    if (dedo && v) corre(t - largou < 200 ? Math.max(v, impulso) : v); else ver();
  }, { passive: true });
  if (cedo) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var a;
      if (i < 1) { toques = []; dedo = true; impulso = 0; }
      if (i < 2) { toques = (toques || []).concat([[e.timeStamp, e.touches[0].screenY]]).slice(-4); return; }
      a = toques; toques = null; largou = performance.now();
      if (i < 3 && a && a[1]) impulso = (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]);
      dedo = impulso > .3; // um toque num link não é impulso: o salto que se segue é da própria página
      if (dedo) corre(impulso);
    }, { passive: true });
  });
  // acabou de sair o que estava fixo por cima (a barra de compra, o aviso dos cookies): a tira torna a entrar, para o Safari a ler
  addEventListener('transitionend', function (e) {
    if (posta && e.target.nodeType === 1 && getComputedStyle(e.target).position === 'fixed') { por(''); tira.getBoundingClientRect(); por(cor()); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */
