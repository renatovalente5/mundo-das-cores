// Proposta A «Borboleta»: calma e branca, ao jeito da Apple. Cabeçalho numa cápsula branca a flutuar (a borboleta e
// as letras do logótipo, nas cores dele), a capa com o vídeo a ecrã inteiro e o título em baixo à esquerda, e por
// baixo filas que deslizam, cartões de cantos redondos e as quatro cores das asas só em fundos suaves.
// Letra: Outfit (títulos e texto).
import { livroReclamacoes, notaChamada } from '../legal-comum/index.mjs';
import { ANO, MARCA, SERVICOS, GRUPOS, EVENTOS, MODELOS, TIPOS, TESTEMUNHOS, esc, url, icone, foto, videoCapa, marcaImg, waUrl, WA_GERAL, telHref, telLegivel, FORA } from './util.mjs';
import { PAGINAS, FACTOS, MENU, CANAIS, canalHtml, identificacaoLinha, formOrcamento, ERRO, zonaTexto } from './conteudo.mjs';
import { paginas } from './paginas.mjs';

const atual = (pg, id) => (pg.id === id ? ' aria-current="page"' : '');
const CORES = ['salmao', 'aqua', 'rosa', 'pessego'];

function cabecalho(pg) {
  const links = MENU().map((l) => `<a href="${l.href}"${atual(pg, l.id)}>${esc(l.t)}</a>`).join('');
  return `<header class="topo${pg.inicio ? ' topo--capa' : ''}" data-cabecalho>
  <div class="topo__capsula">
    <a class="topo__marca" href="${url('/')}" aria-label="${esc(MARCA.nome)} — início">${marcaImg('simbolo', { classe: 'topo__simbolo', altura: 40 })}${marcaImg('palavra', { classe: 'topo__palavra', altura: 24 })}</a>
    <nav class="topo__nav" aria-label="Principal">${links}</nav>
    <a class="botao botao--pequeno topo__pedir" href="${url('/orcamento/')}"${atual(pg, 'orcamento')}>Pedir orçamento</a>
    <button class="topo__menu" type="button" data-menu-botao aria-expanded="false" aria-controls="menu">${icone('menu', 'icone i-abrir')}${icone('fechar', 'icone i-fechar')}<span class="sr i-abrir">Abrir o menu</span><span class="sr i-fechar">Fechar o menu</span></button>
  </div>
  <div class="menu" id="menu" data-menu hidden>
    <nav class="menu__nav" aria-label="Menu">${MENU().map((l) => `<a href="${l.href}"${atual(pg, l.id)}>${esc(l.t)}</a>`).join('')}</nav>
    <a class="botao menu__pedir" href="${url('/orcamento/')}">Pedir orçamento</a>
    <div class="menu__contactos"><a href="${waUrl(WA_GERAL)}" ${FORA}>${icone('whatsapp')}<span>WhatsApp</span></a><span class="menu__tel"><a href="${telHref()}">${icone('telefone')}<span>${esc(telLegivel())}</span></a><small>${esc(notaChamada(MARCA.telefone))}</small></span></div>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  <div class="rodape__in">
    <div class="rodape__marca">
      <a href="${url('/')}" aria-label="${esc(MARCA.nome)} — início">${marcaImg('logotipo', { classe: 'rodape__logo', altura: 96 })}</a>
      <p>${esc(MARCA.frase)}</p>
    </div>
    <nav class="rodape__col" aria-labelledby="r-site"><h2 id="r-site">Site</h2>
      <ul>${MENU().map((l) => `<li><a href="${l.href}">${esc(l.t)}</a></li>`).join('')}</ul>
    </nav>
    <nav class="rodape__col" aria-labelledby="r-falar"><h2 id="r-falar">Falar connosco</h2>
      <ul><li><a href="${url('/orcamento/')}">Pedir orçamento</a></li><li><a href="${waUrl(WA_GERAL)}" ${FORA}>WhatsApp</a></li><li><a href="${telHref()}">${esc(telLegivel())}</a><small>${esc(notaChamada(MARCA.telefone))}</small></li></ul>
    </nav>
  </div>
  <div class="rodape__base" data-rodape-fim>
    <span class="rodape__copy">© ${ANO} ${esc(MARCA.nome)}</span>
    <span class="rodape__legais"><a href="${url('/termos/')}">Termos</a><a href="${url('/privacidade/')}">Privacidade</a>${livroReclamacoes()}</span>
  </div>
</footer>`;
}

const setas = () => `<div class="setas"><button type="button" data-fila-ant aria-label="Anteriores">${icone('setaEsq')}</button><button type="button" data-fila-seg aria-label="Seguintes">${icone('seta')}</button></div>`;

