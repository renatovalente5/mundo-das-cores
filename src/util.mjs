// Peças pequenas que os três sites usam: caminhos, escapar texto, fotografias, o vídeo da capa, ícones e as ligações
// de contacto.
import { readFileSync } from 'node:fs';

const raiz = new URL('..', import.meta.url);
const ler = (f) => JSON.parse(readFileSync(new URL(f, raiz), 'utf8'));

export const MARCA = ler('content/marca.json');
const ATIVIDADES = ler('content/atividades.json');
export const GRUPOS = ATIVIDADES.grupos;
export const SERVICOS = ATIVIDADES.servicos;
export const EVENTOS = ATIVIDADES.eventos;
const INSUFLAVEIS = ler('content/insuflaveis.json');
export const TIPOS = INSUFLAVEIS.tipos;
export const MODELOS = INSUFLAVEIS.modelos;
export const TESTEMUNHOS = ler('content/testemunhos.json').lista;
const FOTOS = ler('content/fotos.json');
const VIDEOS = ler('content/videos.json');

// A configuração da construção (src/build.mjs preenche-a a partir da linha de comandos).
export const CFG = { variante: 'a', base: '', baseImg: '', site: 'http://127.0.0.1:8991', propostas: null, previa: true, versao: '1' };

export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ligação dentro desta proposta: url('/insuflaveis/') → '/propostas/b/insuflaveis/'. */
export const url = (caminho = '/') => `${CFG.base}${caminho}`;
/** Ficheiro partilhado pelas três propostas (fica na A): asset('/assets/css/a.css'). */
export const asset = (caminho) => `${CFG.baseImg}${caminho}`;
export const absoluto = (caminho) => `${CFG.site}${CFG.base}${caminho}`;
export const absolutoAsset = (caminho) => `${CFG.site}${CFG.baseImg}${caminho}`;

/** O que a marca ainda não disse: aparece assim na pré-visualização (e um teste impede que vá para o ar). */
export const porConfirmar = (o) => `<span class="por-confirmar">[por confirmar: ${esc(o)}]</span>`;

// ——— contactos ———
export const waUrl = (texto) => `https://wa.me/${MARCA.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
export const WA_GERAL = 'Olá! Vi o site da Mundo das Cores e gostava de pedir um orçamento para uma festa.';
export const waInsuflavel = (m) => `Olá! Vi o site da Mundo das Cores e gostava de saber mais sobre o insuflável «${m.nome}».`;
export const instagramUrl = () => `https://www.instagram.com/${MARCA.instagram}/`;
export const telHref = () => `tel:+351${MARCA.telefone}`;
/** «938 039 513» */
export const telLegivel = () => MARCA.telefone.replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
/** Ligação para fora: separador novo e sem passar a página de onde se vem. */
export const FORA = 'target="_blank" rel="noopener noreferrer"';

// ——— fotografias (assets/fotos/<id>-<largura>.webp, feitas por _cliente/ferramentas/fotos.py) ———
export const fotoInfo = (id) => {
  const f = FOTOS[id];
  if (!f) throw new Error(`fotografia em falta: ${id}`);
  return f;
};
/**
 * Uma fotografia com as larguras que há. «tamanhos» é o atributo sizes; o recorte faz-se no CSS (object-fit), com o
 * ponto que tem de ficar à vista em object-position.
 */
export function foto(id, { tamanhos = '100vw', classe = '', alt, prioridade = false } = {}) {
  const f = fotoInfo(id);
  const src = (l) => asset(`/assets/fotos/${id}-${l}.webp`);
  const srcset = f.larguras.map((l) => `${src(l)} ${l}w`).join(', ');
  const meio = f.larguras.find((l) => l >= 800) || f.larguras[f.larguras.length - 1];
  const pos = `${Math.round(f.fx * 100)}% ${Math.round(f.fy * 100)}%`;
  return `<img${classe ? ` class="${classe}"` : ''} src="${src(meio)}" srcset="${srcset}" sizes="${tamanhos}" width="${f.w}" height="${f.h}" alt="${esc(alt ?? f.alt)}"${prioridade ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'} style="object-position:${pos}">`;
}

