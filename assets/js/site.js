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

/* ——— assinatura-r-digital 1.5.0: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari vê-se a página até ao fundo do ecrã; por baixo do fim dela, só a cor de fundo da página: a faixa parecia cortada.
   Ao chegar devagar, o fundo da página passa a ser o da faixa, e a cor de sempre fica por cima dele, numa imagem lisa: à vista não muda nada, e por baixo
   da faixa a cor segue. Mas o Safari mostra o fundo em tudo o que ainda não pintou, e mudá-lo obriga-o a pintar tudo: num impulso, o ecrã ficava escuro 0,1 s.
   Por isso, num impulso até ao fim, e com a página parada nele, a cor vem de uma tira fixa de 12 px, que o Safari estica até ao fundo do ecrã.
   Nos outros programas do iPhone, e com ele deitado, em que os lados também mostram o fundo, há só a tira, que entra quando a faixa a tapa. Por baixo da
   faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, body = document.body, faixa = document.querySelector('.assinatura-rd'), rodape, safari, tira, cauda, cimo, pagina = '', escrito, fechada = false, posta = false, dentro = false,
    suja = false, olhou = -1e3, prazo = 0, vez, desce = false, calmo = true, pressa = 0, sobe = 0, toques, andou, dedo, passos = [[0, 0]], seguidas = 0, impulso = 0, partida = 0, tocou = 0, entrada = 0, vem, calma,
    capa, menu, corDoMenu, atento, quadro, espera;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return diz(rodape, 'assinatura-rd-rodape'); // no iPhone é o ver() que a põe
  safari = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor de um elemento tal como se vê: o véu dele por cima do que tiver atrás
  function cor(e) {
    var soma = [0, 0, 0], falta = 1, c, n, k, i;
    for (; falta > .001; e = e && e.parentElement) {
      c = e === body && pagina || (e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)');
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // o que está preso a uma altura do ecrã, de lado a lado: é a meio dela que o Safari lê
  function largo(e) { return e.offsetWidth >= innerWidth * .9; }
  function preso(e) { return largo(e) && /fixed|sticky/.test(getComputedStyle(e).position); }
  function presoEm(y) { for (var e = document.elementFromPoint(innerWidth / 2, y); e; e = e.parentElement) if (e !== tira && preso(e)) return e; }
  // A faixa da hora é ele que a pinta, com a cor do que estiver preso no cimo. Mas se essa cor for meio transparente, ou se houver desfoque, entra nela a do
  // fundo da página: enquanto essa for a da faixa, uma peça que não se vê, por cima do cabeçalho, dá-lhe a cor que lá estava. Por baixo de um menu aberto, não.
  // Num cabeçalho sem cor nenhuma ele não a pinta (vê-se a página a passar), e a peça não entra
  function doCimo() {
    var e = document.elementFromPoint(innerWidth / 2, 4), z = 'auto', turva, c, s;
    if (!presoEm(4)) e = [].find.call(document.querySelectorAll('header'), function (h) { var r = h.getBoundingClientRect(); return preso(h) && r.top < 4 && r.bottom > 4; }); // não se deixa tocar
    for (;; e = e.parentElement) {
      if (!e || e === body) return;
      s = getComputedStyle(e);
      if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') turva = true;
      else if (!c && largo(e) && !/, 0\)$/.test(s.backgroundColor)) c = e;
      if ((turva || c) && preso(e)) break;
    }
    if (!turva && /^rgb\(/.test(getComputedStyle(c).backgroundColor)) return;
    cimo.style.backgroundColor = cor(turva ? body : c);
    for (; e; e = e.parentElement) if ((s = getComputedStyle(e).zIndex) !== 'auto') z = s;
    cimo.style.zIndex = z; cimo.style.display = 'block';
  }
  // Por baixo do fim da página o Safari mostra a cor do <body> por cima da do <html>, e às imagens não liga: por isso a cor de sempre passa a imagem, no
  // <html>, que fica atrás de tudo
  function fundo(c) {
    var i = getComputedStyle(html).backgroundImage, d = c && cor(body), h = html.style, b = body.style;
    if (!c === !pagina || c && !d) return;
    cimo.style.display = 'none';
    if (c) { doCimo(); escrito = [h.backgroundColor, h.backgroundImage, b.backgroundColor]; }
    pagina = d;
    h.backgroundColor = c || escrito[0]; b.backgroundColor = c ? 'transparent' : escrito[2];
    h.backgroundImage = c ? (i === 'none' ? '' : i + ', ') + 'linear-gradient(' + d + ', ' + d + ')' : escrito[1];
  }
  // A tira entra na página e sai dela (display), e não só da vista: o Safari só torna a ler o que está fixo na borda de baixo quando uma peça fixa entra ou sai
  function por(c) {
    tira.style.display = 'none';
    if (!c) return;
    tira.getBoundingClientRect(); tira.style.backgroundColor = c; tira.style.display = 'block';
  }
  function presa() { return !!presoEm(innerHeight - 4); }
  // Uma barra de compra ou um aviso que saem a deslizar continuam a existir, e o Safari guardava a cor deles por trás da barra dele. Com o sítio livre, e fora
  // do ressalto (onde não lê), a tira entra um instante com a cor do que lá está a passar e sai: ele larga a cor, e torna a ver-se a página. Se ela for a
  // caminho do fim num impulso, espera: a tira vai entrar para ficar, e faz o mesmo
  function larga() {
    cancelAnimationFrame(vez); if (!posta) por(''); prazo = performance.now() + 2000;
    vez = requestAnimationFrame(function tenta() {
      if (!dentro || posta) return;
      if (presa() || pressa > 4 && entrada < 1 / 0 || scrollY > html.scrollHeight - innerHeight + .5) { if (performance.now() < prazo) vez = requestAnimationFrame(tenta); return; }
      por(cor([faixa, rodape].filter(function (e) { return e.getBoundingClientRect().top < innerHeight + 30; })[0] || body));
      vez = requestAnimationFrame(function () { if (posta) return; por(''); suja = presa(); if (suja) vez = requestAnimationFrame(tenta); });
    });
  }
  // De pé, no Safari, de onde vem a cor: 1 do fundo da página, 2 da tira, 0 de lado nenhum. Até 4 px por ms é o fundo, que só muda com o rodapé a entrar (ou
  // um pouco antes, se ele for baixo): o que aparece por pintar enquanto o Safari pinta tudo outra vez já é o rodapé, e não a página clara
  function sitio(falta, vista, ressalta) {
    var ja = posta ? 2 : pagina ? 1 : 0, livre = scrollY > 0 || !scrollY && (calmo || desce); // em cima, ao puxar a página para baixo, também se vê o fundo
    if (ressalta) return ja || 1; // aqui o Safari não lê a tira: não se troca nada
    if (calmo) return falta > 160 ? 0 : falta > 1 && livre ? 1 : 2;
    if (desce) return ja || (pressa > 4 ? performance.now() > entrada ? 2 : 0 : vista || falta < pressa * 150 + 130 ? 1 : 0);
    // a subir devagar, já é o fundo; num impulso, é a tira até o fim da página sair de trás da barra
    return !ja || falta > 160 ? 0 : livre && sobe < (posta ? .5 : 2) ? 1 : falta < 120 ? 2 : 0;
  }
  function ver() {
    var f = faixa.getBoundingClientRect(), topo = rodape.getBoundingClientRect().top, alto = html.scrollHeight, dePe = safari && innerHeight > innerWidth, t = performance.now(), tapada = f.top <= innerHeight - 11.5, c,
      fecha = f.bottom + scrollY >= alto - 1 && f.width >= html.clientWidth - 1, // a faixa tem de fechar a página, de lado a lado
      lugar = !fecha ? 0 : dePe ? sitio(f.bottom - innerHeight, topo - pressa * 40 < innerHeight, scrollY > alto - innerHeight + .5) : tapada ? 2 : 0, quer = lugar > 1,
      entra = dePe && quer || topo - pressa * 120 < innerHeight && (dentro || !dePe || pressa <= 4 || entrada === 1 / 0); // com a tira a caminho, é quando ela entrar
    if (safari && !suja && (entra !== dentro || t - olhou > 250)) { olhou = t; suja = presa(); }
    if (entra !== dentro) { // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      html.classList.toggle('assinatura-rd-rodape', dentro = entra);
      if (suja && entra) larga();
    }
    c = fecha ? cor(faixa) : '';
    fundo(lugar === 1 ? c : '');
    if (fecha !== fechada || quer !== posta) { cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; } // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    fechada = fecha;
    if (quer === posta) return;
    posta = quer; por(quer ? c : '');
    if (safari && !quer) { suja = presa(); if (suja && dentro) larga(); }
  }
  function peca(nome, onde) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); e.style.display = 'none'; return onde.appendChild(e); }
  tira = peca('tira', faixa); cauda = peca('cauda', faixa); cimo = peca('cimo', body);
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Num impulso forte, o Safari só diz por onde vai a página de 100 em 100 ms, ou menos vezes ainda: a primeira notícia já vinha do fim. Por isso conta-se com a
  // pressa e faz-se a conta às horas: um impulso a tantos px por ms ainda anda 499 vezes isso, sempre a abrandar. A tira entra com o rodapé, mas nunca mais de
  // 0,2 s nem menos de 0,11 s antes de a página chegar ao fim. Se afinal ela parar antes, volta tudo atrás; acabado de largar o dedo espera-se mais, que com o
  // telemóvel ocupado ela pode demorar a mexer-se
  function corre(v, largou) {
    var t = performance.now(), x, fim;
    function hora(d) { return d <= 0 ? t : d < x ? t + Math.log(x / (x - d)) * 499 : 1 / 0; } // a que horas já terá andado d px
    calmo = false; pressa = Math.max(0, Math.min(v, 12)); sobe = Math.max(0, -v); x = pressa * 499; fim = hora(faixa.getBoundingClientRect().bottom - innerHeight);
    entrada = Math.max(fim - 200, Math.min(fim - 110, hora(rodape.getBoundingClientRect().top - innerHeight)));
    ver(); clearTimeout(vem); clearTimeout(calma);
    if (entrada > t && entrada < t + 300) vem = setTimeout(ver, entrada - t + 5); // mais do que isto sem notícias é a página que ainda não arrancou
    calma = setTimeout(function () { clearTimeout(vem); calmo = true; pressa = sobe = 0; ver(); }, Math.abs(v) > 1 ? largou ? 1000 : 400 : 200);
  }
  // Sem dedo há pouco tempo, é a própria página que anda: ao deslizar, com um link do menu, avisa a cada desenho; um salto de uma vez só não tem pressa.
  // A pressa mede-se em 60 ms, ou na última notícia se vier de mais longe: entre duas seguidas, um atraso do telemóvel fazia-a parecer metade, ou o dobro.
  // Depois de um impulso do dedo há uma conta mais segura, que não depende das horas: por cada 499 px andados perdeu 1 px por ms. Vale a maior das duas
  addEventListener('scroll', function () {
    var t = performance.now(), u = passos[passos.length - 1], d = scrollY - u[1], w = impulso - (scrollY - partida) / 499, a, v;
    passos = passos.filter(function (x) { return x === u || t - x[0] < 60 && (u[1] - x[1]) * d > 0; }).concat([[t, scrollY]]);
    a = passos[0]; v = (scrollY - a[1]) / Math.max(16, Math.min(t - a[0], calmo ? 100 : 400)); // parada, não se sabe quando arrancou
    if (d && !toques && u[1] >= 0 && u[1] <= html.scrollHeight - innerHeight) desce = d > 0; // o regresso de um ressalto não conta
    if (!toques && t - Math.max(u[0], tocou) > 1500) dedo = false;
    seguidas = t - u[0] < 40 ? seguidas + 1 : 0;
    if (d && (dedo || seguidas > 1)) corre(w * impulso > 0 && w / v > 1 ? w : v); else ver();
  }, { passive: true });
  if (safari) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var y = i < 2 ? e.touches[0].clientY : 0, d, a; // o clientY, que é a posição do dedo no ecrã: o pageY e o screenY andam com a página
      if (i < 1) { toques = []; andou = false; dedo = true; impulso = 0; }
      if (i < 2) {
        toques = (toques || []).concat([[e.timeStamp, y]]).slice(-6); d = toques[0][1] - y;
        if (Math.abs(d) <= 10) return; // um dedo a tremer
        andou = true; desce = d > 0;
      }
      a = (toques || []).filter(function (x) { return e.timeStamp - x[0] < 100; }); if (i > 1) toques = null; tocou = performance.now(); partida = scrollY;
      dedo = i < 2 || i < 3 && andou; // um toque num link não é impulso: o salto que se segue é da própria página
      impulso = dedo && a[1] ? (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]) : 0;
      if (andou) corre(impulso, i > 1);
    }, { passive: true });
  });
  // Um menu que vai de cima a baixo do ecrã fica com a cor que o Safari já tiver para a borda de baixo, em vez de lhe dar a dele: aberto no fim da página, ficava
  // por baixo dele uma barra da cor da faixa. E se só mudar de sítio ou de opacidade, sem entrar na página nem sair dela, o Safari nem torna a ler. Por isso,
  // depois de cada toque olha-se para a borda e, no desenho em que o menu lá chega, entra por cima dele uma peça da cor dele, que não se vê nem se deixa tocar:
  // a essa o Safari lê-a sempre. Quando o menu já não se vê, a peça sai, e ele torna a ler o que lá estava.
  // O visto() diz se um menu chega à borda, a meio dela, e se tem mais do que tanto de opacidade. O elementFromPoint não chega para isso: num <dialog>, também dá
  // com o véu que ele põe à volta, e não dá com um menu que, ao fechar, já não se deixa tocar
  function visto(e, tanto) {
    var r = e.getBoundingClientRect(), s = getComputedStyle(e), x = innerWidth / 2, y = innerHeight - 4;
    if (r.left > x || r.right < x || r.top > y || r.bottom < y || s.visibility !== 'visible') return;
    if (s.clipPath !== 'none' && s.pointerEvents !== 'none' && !e.contains(document.elementFromPoint(x, y))) return; // um que se feche em círculo larga a borda antes de sair
    for (y = 1; e; e = e.parentElement) y *= getComputedStyle(e).opacity;
    return y > tanto;
  }
  function alto(e) { return e.offsetHeight > innerHeight * .8; }
  function tapa() {
    for (var e = document.elementFromPoint(innerWidth / 2, innerHeight - 4), c, s; e; e = e.parentElement) {
      s = getComputedStyle(e);
      if (!c && e.offsetWidth > innerWidth / 2 && /^rgb\(|^color\([^/]+$|[,/] 0?\.9\d*\)$/.test(s.backgroundColor)) c = e; // um véu, que deixa ver a página, não conta
      // preso ao ecrã, ou pendurado de um cabeçalho que o está; uma secção que pare a meio da página (sticky, da altura do ecrã) não é um menu
      if (c && (s.position === 'fixed' || s.position === 'sticky' && !alto(e) && alto(c))) return (alto(e) || alto(c)) && visto(c, .5) && { menu: c, cor: cor(c) };
    }
  }
  // Por cima de um <dialog> só fica o que está dentro dele (um popover também ficaria, mas o Safari não o lê). O estilo vai aqui, para o do menu não lhe chegar
  function cobre(c) {
    corDoMenu = c;
    if (capa) capa.remove();
    if (!c) return;
    capa = peca('capa', menu.closest('dialog') || body);
    capa.style.cssText = ['all:initial', 'position:fixed', 'inset:auto 0 0', 'z-index:2147483647', 'height:12px', 'pointer-events:none', '-webkit-background-clip:text', 'background-clip:text', 'background-color:' + c, ''].join('!important;');
  }
  function olha() {
    var t = tapa();
    if (t && t.cor) { if (t.menu !== menu || t.cor !== corDoMenu) { menu = t.menu; cobre(t.cor); } } else if (menu && !visto(menu, .05)) { menu = null; cobre(''); }
    clearTimeout(espera); cancelAnimationFrame(quadro);
    if (performance.now() < atento) quadro = requestAnimationFrame(olha); else if (menu) espera = setTimeout(olha, 150); // com ele aberto, para o caso de se fechar sem um toque
  }
  if (safari) addEventListener('click', function () { atento = performance.now() + 1500; cancelAnimationFrame(quadro); quadro = requestAnimationFrame(olha); }, true);
  // acabou de sair o que estava fixo por cima: o Safari tem de tornar a ler
  addEventListener('transitionend', function (e) {
    var q = e.target;
    if (q.nodeType !== 1 || getComputedStyle(q).position !== 'fixed') return;
    if (posta) por(cor(faixa));
    else if (safari && q.offsetWidth >= innerWidth * .9 && q.getBoundingClientRect().top > innerHeight / 2) { suja = true; larga(); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */
