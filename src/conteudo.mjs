// O conteúdo que as três propostas partilham (cada uma arruma-o à sua maneira): os textos da marca, os contactos, o
// pedido de orçamento pelo WhatsApp e as páginas legais. Os factos vêm do Instagram da marca (content/*.json); o que a
// marca ainda não disse aparece «[por confirmar: …]» (só na pré-visualização; o teste não deixa ir para o ar).
// A identificação NÃO vai no rodapé: Contactos, Termos e Privacidade. A morada da empresa só depois do site pago.
import { ralHtml, destinatariosHtml, DIREITOS, CNPD_URL, LIVRO_URL, SEM_LIVRE_RESOLUCAO_LAZER, FRASE_FOTOGRAFIAS, notaChamada } from '../legal-comum/index.mjs';
import { CFG, MARCA, GRUPOS, MODELOS, TIPOS, esc, url, porConfirmar, waUrl, WA_GERAL, instagramUrl, telHref, telLegivel, icone, FORA } from './util.mjs';

const e = MARCA.empresa;

/** As frases de cada página (a capa de cada proposta tem o seu título, mas todos com as palavras da marca). */
export const PAGINAS = {
  animacao: { titulo: 'Animação', frase: 'Escolha o pack festa ou junte as atividades que quiser.' },
  insuflaveis: { titulo: 'Insufláveis', frase: 'Com a nossa animação ou alugados à parte.' },
  mascotes: { titulo: 'Mascotes', frase: 'Vão à festa para dançar, brincar e dar abraços.' },
  sobre: { titulo: 'Sobre nós', frase: `Animação infantil desde ${MARCA.desde}, com a Letícia e a equipa dela.` },
  orcamento: { titulo: 'Pedir orçamento', frase: 'Diga-nos a data, o local e quantas crianças. A mensagem segue pelo WhatsApp.' },
  contactos: { titulo: 'Contactos', frase: 'Fale connosco pelo WhatsApp, por telefone ou por email.' },
};

export const FACTOS = [
  { t: `Desde ${MARCA.desde}`, d: 'A animar festas de aniversário, batizados e escolas.' },
  { t: 'Uma equipa', d: 'Animadoras com formação feita por nós.' },
  { t: 'Perto de si', d: `${MARCA.localidade}, Póvoa de Varzim, Porto e arredores.` },
];

export const zonaTexto = () => `${MARCA.zona.slice(0, -1).join(', ')} e ${MARCA.zona[MARCA.zona.length - 1]}`;

/** O menu principal (o mesmo nas três; cada uma desenha-o à sua maneira). */
export const MENU = () => [
  { id: 'animacao', t: 'Animação', href: url('/animacao/') },
  { id: 'insuflaveis', t: 'Insufláveis', href: url('/insuflaveis/') },
  { id: 'sobre', t: 'Sobre nós', href: url('/sobre/') },
  { id: 'contactos', t: 'Contactos', href: url('/contactos/') },
];

/** Os canais de contacto: o número é público (está na bio do Instagram e nos panfletos). */
export const CANAIS = () => [
  { id: 'whatsapp', icone: 'whatsapp', t: 'WhatsApp', d: 'Enviar uma mensagem', href: waUrl(WA_GERAL), externo: true },
  { id: 'telefone', icone: 'telefone', t: 'Telefone', d: telLegivel(), nota: notaChamada(MARCA.telefone), href: telHref() },
  { id: 'email', icone: 'email', t: 'Email', d: MARCA.email, href: `mailto:${MARCA.email}` },
  { id: 'instagram', icone: 'instagram', t: 'Instagram', d: '@' + MARCA.instagram, href: instagramUrl(), externo: true },
];

/** Um canal: a ligação inteira, com o nome, o contacto e a nota da chamada (a lei pede-a junto do número). */
export const canalHtml = (c, classe) => `<a class="${classe}" href="${esc(c.href)}"${c.externo ? ' ' + FORA : ''}>
  <span class="${classe}__icone">${icone(c.icone)}</span>
  <span class="${classe}__texto"><strong>${esc(c.t)}</strong><span>${esc(c.d).replace('@', '<wbr>@')}</span>${c.nota ? `<small>${esc(c.nota)}</small>` : ''}</span>
  ${icone(c.externo ? 'setaCanto' : 'seta', `icone ${classe}__seta`)}
</a>`;