// ——— o vídeo da capa (ao alto no telemóvel, deitado no computador) ———
const DEITADO = '(min-aspect-ratio: 1/1)';
export const posterUrl = (deitado = false) => asset(`/assets/video/capa${deitado ? '-paisagem' : ''}-poster.webp`);
/** O poster num <picture> por trás (o atributo «poster» não muda com o ecrã) e o vídeo, sem som, em ciclo. */
export function videoCapa({ classe = 'capa__video' } = {}) {
  const v = VIDEOS.capa, p = v.paisagem;
  return `<picture class="${classe}-poster"><source media="${DEITADO}" srcset="${posterUrl(true)}" width="${p.w}" height="${p.h}"><img src="${posterUrl()}" width="${v.w}" height="${v.h}" alt="" fetchpriority="high"></picture>`
    + `<video class="${classe}" muted loop playsinline preload="none" width="${v.w}" height="${v.h}" data-video aria-hidden="true">`
    + `<source media="${DEITADO}" src="${asset('/assets/video/capa-paisagem.mp4')}" type="video/mp4"><source src="${asset('/assets/video/capa.mp4')}" type="video/mp4"></video>`;
}
/** As ligações «preload» do poster da capa (uma para cada forma de ecrã). */
export const preloadPoster = () => [
  `<link rel="preload" as="image" href="${posterUrl(true)}" media="${DEITADO}" fetchpriority="high">`,
  `<link rel="preload" as="image" href="${posterUrl()}" media="not all and ${DEITADO}" fetchpriority="high">`,
].join('\n');

// ——— a marca (os ficheiros do logótipo, em <img>: ficam na cache de página para página) ———
export const marcaImg = (nome, { classe = '', alt = '', altura } = {}) => {
  const vb = { logotipo: [3498, 2107], 'logotipo-branco': [3498, 2107], palavra: [3498, 479], 'palavra-branca': [3498, 479], simbolo: [1606, 1265], 'simbolo-branco': [1606, 1265] }[nome];
  const h = altura || 100;
  return `<img${classe ? ` class="${classe}"` : ''} src="${asset(`/assets/marca/${nome}.svg`)}" width="${Math.round((vb[0] / vb[1]) * h)}" height="${h}" alt="${esc(alt)}">`;
};

// ——— insufláveis ———
export const tipo = (id) => TIPOS.find((t) => t.id === id);
export const modelo = (id) => MODELOS.find((m) => m.id === id);
export const grupo = (id) => GRUPOS.find((g) => g.id === id);

// ——— ícones (traço 1,6; caixa 24) ———
const ICONES = {
  whatsapp: '<path d="M3.5 20.5l1.3-4.1A8.4 8.4 0 1 1 8 19.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.2 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3-.1.5.6 1.1 1.5 2 2.6 2.6.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5v.5c0 .3-.1.6-.4.8-.6.4-1.4.6-2.2.4-2.6-.7-4.7-2.8-5.4-5.4-.2-.7 0-1.5.4-2.1z" fill="currentColor"/>',
  telefone: '<path d="M6.6 3.8l2.3-.3 1.6 4.2-1.9 1.4a10.6 10.6 0 0 0 6.3 6.3l1.4-1.9 4.2 1.6-.3 2.3a2.2 2.2 0 0 1-2.4 1.9A15.6 15.6 0 0 1 4.7 6.2a2.2 2.2 0 0 1 1.9-2.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/>',
  email: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 7.5l8 5.5 8-5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  local: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  seta: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  setaEsq: '<path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  setaCanto: '<path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  menu: '<path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  certo: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  aspas: '<path d="M10 7c-3 .8-5 3.2-5 6.3V17h5v-5H7.6c.2-1.7 1.3-3 2.9-3.6zM19 7c-3 .8-5 3.2-5 6.3V17h5v-5h-2.4c.2-1.7 1.3-3 2.9-3.6z" fill="currentColor"/>',
};
export const icone = (nome, classe = 'icone') => `<svg class="${classe}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${ICONES[nome]}</svg>`;

export const ANO = 2026;
