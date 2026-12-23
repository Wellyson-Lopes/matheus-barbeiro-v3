export const SHOP = 'Luis Felipe Barbearia';
export const BOOK = 'https://apps.apple.com/br/app/luis-felipe-barbearia/id6762196941';
export const WA = 'https://wa.me/5583991139159?text=';
const link = lines => WA + encodeURIComponent(lines.join('\n'));

// Mensagens que o cliente envia pelo WhatsApp (*texto* aparece em negrito).
const agendar = (abertura, itens) => link([
  'Olá, Matheus! Tudo bem?',
  '',
  abertura,
  '',
  ...itens,
  '• *Nome:* ',
  '• *Melhor dia:* ',
  '• *Melhor horário:* ',
  '',
  'Pode me confirmar a disponibilidade e o valor? Obrigado!',
]);

export const WA_BOOK = agendar('Conheci seu trabalho pelo site e quero *reservar um horário* com você.', ['• *Serviço:* ']);
export const IG = 'https://www.instagram.com/esseematheus';

// frase própria de cada serviço
const PEDIDOS = {
  'Corte e barba': 'quero dar aquele trato completo de *corte e barba*, com acabamento na régua.',
  'Depilação na cera': 'quero agendar a *depilação na cera* (ouvido e nariz), para um acabamento limpo.',
  'Hidratação': 'quero agendar uma *hidratação* e sair daí renovado.',
  'Limpeza de pele': 'quero agendar uma *limpeza de pele* e cuidar do visual por completo.',
  'Pigmentação': 'quero agendar uma *pigmentação*, com aquele cuidado nos detalhes.',
  'Selagem': 'quero agendar uma *selagem* no cabelo.',
  'Sobrancelha': 'quero agendar o design da *sobrancelha* e valorizar a expressão.',
};
export const waService = s => agendar(`Vim pelo site e ${PEDIDOS[s] ?? `quero agendar: *${s}*.`}`, []);

const curso = (frase, perguntas) => [
  'Olá, Matheus! Tudo bem?',
  '',
  frase,
  '',
  'Gostaria de saber:',
  ...perguntas.map(q => '• ' + q),
  '',
  '• *Meu nome:* ',
  '• *Minha cidade:* ',
  '',
  'Fico no aguardo. Obrigado!',
].join('\n');

export const WA_COURSE = WA + encodeURIComponent(curso(
  'Conheci seu trabalho pelo site e tenho interesse no *curso de barbeiro*.',
  ['O que é ensinado no curso', 'Datas, horários e duração', 'Investimento e formas de pagamento', 'Se ainda há vagas'],
));
export const ADDRESS = ['Empresarial Mundo Plaza', 'R. José Bonifácio, 170 · Centro', 'Campina Grande-PB', 'CEP 58400-250'];
const PLACE = encodeURIComponent('Empresarial Mundo Plaza, R. José Bonifácio, 170 - Centro, Campina Grande - PB, 58400-250');
export const MAPS_ROUTE = `https://www.google.com/maps/dir/?api=1&destination=${PLACE}`;

// Quando a foto de um serviço existir em public/img/servicos/, escreva o nome dele aqui (ex.: 'selagem').
export const PHOTOS = ['selagem', 'limpeza-de-pele', 'hidratacao', 'pigmentacao', 'depilacao-na-cera', 'sobrancelha', 'corte-e-barba'];
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '-');

export const SERVICES = [
  { n: 'Corte e barba', d: 'O clássico, bem feito. Corte e barba na régua.', a: '#e5584a', v: '3-tesoura' },
  { n: 'Depilação na cera', d: 'Depilação na cera de ouvido e nariz.', a: '#f08a6a', v: '1-cadeira' },
  { n: 'Hidratação', d: 'Hidratação para sair daqui renovado.', a: '#78b4f0', v: '4-anel' },
  { n: 'Limpeza de pele', d: 'Cuidado com a pele, parte da experiência completa.', a: '#7fd1c1', v: '1-cadeira' },
  { n: 'Pigmentação', d: 'Pigmentação feita com atenção ao detalhe.', a: '#c98cf0', v: '2-maquinas' },
  { n: 'Selagem', d: 'Vamos de selagem aqui em Campina Grande.', a: '#e0a43a', v: '2-maquinas' },
  { n: 'Sobrancelha', d: 'O acabamento que muda a expressão.', a: '#e8d27a', v: '3-tesoura' },
];

export const REELS = [
  ['post_4.jpg', 'Selagem', 'Dgn1VhdhZAK', 'Vamos de selagem aqui em Campina Grande'],
  ['post_5.jpg', 'Reel', 'DggYJuqMRkY', 'Não dá pra competir com quem tá se divertindo'],
  ['post_7.jpg', 'Reel', 'DgIf5W7hx5Z', 'Vida de um barbeiro'],
  ['post_8.jpg', 'Dica de estilo', 'DfzngA4BjoL', 'Dica de estilo de barba caso sua barba esteja falhada'],
  ['post_10.jpg', 'Atendimento', 'De8-8MNRvF1', 'Dia de atendimento aqui em Campina Grande'],
  ['post_11.jpg', 'Atendimento', 'Det_1b6hQek', 'O céu existe'],
  ['post_12.jpg', 'Botox capilar', 'Derok6ZBWJb', 'Bora de atendimento: botox capilar'],
  ['post_9.jpg', 'Atendimento', 'DfhZsa8BEGX', 'Vamos de atendimento aqui em Campina Grande'],
  ['post_6.jpg', 'Atendimento', 'DgcKLRohtpC', 'Dia de atendimento aqui na barbearia'],
];

export const COURSE_OPTS = [
  ['Informações do curso', curso('Vim pelo site e gostaria de *conhecer melhor o seu curso de barbeiro*.',
    ['Conteúdo das aulas', 'Datas, horários e duração', 'Investimento e formas de pagamento'])],
  ['Começar do zero', curso('Vim pelo site e quero *aprender a profissão do zero* para começar a faturar como barbeiro.',
    ['Se o curso é indicado para quem nunca cortou cabelo', 'Que materiais eu preciso ter', 'Datas, duração e investimento'])],
  ['Já sou barbeiro', curso('Vim pelo site. *Já trabalho como barbeiro* e quero evoluir minha técnica e meus resultados.',
    ['O que o curso acrescenta para quem já atende', 'Datas, horários e duração', 'Investimento e formas de pagamento'])],
];
