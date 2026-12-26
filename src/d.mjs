// Proposta D «Mistura»: a mistura da A com a B que a marca pediu (16 dez 2026): «gostei do a já ter a informação junta
// mas também gostei da forma que está organizado o b e da maneira prática que está para pedir orçamento».
// Da B: o aspeto, a organização e o pedido de orçamento à mão (o WhatsApp no cabeçalho do telemóvel, os dois botões na
// capa, o pack festa, os insufláveis que abrem o pedido já com o escolhido, o convite no fim de cada página).
// Da A: a informação junta — na capa, o que fazem numa frase; cada serviço com a sua frase; no convite do início, as
// terras onde vão; no rodapé, o menu do site (sem a frase da B, que já está na capa).
// Ainda a 16 dez, a marca: a página das mascotes como a dos insufláveis (só as fotografias: os nomes das personagens
// não se escrevem em lado nenhum, nem aqui), o vídeo da capa só com pinturas e as pinturas em destaque («O nosso foco
// grande são as pinturas coloridas. Quero dar sempre destaque a elas»): logo a seguir à capa.
// A 19 dez, o Renato: mais animado. O que aparece quando se desce leva data-r (sobe), data-r-grelha (cada filho sobe) ou
// data-r-fila (os filhos crescem um a um); o logótipo fica maior no topo e encolhe ao descer (no d.css).
// Letras: Fredoka (títulos) e Nunito (texto).
import { livroReclamacoes } from '../legal-comum/index.mjs';
import { notaChamada } from '../legal-comum/index.mjs';
import { ANO, MARCA, SERVICOS, GRUPOS, EVENTOS, MODELOS, TIPOS, TESTEMUNHOS, esc, url, icone, foto, videoCapa, marcaImg, waUrl, WA_GERAL, telHref, telLegivel, FORA, grupo } from './util.mjs';
import { PAGINAS, FACTOS, MENU, CANAIS, identificacaoLinha, formOrcamento, ERRO, zonaTexto } from './conteudo.mjs';
import { paginas } from './paginas.mjs';
import { assinatura } from './assinatura-r-digital.mjs';

const atual = (pg, id) => (pg.id === id ? ' aria-current="page"' : '');
const PERTO = FACTOS.find((f) => f.t === 'Perto de si').d; // «Vila do Conde, Póvoa de Varzim, Porto e arredores.» (a lista inteira está nos Contactos)
const CORES = ['rosa', 'aqua', 'pessego', 'salmao'];
const cor = (i) => CORES[i % CORES.length];
/** O menu da D: o das outras, com as mascotes a seguir aos insufláveis. */
const menuD = () => MENU().flatMap((l) => (l.id === 'insuflaveis' ? [l, { id: 'mascotes', t: 'Mascotes', href: url('/mascotes/') }] : [l]));
/** Os círculos do início: sem as pinturas (têm a secção delas logo a seguir à capa) e com as mascotes. */
const SERVICOS_D = SERVICOS.filter((s) => s.id !== 'pinturas').flatMap((s) => {
  if (s.id === 'insuflaveis') return [s, { id: 'mascotes', nome: 'Mascotes', frase: 'Para dançar, brincar e dar abraços.', foto: 'mascote-2', destino: '/mascotes/' }];
  if (s.id === 'extras') return [{ ...s, frase: 'E ainda decoração e lembranças.' }];
  return [s];
});
/** As pinturas mais coloridas (sem crianças), para o destaque a seguir à capa. */
const PINTURAS = ['pintura-arco-iris', 'rosto-flor', 'pintura-medusa-azul', 'pintura-borboleta-rosa', 'rosto-perfil', 'pintura-sol'];
const MASCOTES = ['mascote-1', 'mascote-2', 'mascote-3'];
/** As palavras das etiquetas que abrem a página delas. */
const LIGADAS = { 'Insufláveis': '/insuflaveis/', 'Mascotes e personagens': '/mascotes/' };
const onda = (classe) => `<svg class="${classe}" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 26c120-18 240-26 360-14s240 30 360 26 240-30 360-32 240 12 360 20v22H0z" fill="currentColor"/></svg>`;