// A firma, o NIF e a morada só se pedem depois do site pago: até lá a pré-visualização mostra o nome da marca e a
// localidade, sem marcar a falta; o site final marca-a (e o teste FINAL=1 não o deixa sair assim).
const campo = (v, o, naPrevia) => (v ? esc(v) : CFG.previa && naPrevia ? esc(naPrevia) : porConfirmar(o));
const nifLi = () => (e.nif || !CFG.previa ? `\n  <li><span class="identificacao__rotulo">NIF</span> ${campo(e.nif, 'NIF')}</li>` : '');

/** Quem presta o serviço (a lei pede acesso fácil; o rodapé não a leva). */
export const identificacao = () => `<ul class="identificacao">
  <li><span class="identificacao__rotulo">Nome</span> ${campo(e.nome, 'nome ou firma', MARCA.nome)}</li>${nifLi()}
  <li><span class="identificacao__rotulo">Morada</span> ${campo(e.morada, 'morada', MARCA.localidade)}</li>
  <li><span class="identificacao__rotulo">Contacto</span> <a href="${telHref()}">${esc(telLegivel())}</a> (${esc(notaChamada(MARCA.telefone).toLowerCase())}) · <a href="mailto:${esc(MARCA.email)}">${esc(MARCA.email).replace('@', '<wbr>@')}</a></li>
</ul>`;

/** A linha discreta com quem presta o serviço, nos Contactos. */
export const identificacaoLinha = () => `<p class="identificacao-linha">${[campo(e.nome, 'nome ou firma', MARCA.nome), e.nif || !CFG.previa ? `NIF ${campo(e.nif, 'NIF')}` : '', campo(e.morada, 'morada', MARCA.localidade)].filter(Boolean).join(' · ')}</p>`;