const cartaoServico = (s) => `<li class="servico"><a href="${url(s.destino)}">
  <span class="servico__foto">${foto(s.foto, { classe: 'recorte', tamanhos: '(min-width: 1100px) 300px, (min-width: 700px) 36vw, 72vw' })}</span>
  <span class="servico__nome">${esc(s.nome)}</span><span class="servico__frase">${esc(s.frase)}</span>
</a></li>`;

const cartaoModelo = (m, { frase = true } = {}) => `<li class="modelo" data-tipo="${m.tipo}"><a href="${url(`/orcamento/?insuflavel=${m.id}`)}">
  <span class="modelo__foto">${foto(m.foto, { classe: 'recorte', tamanhos: '(min-width: 1100px) 360px, (min-width: 700px) 45vw, 80vw' })}</span>
  <span class="modelo__texto"><span class="modelo__nome">${esc(m.nome)}</span>${frase ? `<span class="modelo__frase">${esc(m.frase)}</span>` : ''}</span>
</a></li>`;

const citacao = (t, i) => `<li class="citacao citacao--${CORES[i % 4]}"><figure>${icone('aspas', 'citacao__aspas')}<blockquote><p>${esc(t.texto)}</p></blockquote><figcaption>${esc(t.nome)}</figcaption></figure></li>`;

const convite = ({ zona = false } = {}) => `<section class="convite" aria-labelledby="t-convite">
  ${marcaImg('simbolo', { classe: 'convite__simbolo', altura: 72 })}
  <h2 id="t-convite">Vamos marcar a festa?</h2>
  <p>Diga-nos a data, o local e quantas crianças.</p>
  <div class="acoes"><a class="botao" href="${url('/orcamento/')}">Pedir orçamento</a><a class="botao botao--claro" href="${waUrl(WA_GERAL)}" ${FORA}>${icone('whatsapp')}<span>WhatsApp</span></a></div>
  ${zona ? `<p class="convite__zona">${icone('local')}<span>Vamos a ${esc(zonaTexto())}.</span></p>` : ''}
</section>`;

function inicio() {
  return `<section class="capa" aria-labelledby="capa-titulo">
  <div class="capa__fundo">${videoCapa()}</div>
  <div class="capa__in">
    <p class="capa__sobre">Animação infantil · ${esc(MARCA.localidade)}</p>
    <h1 class="capa__titulo" id="capa-titulo">Festas cheias de cor e de sorrisos.</h1>
    <p class="capa__frase">Pinturas faciais, balões, insufláveis e ateliers para festas, escolas e eventos.</p>
    <div class="acoes"><a class="botao botao--branco" href="${url('/orcamento/')}">Pedir orçamento</a><a class="botao botao--vidro" href="${url('/animacao/')}">Ver a animação</a></div>
  </div>
</section>
<section class="seccao" aria-labelledby="t-servicos">
  <div class="fila" data-fila>
    <div class="seccao__cab"><h2 id="t-servicos">O que fazemos</h2>${setas()}</div>
    <ul class="fila__lista servicos" data-fila-lista>${SERVICOS.filter((s) => s.destino !== '/insuflaveis/').map(cartaoServico).join('')}</ul>
  </div>
</section>
<section class="seccao" aria-labelledby="t-insuflaveis">
  <div class="painel painel--aqua">
    <div class="painel__texto">
      <h2 id="t-insuflaveis">Insufláveis</h2>
      <p>Com a nossa animação ou alugados à parte.</p>
      <a class="ligacao" href="${url('/insuflaveis/')}">Ver os ${MODELOS.length} insufláveis ${icone('seta')}</a>
    </div>
    <div class="fila painel__fila" data-fila>
      <ul class="fila__lista modelos" data-fila-lista>${MODELOS.slice(0, 6).map((m) => cartaoModelo(m, { frase: false })).join('')}</ul>
      ${setas()}
    </div>
  </div>
</section>
<section class="seccao" aria-labelledby="t-dizem">
  <div class="fila" data-fila>
    <div class="seccao__cab"><h2 id="t-dizem">O que dizem de nós</h2>${setas()}</div>
    <ul class="fila__lista citacoes" data-fila-lista>${TESTEMUNHOS.slice(0, 4).map(citacao).join('')}</ul>
  </div>
</section>
${convite({ zona: true })}`;
}

const cabPagina = (p, extra = '') => `<header class="pagina__cab">
  <h1>${esc(p.titulo)}</h1>
  <p>${esc(p.frase)}</p>${extra}
</header>`;