function cabecalho(pg) {
  const m = menuD();
  const link = (l) => `<a href="${l.href}"${atual(pg, l.id)}>${esc(l.t)}</a>`;
  return `<header class="topo${pg.inicio ? ' topo--capa' : ''}" data-cabecalho>
  <div class="topo__in">
    <button class="topo__menu" type="button" data-menu-botao aria-expanded="false" aria-controls="menu">${icone('menu', 'icone i-abrir')}${icone('fechar', 'icone i-fechar')}<span class="i-abrir">Menu</span><span class="i-fechar">Fechar</span></button>
    <nav class="topo__nav topo__nav--esq" aria-label="Principal">${m.slice(0, 3).map(link).join('')}</nav>
    <a class="topo__marca" href="${url('/')}" aria-label="${esc(MARCA.nome)} — início">${marcaImg('logotipo', { classe: 'topo__logo topo__logo--cor', altura: 64 })}${pg.inicio ? marcaImg('logotipo-branco', { classe: 'topo__logo topo__logo--branco', altura: 64 }) : ''}</a>
    <div class="topo__dir">${m.slice(3).map(link).join('')}<a class="botao botao--pequeno" href="${url('/orcamento/')}"${atual(pg, 'orcamento')}>Pedir orçamento</a></div>
    <a class="topo__wa" href="${waUrl(WA_GERAL)}" ${FORA} aria-label="WhatsApp">${icone('whatsapp')}</a>
  </div>
  <div class="menu" id="menu" data-menu hidden>
    <nav class="menu__nav" aria-label="Menu">${m.map((l, i) => `<a class="menu__link menu__link--${cor(i)}" href="${l.href}"${atual(pg, l.id)}>${esc(l.t)}</a>`).join('')}</nav>
    <a class="botao menu__pedir" href="${url('/orcamento/')}">Pedir orçamento</a>
    <p class="menu__tel"><a href="${telHref()}">${icone('telefone')}<span>${esc(telLegivel())}</span></a><small>${esc(notaChamada(MARCA.telefone))}</small></p>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  ${onda('rodape__onda')}
  <div class="rodape__in">
    <a class="rodape__marca" href="${url('/')}" aria-label="${esc(MARCA.nome)} — início">${marcaImg('logotipo-branco', { classe: 'rodape__logo', altura: 110 })}</a>
    <nav class="rodape__nav" aria-label="Site">${menuD().map((l) => `<a href="${l.href}">${esc(l.t)}</a>`).join('')}<a href="${url('/orcamento/')}">Pedir orçamento</a></nav>
    <p class="rodape__contactos"><a href="${waUrl(WA_GERAL)}" ${FORA}>${icone('whatsapp')}<span>WhatsApp</span></a><a href="${telHref()}">${icone('telefone')}<span>${esc(telLegivel())}<small>${esc(notaChamada(MARCA.telefone))}</small></span></a><a href="https://www.instagram.com/${MARCA.instagram}/" ${FORA}>${icone('instagram')}<span>Instagram</span></a></p>
  </div>
  <div class="rodape__base" data-rodape-fim>
    <span class="rodape__copy">© ${ANO} ${esc(MARCA.nome)}</span>
    <span class="rodape__legais"><a href="${url('/termos/')}">Termos</a><a href="${url('/privacidade/')}">Privacidade</a>${livroReclamacoes()}</span>
  </div>
  ${assinatura({ tom: 'escuro' })}
</footer>`;
}

/** Um serviço num círculo com o anel nas cores das asas (como os destaques do Instagram), com o nome e a frase (da A). */
const circulo = (s, i) => `<li class="circulo circulo--${cor(i)}"><a href="${url(s.destino)}">
  <span class="circulo__anel">${foto(s.foto, { classe: 'recorte', tamanhos: '(min-width: 900px) 140px, 104px' })}</span>
  <span class="circulo__nome">${esc(s.nome)}</span>
  <span class="circulo__frase">${esc(s.frase)}</span>
</a></li>`;

