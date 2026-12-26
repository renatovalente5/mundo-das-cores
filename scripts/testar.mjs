// Confere o site construído (_site/, a proposta D na raiz): ligações, âncoras e ficheiros que existem, um só <h1>, título,
// descrição e partilha em cada página, noindex na pré-visualização, o WhatsApp sempre para o número da marca, os
// «?insuflavel=», «?atividade=» e «?tipo=» que apontam para coisas que existem, o rodapé sem os dados da empresa, o Livro de
// Reclamações no rodapé de todas as páginas, o custo da chamada junto de cada número e de cada ligação tel:, nada depois do
// rodapé, nada de «undefined» e nenhuma das frases que a lei
// proíbe (legal-comum). Corre depois de construir:  node scripts/testar.mjs [_site] [/base]
// Com FINAL=1 também falha se ainda houver «[por confirmar: …]» (para o lançamento).
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { procurarFrasesProibidas } from '../legal-comum/index.mjs';
import { conferirAssinatura } from '../src/assinatura-r-digital.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(raiz, process.argv[2] || '_site');
const base = (process.argv[3] || '').replace(/\/$/, '');
const marca = JSON.parse(readFileSync(join(raiz, 'content/marca.json'), 'utf8'));
const erros = [];
const falha = (f, m) => erros.push(`${f.replace(site, '') || '/'}: ${m}`);

const paginas = [];
(function andar(d) {
  for (const n of readdirSync(d)) {
    const f = join(d, n);
    if (statSync(f).isDirectory()) { if (n !== 'assets') andar(f); } else if (n.endsWith('.html')) paginas.push(f);
  }
})(site);
// só a D (a cliente escolheu-a a 19 dez): início, animação, insufláveis, mascotes, sobre, orçamento, contactos, termos,
// privacidade e 404
const esperadas = 10;
if (paginas.length !== esperadas) falha(site, `esperava ${esperadas} páginas (as da D), há ${paginas.length}`);

const semBase = (c) => (base && c.startsWith(base) ? c.slice(base.length) || '/' : c);
const ficheiroDe = (href) => {
  const c = semBase(decodeURIComponent(href.split('#')[0].split('?')[0]));
  if (!c.startsWith('/')) return null;
  const f = join(site, c);
  if (existsSync(f) && statSync(f).isFile()) return f;
  if (existsSync(join(f, 'index.html'))) return join(f, 'index.html');
  return undefined;
};
const ids = new Map();
const idsDe = (f) => { if (!ids.has(f)) ids.set(f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))); return ids.get(f); };
const empresa = Object.values(marca.empresa || {}).filter(Boolean);