function animacao() {
  const saltos = `<nav class="saltos" aria-label="Nesta página">${GRUPOS.map((g) => `<a href="#${g.id}">${esc(g.nome)}</a>`).join('')}<a href="#eventos">Eventos</a></nav>`;
  const bloco = (g, i) => `<section class="grupo${i % 2 ? ' grupo--inverso' : ''}" id="${g.id}" aria-labelledby="t-${g.id}">
  <div class="grupo__foto grupo__foto--${CORES[i % 4]}">${foto(g.fotos[0], { classe: 'recorte', tamanhos: '(min-width: 900px) 520px, 92vw' })}</div>
  <div class="grupo__texto">
    <h2 id="t-${g.id}">${esc(g.nome)}</h2>
    <p>${esc(g.frase)}</p>
    <ul class="lista-certa">${g.itens.map((x) => `<li>${icone('certo')}<span>${x === 'Insufláveis' ? `<a href="${url('/insuflaveis/')}">Insufláveis</a>` : esc(x)}</span></li>`).join('')}</ul>
  </div>
</section>`;
  return `<div class="pagina">
  ${cabPagina(PAGINAS.animacao)}
  ${saltos}
  ${GRUPOS.map(bloco).join('\n')}
  ${bloco({ id: 'eventos', nome: EVENTOS.nome, frase: EVENTOS.frase, fotos: EVENTOS.fotos, itens: ['Feiras e festas da terra', 'Escolas e associações de pais', 'Batizados e casamentos'] }, GRUPOS.length)}
</div>
${convite()}`;
}

function insuflaveis() {
  const filtros = [['', 'Todos'], ...TIPOS.map((t) => [t.id, t.nome])].map(([id, n], i) => `<button type="button" data-filtro="${id}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('');
  return `<div class="pagina">
  ${cabPagina(PAGINAS.insuflaveis)}
  <div class="filtros" role="group" aria-label="Mostrar">${filtros}</div>
  <ul class="grelha modelos" data-filtrada>${MODELOS.map((m) => cartaoModelo(m)).join('')}</ul>
  <p class="nota-pagina">Toque num insuflável para pedir o orçamento com ele já escolhido.</p>
</div>
${convite()}`;
}

function sobre() {
  return `<div class="pagina">
  ${cabPagina(PAGINAS.sobre)}
  <div class="sobre">
    <div class="sobre__foto">${foto('rosto-tigres', { classe: 'recorte', tamanhos: '(min-width: 900px) 480px, 92vw' })}</div>
    <div class="sobre__texto">
      <p class="sobre__lead">Arrancamos sorrisos dos mais verdadeiros e bonitos.</p>
      <ul class="factos">${FACTOS.map((f) => `<li><strong>${esc(f.t)}</strong><span>${esc(f.d)}</span></li>`).join('')}</ul>
    </div>
  </div>
  <section class="seccao seccao--dentro" aria-labelledby="t-dizem">
    <h2 id="t-dizem">O que dizem de nós</h2>
    <ul class="grelha citacoes">${TESTEMUNHOS.map(citacao).join('')}</ul>
  </section>
</div>
${convite()}`;
}

const orcamento = () => `<div class="pagina pagina--estreita">
  ${cabPagina(PAGINAS.orcamento)}
  <div class="pedido-caixa">${formOrcamento()}</div>
  <p class="nota-pagina">Prefere falar? <a href="${telHref()}">${esc(telLegivel())}</a> (${esc(notaChamada(MARCA.telefone).toLowerCase())}) ou <a href="${waUrl(WA_GERAL)}" ${FORA}>WhatsApp</a>.</p>
</div>`;

const contactos = () => `<div class="pagina pagina--estreita">
  ${cabPagina(PAGINAS.contactos)}
  <div class="canais">${CANAIS().map((c) => canalHtml(c, 'canal')).join('')}</div>
  <p class="contactos__zona">${icone('local')}<span>Vamos a ${esc(zonaTexto())}.</span></p>
  ${identificacaoLinha()}
</div>`;

const legal = (doc) => `<div class="pagina pagina--estreita">
  ${cabPagina(doc)}
  <div class="texto">${doc.html()}</div>
</div>`;

const erro = () => `<div class="pagina pagina--estreita pagina--erro">
  ${cabPagina(ERRO)}
  <div class="acoes"><a class="botao" href="${url('/')}">Início</a><a class="botao botao--claro" href="${url('/animacao/')}">Ver a animação</a></div>
</div>`;

export const variante = {
  nome: 'Borboleta',
  tema: '#ffffff',
  fontes: ['outfit.woff2'],
  cabecalho,
  rodape,
  paginas: () => paginas({ inicio, animacao, insuflaveis, sobre, orcamento, contactos, legal, erro }),
};