/** Um insuflável numa moldura de cor. */
const moldura = (m, i, { frase = false } = {}) => `<li class="moldura moldura--${cor(i)}" data-tipo="${m.tipo}"><a href="${url(`/orcamento/?insuflavel=${m.id}`)}">
  <span class="moldura__foto">${foto(m.foto, { classe: 'recorte', tamanhos: '(min-width: 1100px) 300px, (min-width: 700px) 30vw, 62vw' })}</span>
  <span class="moldura__nome">${esc(m.nome)}</span>${frase ? `<span class="moldura__frase">${esc(m.frase)}</span>` : ''}
</a></li>`;

const filtros = () => `<div class="filtros" role="group" aria-label="Mostrar" data-r>${[['', 'Todos'], ...TIPOS.map((t) => [t.id, t.nome])].map(([id, n], i) => `<button type="button" data-filtro="${id}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('')}</div>`;

const convite = (titulo = 'Peça o seu orçamento', { zona = false } = {}) => `<section class="convite" aria-labelledby="t-convite">
  <div class="convite__mancha" aria-hidden="true" data-r="mancha"></div>
  <h2 id="t-convite" data-r>${esc(titulo)}</h2>
  <p data-r>Diga-nos a data, o local e quantas crianças.</p>
  <div class="acoes" data-r><a class="botao" href="${url('/orcamento/')}">Pedir orçamento</a><a class="botao botao--branco" href="${waUrl(WA_GERAL)}" ${FORA}>${icone('whatsapp')}<span>WhatsApp</span></a></div>
  ${zona ? `<p class="convite__zona" data-r>${icone('local')}<span>Vamos a ${esc(PERTO)}</span></p>` : ''}
</section>`;

function inicio() {
  const pack = grupo('pack');
  return `<section class="capa" aria-labelledby="capa-titulo">
  <div class="capa__fundo">${videoCapa()}</div>
  <div class="capa__in">
    <p class="capa__sobre" data-r>Animação infantil em ${esc(MARCA.localidade)} e arredores</p>
    <h1 class="capa__titulo" id="capa-titulo" data-r>Arrancamos sorrisos dos mais verdadeiros e bonitos.</h1>
    <p class="capa__frase" data-r>Pinturas faciais, balões, insufláveis e ateliers para festas, escolas e eventos.</p>
    <div class="acoes"><a class="botao botao--branco" href="${url('/orcamento/')}" data-r>Pedir orçamento</a><a class="botao botao--vidro" data-r href="${waUrl(WA_GERAL)}" ${FORA}>${icone('whatsapp')}<span>WhatsApp</span></a></div>
  </div>
  ${onda('capa__onda')}
</section>
<section class="seccao seccao--pinturas" aria-labelledby="t-pinturas">
  <h2 id="t-pinturas" class="titulo-centro" data-r>Pinturas faciais</h2>
  <p class="frase-centro" data-r>O nosso forte: desenhos cheios de cor, no rosto ou no braço. <a class="ligacao ligacao--texto" href="${url('/animacao/#pinturas')}">Ver mais ${icone('seta')}</a></p>
  <ul class="pinturas" data-fila-lista data-r-fila>${PINTURAS.map((f, i) => `<li class="pintura pintura--${cor(i)}">${foto(f, { classe: 'recorte', tamanhos: '(min-width: 900px) 168px, 40vw' })}</li>`).join('')}</ul>
  <div class="acoes acoes--centro" data-r><a class="botao" href="${url('/orcamento/?atividade=pinturas')}">Pedir pinturas</a></div>
</section>
<section class="seccao seccao--circulos" aria-labelledby="t-servicos">
  <h2 id="t-servicos" class="titulo-centro" data-r>Mais para a festa</h2>
  <ul class="circulos" data-fila-lista data-r-fila>${SERVICOS_D.map(circulo).join('')}</ul>
</section>
<section class="seccao" aria-labelledby="t-pack">
  <div class="pack" data-r>
    <div class="pack__fotos" data-r-fila>${foto(pack.fotos[0], { classe: 'pack__foto pack__foto--1', tamanhos: '(min-width: 900px) 300px, 52vw' })}${foto(pack.fotos[1], { classe: 'pack__foto pack__foto--2', tamanhos: '(min-width: 900px) 260px, 44vw' })}</div>
    <div class="pack__texto">
      <h2 id="t-pack">${esc(pack.nome)}</h2>
      <p>${esc(pack.frase)}</p>
      <ul class="etiquetas">${pack.itens.map((x, i) => `<li class="etiqueta etiqueta--${cor(i)}">${esc(x)}</li>`).join('')}</ul>
      <a class="botao" href="${url('/orcamento/?atividade=pack')}">Pedir o pack festa</a>
    </div>
  </div>
</section>
<section class="seccao" aria-labelledby="t-insuflaveis">
  <div class="fila" data-fila>
    <h2 id="t-insuflaveis" class="titulo-centro" data-r>Insufláveis</h2>
    <p class="frase-centro" data-r>Com a nossa animação ou alugados à parte. <a class="ligacao ligacao--texto" href="${url('/insuflaveis/')}">Ver todos ${icone('seta')}</a></p>
    ${filtros()}
    <ul class="molduras" data-fila-lista data-filtrada data-r-fila>${MODELOS.map((m, i) => moldura(m, i)).join('')}</ul>
  </div>
</section>
${convite('Peça o seu orçamento', { zona: true })}`;
}