let porConfirmar = 0;
for (const f of paginas) {
  const h = readFileSync(f, 'utf8');
  if (!h.startsWith('<!doctype html>') || !h.includes('<html lang="pt-PT"')) falha(f, 'sem doctype ou lang pt-PT');
  if (!/<title>[^<]{5,}<\/title>/.test(h)) falha(f, 'sem <title>');
  if (!/<meta name="description" content="[^"]{20,}">/.test(h)) falha(f, 'sem descrição');
  if (!h.includes('name="robots" content="noindex')) falha(f, 'a pré-visualização tem de ser noindex');
  if (!h.includes('<html lang="pt-PT" class="v-d">')) falha(f, 'não é a proposta D');
  if (h.includes('class="propostas"')) falha(f, 'ainda tem a barrinha das propostas');
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) falha(f, 'tem de ter um só <h1>');
  const semScripts = h.replace(/<script[\s\S]*?<\/script>/g, '');
  if (/undefined|NaN|\[object /.test(semScripts)) falha(f, 'texto estragado (undefined/NaN/[object])');
  // ligações, imagens (também as do srcset) e âncoras
  const srcset = [...h.matchAll(/srcset="([^"]+)"/g)].flatMap(([, v]) => v.split(',').map((x) => x.trim().split(/\s+/)[0]));
  for (const [, href] of [...h.matchAll(/(?:href|src|poster)="([^"]+)"/g), ...srcset.map((x) => [null, x])]) {
    if (/^(https?:|mailto:|tel:|data:)/.test(href)) continue;
    if (href.startsWith('#')) { if (href.length > 1 && !idsDe(f).has(href.slice(1))) falha(f, `âncora sem destino: ${href}`); continue; }
    const alvo = ficheiroDe(href);
    if (alvo === undefined) { falha(f, `ligação partida: ${href}`); continue; }
    const ancora = href.split('#')[1];
    if (alvo && alvo.endsWith('.html') && ancora && !idsDe(alvo).has(ancora)) falha(f, `âncora sem destino: ${href}`);
    // ?insuflavel= e ?atividade= têm de existir no pedido de orçamento; ?tipo= nos filtros dos insufláveis
    const q = /\?(insuflavel|atividade|tipo)=([\w-]+)/.exec(href.replace(/&amp;/g, '&'));
    if (q && alvo) {
      const destino = readFileSync(alvo, 'utf8');
      if (q[1] === 'insuflavel' && !destino.includes(`<option value="${q[2]}"`)) falha(f, `insuflável inexistente no pedido: ${href}`);
      if (q[1] === 'atividade' && !destino.includes(`name="atividade" value="${q[2]}"`)) falha(f, `atividade inexistente no pedido: ${href}`);
      if (q[1] === 'tipo' && !destino.includes(`data-filtro="${q[2]}"`)) falha(f, `tipo inexistente nos filtros: ${href}`);
    }
  }
  for (const [img] of h.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="/.test(img)) falha(f, `imagem sem alt: ${img.slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) falha(f, `imagem sem medidas: ${img.slice(0, 80)}`);
  }
  // só ficheiros nossos: nada de folhas, letras ou scripts de fora
  for (const [, u] of h.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="(https?:[^"]+)"/g)) {
    if (!u.includes('/assets/')) falha(f, `recurso de fora: ${u}`);
  }
  for (const [, href] of h.matchAll(/(?:href|action)="(https:\/\/wa\.me\/[^"]*)"/g)) {
    if (!href.startsWith(`https://wa.me/${marca.whatsapp}`)) falha(f, `WhatsApp com outro número: ${href.slice(0, 40)}`);
  }
  for (const [a] of h.matchAll(/<a\b[^>]*href="https?:[^"]*"[^>]*>/g)) {
    if (!/target="_blank"/.test(a) || !/rel="[^"]*noopener/.test(a)) falha(f, `ligação para fora sem separador novo: ${a.slice(0, 80)}`);
  }
  const og = h.match(/property="og:image" content="([^"]+)"/);
  if (!og) falha(f, 'sem og:image');
  else if (ficheiroDe(og[1].replace(/^https?:\/\/[^/]+/, '')) === undefined) falha(f, `og:image em falta: ${og[1]}`);
  // texto à vista
  const texto = semScripts.replace(/<style[\s\S]*?<\/style>|<template[\s\S]*?<\/template>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  for (const p of procurarFrasesProibidas(texto)) falha(f, `frase proibida: «${p.frase}»`);
  // o custo da chamada (DL 59/2021, art. 3.º): junto de CADA número que se lê (a nota logo a seguir, por baixo ou entre parênteses) e
  // de cada ligação tel: (dentro dela ou logo a seguir); o menu do telemóvel também conta, mesmo escondido até se abrir
  const NOTA = /chamada para (a )?rede (móvel|fixa) nacional/i;
  const numero = new RegExp(`(?<!\\d)${marca.telefone.replace(/\D/g, '').split('').join('[ .]?')}(?!\\d)`, 'g');
  for (const m of texto.matchAll(numero)) {
    if (!NOTA.test(texto.slice(m.index + m[0].length, m.index + m[0].length + 90))) falha(f, `o número ${m[0]} lê-se sem o custo da chamada junto`);
  }
  for (const m of semScripts.matchAll(/<a\b[^>]*\shref="tel:[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
    const dentro = m[1].replace(/<[^>]+>/g, ' ');
    const logoDepois = semScripts.slice(m.index + m[0].length, m.index + m[0].length + 200).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!NOTA.test(dentro) && !NOTA.test(logoDepois.slice(0, 60))) falha(f, 'ligação tel: sem o custo da chamada junto');
  }
  porConfirmar += (h.match(/class="por-confirmar"/g) || []).length;
  // o rodapé: o último elemento da página (antes da barrinha das propostas), sem NIF, morada nem firma
  const rodape = (h.match(/<footer[\s\S]*?<\/footer>/) || [''])[0];
  if (!rodape) falha(f, 'sem rodapé');
  if (/NIF|Morada|por-confirmar/.test(rodape) || empresa.some((v) => rodape.includes(v))) falha(f, 'o rodapé leva os dados da empresa (vão nos Contactos, Termos e Privacidade)');
  if (!/Livro de Reclamações/.test(rodape)) falha(f, 'sem o Livro de Reclamações no rodapé');
  if (!/©\s*\d{4}\s*Mundo das Cores/.test(rodape)) falha(f, 'sem «© ano Mundo das Cores» no rodapé');
  for (const e of conferirAssinatura(h)) falha(f, e);
  const depois = h.slice(h.indexOf('</footer>') + 9).replace(/<aside class="propostas"[\s\S]*?<\/aside>/, '').replace(/\s+/g, '');
  if (depois !== '</body></html>') falha(f, `há coisas depois do rodapé: ${depois.slice(0, 60)}`);
  const main = (h.match(/<main[\s\S]*?<\/main>/) || [''])[0];
  if (/class="lr-/.test(main)) falha(f, 'o Livro de Reclamações (o botão) só vai no rodapé');
}
if (existsSync(join(site, 'propostas'))) falha(site, 'ainda há a pasta propostas/ (só a D, na raiz)');
for (const v of ['a', 'b', 'c']) {
  if (existsSync(join(site, 'assets/css', v + '.css'))) falha(site, `o CSS da proposta ${v} não devia ir`);
  if (existsSync(join(site, 'assets/marca', `partilha-${v}.jpg`))) falha(site, `a imagem de partilha da proposta ${v} não devia ir`);
}
if (!existsSync(join(site, 'assets/css/d.css'))) falha(site, 'falta assets/css/d.css');
if (!existsSync(join(site, 'assets/marca/partilha-d.jpg'))) falha(site, 'falta a imagem de partilha da D');
for (const f of ['favicon.ico', 'favicon.svg', 'icone-180.png', 'icone-512.png']) if (!existsSync(join(site, 'assets/marca', f))) falha(site, `falta assets/marca/${f}`);
if (!existsSync(join(site, '.nojekyll'))) falha(site, 'falta o .nojekyll');
if (!/Disallow: \//.test(readFileSync(join(site, 'robots.txt'), 'utf8'))) falha(site, 'o robots.txt da pré-visualização tem de fechar o site');
if (process.env.FINAL && porConfirmar) falha(site, `${porConfirmar} «por confirmar» ainda no site`);

if (erros.length) { console.error(`${erros.length} problema(s):\n` + erros.join('\n')); process.exit(1); }
console.log(`ok: ${paginas.length} páginas — ligações, imagens, âncoras, filtros, partilhas, noindex, WhatsApp, rodapé e textos legais conferidos (${porConfirmar} «por confirmar» à vista na pré-visualização)`);