// ——— o pedido de orçamento (o site.js escreve a mensagem e abre o WhatsApp; nada fica guardado no site) ———
const ESCOLHAS = [
  ['pack', 'Pack festa'], ['pinturas', 'Pinturas faciais'], ['baloes', 'Modelagem de balões'], ['insuflaveis', 'Insufláveis'],
  ['ateliers', 'Ateliers'], ['glitter', 'Glitter'], ['temas', 'Dia temático'], ['mascotes', 'Mascotes e personagens'],
  ['pipocas', 'Pipocas e algodão doce'], ['decoracao', 'Decoração'],
];
export function formOrcamento({ classe = 'pedido' } = {}) {
  const chips = ESCOLHAS.map(([id, n]) => `<label class="${classe}__chip"><input type="checkbox" name="atividade" value="${id}" data-nome="${esc(n)}"><span>${esc(n)}</span></label>`).join('');
  const opcoes = TIPOS.map((t) => `<optgroup label="${esc(t.nome)}">${MODELOS.filter((m) => m.tipo === t.id).map((m) => `<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</optgroup>`).join('');
  return `<form class="${classe}" data-pedido action="https://wa.me/${MARCA.whatsapp}" method="get" novalidate>
  <input type="hidden" name="text" value="${esc(WA_GERAL)}">
  <div class="${classe}__linha">
    <label class="${classe}__campo"><span class="${classe}__rotulo">Data da festa</span><input name="data" type="date"></label>
    <label class="${classe}__campo"><span class="${classe}__rotulo">Onde é?</span><input name="local" type="text" maxlength="80" autocomplete="address-level2" placeholder="Ex.: Vila do Conde"></label>
  </div>
  <div class="${classe}__linha">
    <label class="${classe}__campo"><span class="${classe}__rotulo">Quantas crianças?</span><input name="criancas" type="number" inputmode="numeric" min="1" step="1" placeholder="Mais ou menos"></label>
    <label class="${classe}__campo"><span class="${classe}__rotulo">Quantas horas?</span><select name="horas"><option value="">Ainda não sei</option><option>1 hora</option><option>2 horas</option><option>3 horas</option><option>4 horas</option><option>Mais de 4 horas</option></select></label>
  </div>
  <div class="${classe}__linha">
    <label class="${classe}__campo"><span class="${classe}__rotulo">Tema da festa</span><input name="tema" type="text" maxlength="80" placeholder="Ex.: unicórnios"></label>
    <label class="${classe}__campo"><span class="${classe}__rotulo">Nome da criança</span><input name="crianca" type="text" maxlength="60"></label>
  </div>
  <fieldset class="${classe}__grupo">
    <legend class="${classe}__rotulo">Que atividades?</legend>
    <div class="${classe}__chips">${chips}</div>
  </fieldset>
  <label class="${classe}__campo"><span class="${classe}__rotulo">Insuflável</span><select name="insuflavel"><option value="">Nenhum ou ainda não escolhi</option>${opcoes}</select></label>
  <label class="${classe}__campo"><span class="${classe}__rotulo">O seu nome</span><input name="nome" type="text" autocomplete="name" maxlength="80"></label>
  <label class="${classe}__campo"><span class="${classe}__rotulo">Mais alguma coisa?</span><textarea name="notas" rows="3" maxlength="800" placeholder="Ex.: é uma festa numa escola"></textarea></label>
  <div class="${classe}__fim">
    <button class="${classe}__enviar" type="submit">${icone('whatsapp')}<span>Enviar pelo WhatsApp</span></button>
    <p class="${classe}__nota">Abre o WhatsApp com a mensagem escrita. Nada fica guardado no site.</p>
  </div>
</form>`;
}

// ——— páginas legais (iguais nas três; noindex) ———
const semLivreResolucao = SEM_LIVRE_RESOLUCAO_LAZER.split(' Se formos nós')[0];
export const TERMOS = {
  titulo: 'Termos e condições',
  frase: 'As condições dos orçamentos e das reservas da Mundo das Cores.',
  html: () => `
<h2>1. Quem presta o serviço</h2>
${identificacao()}
<h2>2. Orçamentos e reservas</h2>
<p>Peça o orçamento pelo WhatsApp, por telefone ou por email, com a data, o local, quantas crianças e as atividades que quer. O orçamento diz o preço final, o que inclui e até quando é válido. A reserva fica feita quando a aceitar por escrito, por exemplo na mesma conversa.</p>
<p>${porConfirmar('o sinal, as formas de pagamento e o que acontece se a festa for cancelada ou mudar de data')}</p>
<h2>3. Desistir de uma reserva</h2>
<p>${esc(semLivreResolucao)}</p>
<h2>4. Insufláveis</h2>
<p>${porConfirmar('as regras de uso dos insufláveis e o que fica a cargo de quem os aluga sem animação')}</p>
<h2>5. Litígios e reclamações</h2>
${ralHtml({ ambito: 'local', concelhos: [MARCA.localidade] })}
<p>Pode também usar o <a href="${LIVRO_URL}" ${FORA}>Livro de Reclamações Eletrónico</a>.</p>`,
};

export const PRIVACIDADE = {
  titulo: 'Política de privacidade',
  frase: 'Que dados tratamos, para quê, e os seus direitos.',
  html: () => `
<h2>Quem trata os dados</h2>
${identificacao()}
<h2>Que dados e para quê</h2>
<ul>
  <li><strong>Pedidos de orçamento e mensagens:</strong> o nome, o número de telefone, os dados da festa (data, local, quantas crianças, o tema e o nome da criança, se o disser) e o que nos envia, para responder e fazer o orçamento (diligências pré-contratuais). Guardamos estas mensagens até 12 meses depois da última troca.</li>
  <li><strong>Reservas:</strong> o nome, o contacto, o local da festa e o NIF, se pedir fatura, para fazer a animação e passar a fatura (execução do contrato e obrigações fiscais). As faturas guardam-se 10 anos, como a lei fiscal obriga.</li>
  <li><strong>Fotografias:</strong> ${esc(FRASE_FOTOGRAFIAS)}</li>
  <li><strong>Este site</strong> não usa cookies nem estatísticas. O pedido de orçamento não guarda nada: só escreve a mensagem e abre o WhatsApp, onde decide se a envia.</li>
</ul>
<h2>A quem os damos</h2>
${destinatariosHtml({ alojamento: 'cloudflare', whatsapp: true }, { formato: 'lista' })}
<h2>Os seus direitos</h2>
<div class="direitos">
<p>Pode exercer os seus direitos pelo <a href="${waUrl(WA_GERAL)}" ${FORA}>WhatsApp</a> ou por email (<a href="mailto:${esc(MARCA.email)}">${esc(MARCA.email)}</a>). Respondemos no prazo de um mês (RGPD, art. 12.º, n.º 3).</p>
<ul>${DIREITOS.map((d) => `<li><strong>${esc(d.nome)}</strong>: ${esc(d.descricao)}</li>`).join('')}</ul>
<p>Se achar que o tratamento não cumpre a lei, pode reclamar à Comissão Nacional de Proteção de Dados: <a href="${CNPD_URL}" ${FORA}>cnpd.pt</a>.</p>
</div>`,
};

export const ERRO = {
  titulo: 'Esta página não existe.',
  frase: 'Pode ter mudado de sítio. Volte ao início ou veja a animação.',
};

export { GRUPOS };