const cabPagina = (p, i = 0) => `<header class="pagina__cab pagina__cab--${cor(i)}">
  <h1 data-r>${esc(p.titulo)}</h1>
  <p data-r>${esc(p.frase)}</p>
</header>`;

function animacao() {
  const todos = [...GRUPOS, { id: 'eventos', nome: EVENTOS.nome, frase: EVENTOS.frase, fotos: EVENTOS.fotos, itens: ['Feiras e festas da terra', 'Escolas e associações de pais', 'Batizados e casamentos'] }];
  const bloco = (g, i) => `<section class="grupo grupo--${cor(i)}" id="${g.id}" aria-labelledby="t-${g.id}" data-r>
  <ul class="grupo__fotos" data-r-fila>${g.fotos.slice(0, 3).map((f) => `<li>${foto(f, { classe: 'recorte', tamanhos: '(min-width: 900px) 150px, 26vw' })}</li>`).join('')}</ul>
  <div class="grupo__texto">
    <h2 id="t-${g.id}">${esc(g.nome)}</h2>
    <p>${esc(g.frase)}</p>
    <ul class="etiquetas">${g.itens.map((x) => `<li class="etiqueta">${LIGADAS[x] ? `<a href="${url(LIGADAS[x])}">${esc(x)}</a>` : esc(x)}</li>`).join('')}</ul>
  </div>
</section>`;
  return `${cabPagina(PAGINAS.animacao, 0)}
<div class="pagina">
  <nav class="saltos" aria-label="Nesta página" data-r>${todos.map((g) => `<a href="#${g.id}">${esc(g.nome)}</a>`).join('')}</nav>
  ${todos.map(bloco).join('\n')}
</div>
${convite('Já escolheu? Peça o orçamento')}`;
}

function insuflaveis() {
  return `${cabPagina(PAGINAS.insuflaveis, 1)}
<div class="pagina">
  ${filtros()}
  <ul class="molduras molduras--grelha" data-filtrada data-r-grelha>${MODELOS.map((m, i) => moldura(m, i, { frase: true })).join('')}</ul>
  <p class="frase-centro" data-r>Toque num insuflável para pedir o orçamento com ele já escolhido.</p>
</div>
${convite()}`;
}

