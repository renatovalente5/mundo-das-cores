// Proposta C «Recreio»: blocos cheios nas cores das asas, letra grossa e direita, como um recreio pintado. Cabeçalho de
// uma linha (logótipo à esquerda, menu em maiúsculas, o pedido num bloco salmão); a capa com o vídeo a ecrã inteiro e o
// título num bloco salmão colado em baixo; os serviços numa lista numerada; os insufláveis numa faixa azul; as opiniões
// em papelinhos; o número de telefone em grande; o rodapé preto com as quatro cores por cima.
// Letras: Bricolage Grotesque (títulos) e Figtree (texto).
import { livroReclamacoes, notaChamada } from '../legal-comum/index.mjs';
import { ANO, MARCA, SERVICOS, GRUPOS, EVENTOS, MODELOS, TIPOS, TESTEMUNHOS, esc, url, icone, foto, videoCapa, marcaImg, waUrl, WA_GERAL, telHref, telLegivel, FORA, tipo } from './util.mjs';
import { PAGINAS, FACTOS, MENU, CANAIS, identificacaoLinha, formOrcamento, ERRO, zonaTexto } from './conteudo.mjs';
import { paginas } from './paginas.mjs';

const atual = (pg, id) => (pg.id === id ? ' aria-current="page"' : '');
const CORES = ['salmao', 'aqua', 'rosa', 'pessego'];
const cor = (i) => CORES[i % CORES.length];
const num = (i) => String(i + 1).padStart(2, '0');

function cabecalho(pg) {
  const m = MENU();
  return `<header class="topo${pg.inicio ? ' topo--capa' : ''}" data-cabecalho>
  <div class="topo__in">
    <a class="topo__marca" href="${url('/')}" aria-label="${esc(MARCA.nome)} — início">${marcaImg('simbolo', { classe: 'topo__simbolo topo--cor', altura: 40 })}${marcaImg('palavra', { classe: 'topo__palavra topo--cor', altura: 22 })}${pg.inicio ? marcaImg('simbolo-branco', { classe: 'topo__simbolo topo--branco', altura: 40 }) + marcaImg('palavra-branca', { classe: 'topo__palavra topo--branco', altura: 22 }) : ''}</a>
    <nav class="topo__nav" aria-label="Principal">${m.map((l) => `<a href="${l.href}"${atual(pg, l.id)}>${esc(l.t)}</a>`).join('')}</nav>
    <a class="bloco-botao topo__pedir" href="${url('/orcamento/')}"${atual(pg, 'orcamento')}>Pedir orçamento</a>
    <button class="topo__menu" type="button" data-menu-botao aria-expanded="false" aria-controls="menu"><span class="i-abrir">Menu</span><span class="i-fechar">Fechar</span></button>
  </div>
  <div class="menu" id="menu" data-menu hidden>
    <nav class="menu__nav" aria-label="Menu">${m.map((l, i) => `<a href="${l.href}"${atual(pg, l.id)}><span class="menu__num">${num(i)}</span>${esc(l.t)}</a>`).join('')}</nav>
    <a class="bloco-botao bloco-botao--tinta menu__pedir" href="${url('/orcamento/')}">Pedir orçamento</a>
    <p class="menu__tel"><a href="${telHref()}">${esc(telLegivel())}</a> <small>${esc(notaChamada(MARCA.telefone))}</small></p>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="rodape">
  <div class="rodape__cores" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
  <div class="rodape__in">
    <div class="rodape__marca">
      <a href="${url('/')}" aria-label="${esc(MARCA.nome)} — início">${marcaImg('logotipo-branco', { classe: 'rodape__logo', altura: 104 })}</a>
    </div>
    <nav class="rodape__col" aria-labelledby="r-paginas"><h2 id="r-paginas">Páginas</h2><ul class="rodape__lista">${MENU().map((l) => `<li><a href="${l.href}">${esc(l.t)}</a></li>`).join('')}<li><a href="${url('/orcamento/')}">Pedir orçamento</a></li></ul></nav>
    <div class="rodape__col"><h2>Contactos</h2><ul class="rodape__lista"><li><a href="${waUrl(WA_GERAL)}" ${FORA}>WhatsApp</a></li><li><a href="${telHref()}">${esc(telLegivel())}</a><small>${esc(notaChamada(MARCA.telefone))}</small></li><li><a href="mailto:${esc(MARCA.email)}">Email</a></li><li><a href="https://www.instagram.com/${MARCA.instagram}/" ${FORA}>Instagram</a></li></ul></div>
  </div>
  <div class="rodape__base" data-rodape-fim>
    <span class="rodape__copy">© ${ANO} ${esc(MARCA.nome)}</span>
    <span class="rodape__legais"><a href="${url('/termos/')}">Termos</a><a href="${url('/privacidade/')}">Privacidade</a>${livroReclamacoes()}</span>
  </div>
</footer>`;
}

const mais = (href, texto, extra = '') => `<a class="mais" href="${href}"${extra}><span>${esc(texto)}</span>${icone('seta')}</a>`;

