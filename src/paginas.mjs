// A lista de páginas, igual nas três propostas: cada proposta só dá o corpo de cada uma.
import { ldInicio, ldMigalhas } from './layout.mjs';
import { TERMOS, PRIVACIDADE, PAGINAS } from './conteudo.mjs';

/**
 * @param {{ inicio: () => string, animacao: () => string, insuflaveis: () => string, sobre: () => string,
 *   orcamento: () => string, contactos: () => string, legal: (doc) => string, erro: () => string }} r
 */
export const paginas = (r) => [
  { caminho: '/', id: 'inicio', inicio: true, corpo: r.inicio(), ld: ldInicio() },
  { caminho: '/animacao/', id: 'animacao', titulo: PAGINAS.animacao.titulo, descricao: 'Pinturas faciais, modelagem de balões, ateliers, dias temáticos, jogos e extras para festas infantis. Escolha o pack festa ou junte atividades.', corpo: r.animacao(), ld: ldMigalhas(['Animação', '/animacao/']) },
  { caminho: '/insuflaveis/', id: 'insuflaveis', titulo: PAGINAS.insuflaveis.titulo, descricao: 'Insufláveis para festas e eventos: castelos com escorrega, aquáticos e touro mecânico. Com a nossa animação ou alugados à parte.', corpo: r.insuflaveis(), ld: ldMigalhas(['Insufláveis', '/insuflaveis/']) },
  { caminho: '/sobre/', id: 'sobre', titulo: PAGINAS.sobre.titulo, descricao: 'A Mundo das Cores: animação infantil desde 2023 em Vila do Conde e arredores, com a Letícia e a equipa dela.', corpo: r.sobre(), ld: ldMigalhas(['Sobre nós', '/sobre/']) },
  { caminho: '/orcamento/', id: 'orcamento', titulo: PAGINAS.orcamento.titulo, descricao: 'Peça um orçamento para a festa: a data, o local, quantas crianças e as atividades. A mensagem segue pelo WhatsApp.', corpo: r.orcamento(), ld: ldMigalhas(['Pedir orçamento', '/orcamento/']) },
  { caminho: '/contactos/', id: 'contactos', titulo: PAGINAS.contactos.titulo, descricao: 'Fale com a Mundo das Cores pelo WhatsApp, por telefone (938 039 513) ou por email.', corpo: r.contactos(), ld: ldMigalhas(['Contactos', '/contactos/']) },
  { caminho: '/termos/', id: 'legal', titulo: TERMOS.titulo, descricao: TERMOS.frase, corpo: r.legal(TERMOS), indexar: false },
  { caminho: '/privacidade/', id: 'legal', titulo: PRIVACIDADE.titulo, descricao: PRIVACIDADE.frase, corpo: r.legal(PRIVACIDADE), indexar: false },
  { caminho: '/404.html', id: 'erro', titulo: 'Página não encontrada', corpo: r.erro(), indexar: false },
];