function mascotes() {
  return `${cabPagina(PAGINAS.mascotes, 2)}
<div class="pagina">
  <ul class="molduras molduras--alto" data-fila-lista data-r-fila>${MASCOTES.map((f, i) => `<li class="moldura moldura--${cor(i)}"><a href="${url('/orcamento/?atividade=mascotes')}">
  <span class="moldura__foto">${foto(f, { classe: 'recorte', tamanhos: '(min-width: 1100px) 310px, (min-width: 700px) 30vw, 70vw' })}</span>
</a></li>`).join('')}</ul>
  <p class="frase-centro" data-r>Toque numa mascote para pedir o orçamento.</p>
</div>
${convite()}`;
}

function sobre() {
  return `${cabPagina(PAGINAS.sobre, 2)}
<div class="pagina">
  <div class="sobre">
    <ul class="sobre__fotos" data-r-fila>${['rosto-tigres', 'baloes-animadora', 'pipocas-equipa'].map((f, i) => `<li class="sobre__foto sobre__foto--${i + 1}">${foto(f, { classe: 'recorte', tamanhos: '(min-width: 900px) 260px, 40vw' })}</li>`).join('')}</ul>
    <p class="sobre__lema" data-r>«Arrancamos sorrisos dos mais verdadeiros e bonitos.»</p>
  </div>
  <ul class="factos" data-r-grelha>${FACTOS.map((f, i) => `<li class="facto facto--${cor(i)}"><strong>${esc(f.t)}</strong><span>${esc(f.d)}</span></li>`).join('')}</ul>
  <section class="opinioes-grelha" aria-labelledby="t-dizem">
    <h2 id="t-dizem" class="titulo-centro" data-r>O que dizem de nós</h2>
    <ul class="baloes" data-r-grelha>${TESTEMUNHOS.map((t, i) => `<li class="balao balao--${cor(i)}"><figure><blockquote><p>${esc(t.texto)}</p></blockquote><figcaption>${esc(t.nome)}</figcaption></figure></li>`).join('')}</ul>
  </section>
</div>
${convite()}`;
}

const orcamento = () => `${cabPagina(PAGINAS.orcamento, 3)}
<div class="pagina pagina--estreita">
  <div class="pedido-folha" data-r>${formOrcamento()}</div>
  <p class="frase-centro" data-r>Prefere ligar? <a href="${telHref()}">${esc(telLegivel())}</a> (${esc(notaChamada(MARCA.telefone).toLowerCase())})</p>
</div>`;

const contactos = () => `${cabPagina(PAGINAS.contactos, 1)}
<div class="pagina pagina--estreita">
  <div class="mosaico" data-r-grelha>${CANAIS().map((c, i) => `<a class="tile tile--${cor(i)}" href="${esc(c.href)}"${c.externo ? ' ' + FORA : ''}>${icone(c.icone, 'icone tile__icone')}<strong>${esc(c.t)}</strong><span>${esc(c.d).replace('@', '<wbr>@')}</span>${c.nota ? `<small>${esc(c.nota)}</small>` : ''}</a>`).join('')}</div>
  <p class="frase-centro" data-r>Vamos a ${esc(zonaTexto())}.</p>
  ${identificacaoLinha()}
</div>`;

const legal = (doc) => `${cabPagina(doc, 0)}
<div class="pagina pagina--estreita"><div class="texto" data-r>${doc.html()}</div></div>`;

const erro = () => `${cabPagina(ERRO, 2)}
<div class="pagina pagina--estreita centro"><div class="acoes acoes--centro" data-r><a class="botao" href="${url('/')}">Início</a><a class="botao botao--branco" href="${url('/animacao/')}">Ver a animação</a></div></div>`;

export const variante = {
  nome: 'Mistura',
  tema: '#fff8fb',
  fontes: ['fredoka.woff2', 'nunito.woff2'],
  revela: true,
  cabecalho,
  rodape,
  paginas: () => paginas({ inicio, animacao, insuflaveis, mascotes, sobre, orcamento, contactos, legal, erro }),
};