/** Um serviço numa linha numerada, com a fotografia pequena à direita. */
const linhaServico = (s, i) => `<li class="linha linha--${cor(i)}"><a href="${url(s.destino)}">
  <span class="linha__num">${num(i)}</span>
  <span class="linha__texto"><span class="linha__nome">${esc(s.nome)}</span><span class="linha__frase">${esc(s.frase)}</span></span>
  <span class="linha__foto">${foto(s.foto, { classe: 'recorte', tamanhos: '(min-width: 900px) 120px, 64px' })}</span>
</a></li>`;

const papelinho = (t, i) => `<li class="papel papel--${cor(i + 2)}"><figure><blockquote><p>${esc(t.texto)}</p></blockquote><figcaption>— ${esc(t.nome)}</figcaption></figure></li>`;

const chamada = () => `<section class="chamada" aria-labelledby="t-chamada">
  <div class="chamada__in">
    <h2 id="t-chamada">Fale connosco</h2>
    <p class="chamada__tel"><a href="${telHref()}">${esc(telLegivel())}</a><small>${esc(notaChamada(MARCA.telefone))}</small></p>
    <div class="acoes"><a class="bloco-botao bloco-botao--tinta" href="${url('/orcamento/')}">Pedir orçamento</a><a class="bloco-botao bloco-botao--branco" href="${waUrl(WA_GERAL)}" ${FORA}>${icone('whatsapp')}<span>WhatsApp</span></a></div>
  </div>
</section>`;

function inicio() {
  return `<section class="capa" aria-labelledby="capa-titulo">
  <div class="capa__fundo">${videoCapa()}</div>
  <div class="capa__in">
    <div class="capa__bloco">
      <p class="capa__sobre">Animação infantil · ${esc(MARCA.localidade)}</p>
      <h1 class="capa__titulo" id="capa-titulo">Pinturas, balões, insufláveis e muita diversão.</h1>
      <div class="acoes"><a class="bloco-botao bloco-botao--tinta" href="${url('/orcamento/')}">Pedir orçamento</a>${mais(url('/insuflaveis/'), 'Ver insufláveis')}</div>
    </div>
  </div>
</section>
<section class="seccao" aria-labelledby="t-servicos">
  <h2 id="t-servicos">O que fazemos</h2>
  <ol class="linhas">${SERVICOS.map(linhaServico).join('')}</ol>
</section>
<section class="faixa faixa--aqua" aria-labelledby="t-insuflaveis">
  <div class="faixa__in fila" data-fila>
    <div class="seccao__cab"><h2 id="t-insuflaveis">Insufláveis</h2>${mais(url('/insuflaveis/'), `Ver os ${MODELOS.length}`)}</div>
    <p class="faixa__frase">Com a nossa animação ou alugados à parte.</p>
    <ul class="quadros" data-fila-lista>${MODELOS.map((m) => `<li class="quadro"><a href="${url(`/orcamento/?insuflavel=${m.id}`)}"><span class="quadro__foto">${foto(m.foto, { classe: 'recorte', tamanhos: '(min-width: 900px) 260px, 56vw' })}</span><span class="quadro__nome">${esc(m.nome)}</span>${tipo(m.tipo).nome !== m.nome ? `<span class="quadro__tipo">${esc(tipo(m.tipo).nome)}</span>` : ''}</a></li>`).join('')}</ul>
    <div class="setas"><button type="button" data-fila-ant aria-label="Anteriores">${icone('setaEsq')}</button><button type="button" data-fila-seg aria-label="Seguintes">${icone('seta')}</button></div>
  </div>
</section>
<section class="seccao" aria-labelledby="t-dizem">
  <h2 id="t-dizem">O que dizem de nós</h2>
  <ul class="papeis papeis--inicio" data-fila-lista>${TESTEMUNHOS.map(papelinho).join('')}</ul>
</section>
${chamada()}`;
}

const cabPagina = (p, i) => `<header class="pagina__cab pagina__cab--${cor(i)}">
  <div class="pagina__cab-in"><h1>${esc(p.titulo)}</h1><p>${esc(p.frase)}</p></div>
</header>`;

function animacao() {
  const todos = [...GRUPOS, { id: 'eventos', nome: EVENTOS.nome, frase: EVENTOS.frase, fotos: EVENTOS.fotos, itens: ['Feiras e festas da terra', 'Escolas e associações de pais', 'Batizados e casamentos'] }];
  const bloco = (g, i) => `<section class="grupo" id="${g.id}" aria-labelledby="t-${g.id}">
  <div class="grupo__cab"><span class="grupo__num grupo__num--${cor(i)}">${num(i)}</span><div><h2 id="t-${g.id}">${esc(g.nome)}</h2><p>${esc(g.frase)}</p></div></div>
  <ul class="grupo__itens">${g.itens.map((x) => `<li>${x === 'Insufláveis' ? `<a href="${url('/insuflaveis/')}">Insufláveis</a>` : esc(x)}</li>`).join('')}</ul>
  <ul class="grupo__fotos">${g.fotos.slice(0, 3).map((f) => `<li>${foto(f, { classe: 'recorte', tamanhos: '(min-width: 900px) 240px, 30vw' })}</li>`).join('')}</ul>
</section>`;
  return `${cabPagina(PAGINAS.animacao, 0)}
<div class="pagina">
  <nav class="indice" aria-label="Nesta página"><ol>${todos.map((g, i) => `<li><a href="#${g.id}"><span>${num(i)}</span>${esc(g.nome)}</a></li>`).join('')}</ol></nav>
  ${todos.map(bloco).join('\n')}
</div>
${chamada()}`;
}

function insuflaveis() {
  const curto = { saltar: 'Saltar', agua: 'Aquáticos', touro: 'Touro' };
  const filtros = [['', 'Todos'], ...TIPOS.map((t) => [t.id, curto[t.id] || t.nome])].map(([id, n], i) => `<button type="button" data-filtro="${id}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('');
  return `${cabPagina(PAGINAS.insuflaveis, 1)}
<div class="pagina">
  <div class="segmentos" role="group" aria-label="Mostrar">${filtros}</div>
  <ul class="fichas" data-filtrada>${MODELOS.map((m) => `<li class="ficha" data-tipo="${m.tipo}">
    <span class="ficha__foto">${foto(m.foto, { classe: 'recorte', tamanhos: '(min-width: 900px) 200px, 34vw' })}</span>
    <div class="ficha__texto">${tipo(m.tipo).nome !== m.nome ? `<span class="ficha__tipo">${esc(tipo(m.tipo).nome)}</span>` : ''}<h2>${esc(m.nome)}</h2><p>${esc(m.frase)}</p>${mais(url(`/orcamento/?insuflavel=${m.id}`), 'Pedir orçamento', ` aria-label="Pedir orçamento: ${esc(m.nome)}"`)}</div>
  </li>`).join('')}</ul>
</div>
${chamada()}`;
}

function sobre() {
  return `${cabPagina(PAGINAS.sobre, 2)}
<div class="pagina">
  <p class="lema">Arrancamos sorrisos dos mais verdadeiros e bonitos.</p>
  <div class="sobre">
    <div class="sobre__foto">${foto('pipocas-equipa', { classe: 'recorte', tamanhos: '(min-width: 900px) 520px, 92vw' })}</div>
    <ul class="factos">${FACTOS.map((f, i) => `<li class="facto facto--${cor(i)}"><strong>${esc(f.t)}</strong><span>${esc(f.d)}</span></li>`).join('')}</ul>
  </div>
  <section class="seccao seccao--dentro" aria-labelledby="t-dizem">
    <h2 id="t-dizem">O que dizem de nós</h2>
    <ul class="papeis papeis--grelha">${TESTEMUNHOS.map(papelinho).join('')}</ul>
  </section>
</div>
${chamada()}`;
}

const orcamento = () => `${cabPagina(PAGINAS.orcamento, 3)}
<div class="pagina pagina--estreita">
  ${formOrcamento()}
  <p class="nota">Prefere ligar? <a href="${telHref()}">${esc(telLegivel())}</a> (${esc(notaChamada(MARCA.telefone).toLowerCase())})</p>
</div>`;

const contactos = () => `${cabPagina(PAGINAS.contactos, 1)}
<div class="pagina pagina--estreita">
  <ul class="tabela">${CANAIS().map((c) => `<li><a href="${esc(c.href)}"${c.externo ? ' ' + FORA : ''}><span class="tabela__rotulo">${esc(c.t)}</span><span class="tabela__valor${c.id === 'email' ? ' tabela__valor--email' : ''}">${esc(c.id === 'whatsapp' ? 'Enviar mensagem' : c.d).replace('@', '<wbr>@')}</span>${c.nota ? `<small>${esc(c.nota)}</small>` : ''}${icone(c.externo ? 'setaCanto' : 'seta', 'icone tabela__seta')}</a></li>`).join('')}</ul>
  <p class="zona">${icone('local')}<span>Vamos a ${esc(zonaTexto())}.</span></p>
  ${identificacaoLinha()}
</div>`;

const legal = (doc) => `${cabPagina(doc, 2)}
<div class="pagina pagina--estreita"><div class="texto">${doc.html()}</div></div>`;

const erro = () => `${cabPagina(ERRO, 0)}
<div class="pagina pagina--estreita"><div class="acoes acoes--erro"><a class="bloco-botao bloco-botao--tinta" href="${url('/')}">Início</a>${mais(url('/animacao/'), 'Ver a animação')}</div></div>`;

export const variante = {
  nome: 'Recreio',
  tema: '#ffffff',
  fontes: ['bricolage.woff2', 'figtree.woff2'],
  cabecalho,
  rodape,
  paginas: () => paginas({ inicio, animacao, insuflaveis, sobre, orcamento, contactos, legal, erro }),
};
