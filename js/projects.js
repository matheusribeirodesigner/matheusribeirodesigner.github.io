/*
  Conteúdo do portfólio. Para incluir um projeto:
  1. coloque os originais em assets/projects/<pasta>/01.jpg, 02.mp4…
  2. rode  python tools/otimizar-midia.py
  3. adicione o caso abaixo, apontando as pastas em `groups`.
*/
window.MR_CATEGORIES = {
  branding: 'Branding & Direção de Arte',
  eventos: 'Design para Eventos',
  social: 'Social Media & Digital',
  motion: 'Motion Design',
  print: 'Impressos & Grande Formato',
  web: 'Web & Landing Pages',
  ia: 'IA para Criação Visual & Vídeos',
};

// `rows` = mosaico da seção Trabalho (só nas campanhas em destaque).
window.MR_CASES = [
  {
    slug: 'uptown-10-anos', title: 'Uptown 10 Anos', cats: ['branding', 'motion', 'print', 'social', 'web'],
    cover: 'uptown-10-anos-branding/01',
    groups: [
      ['Identidade visual e aplicações', 'uptown-10-anos-branding'],
      ['Painel de LED', 'uptown-10-anos-painel-led'],
      ['Outdoor e testeira', 'uptown-10-anos-impressos'],
      ['Social media', 'uptown-10-anos-social'],
      ['Digital', 'uptown-10-anos-web'],
    ],
    rows: [
      ['uptown-10-anos-branding/01', 'uptown-10-anos-social/01', 'uptown-10-anos-branding/03'],
      ['uptown-10-anos-painel-led/01', 'uptown-10-anos-impressos/01'],
    ],
  },
  {
    slug: 'brilho-de-natal', title: 'Brilho de Natal', cats: ['branding', 'eventos', 'motion', 'print'],
    cover: 'brilho-de-natal-kv/01',
    groups: [
      ['Key visual', 'brilho-de-natal-kv'],
      ['Era uma vez na neve', 'brilho-de-natal-neve'],
      ['Painel de LED', 'brilho-de-natal-painel-led'],
      ['Outdoor, vitrine e totens', 'brilho-de-natal-grande-formato'],
    ],
    rows: [
      ['brilho-de-natal-kv/01', 'brilho-de-natal-painel-led/01'],
      ['brilho-de-natal-grande-formato/02', 'brilho-de-natal-grande-formato/03', 'brilho-de-natal-grande-formato/01'],
    ],
  },
  {
    slug: 'kpop-day', title: 'K-pop Day', cats: ['eventos', 'print'],
    cover: 'kpop-day/02',
    groups: [['Identidade do evento', 'kpop-day'], ['Outdoor', 'kpop-day-outdoor']],
    rows: [['kpop-day/02', 'kpop-day-outdoor/01'], ['kpop-day/01', 'kpop-day/03', 'kpop-day/05']],
  },
  {
    slug: 'csa', title: 'CSA', cats: ['eventos', 'social'],
    cover: 'csa-ultimo-santo/01',
    groups: [
      ['Kalango 2.0', 'csa-kalango-20'],
      ['O Último Santo', 'csa-ultimo-santo'],
      ['Canecas e tirantes', 'csa-canecas-tirantes'],
    ],
    rows: [['csa-kalango-20/01', 'csa-ultimo-santo/01', 'csa-canecas-tirantes/02', 'csa-ultimo-santo/02', 'csa-kalango-20/06']],
  },
  {
    slug: 'samba-no-baixo', title: 'Samba no Baixo', cats: ['eventos', 'motion'],
    cover: 'samba-no-baixo/02',
    groups: [['Social media', 'samba-no-baixo'], ['Painel de LED', 'samba-no-baixo-painel-led']],
  },
  { slug: 'clinicou-brasao', title: 'Brasão Clinicou Med Estácio', cats: ['ia'], groups: [['Vídeo com IA', 'clinicou-brasao']] },
  { slug: 'festival-de-inverno', title: 'Festival de Inverno', cats: ['eventos'], groups: [['Peças do evento', 'festival-de-inverno']] },
  { slug: 'telao-uff', title: 'Telão UFF', cats: ['motion'], groups: [['Telão', 'telao-uff']] },
  { slug: 'cruzeiro-kalango-2026', title: 'Cruzeiro 2026 Kalango', cats: ['social'], groups: [['Social media e save the date', 'cruzeiro-kalango-2026']] },
  { slug: 'playcity', title: 'Playcity', cats: ['print', 'web'], cover: 'playcity-sinalizacao/03', groups: [['Sinalização do parque', 'playcity-sinalizacao'], ['Site', 'site-playcity']] },
  { slug: 'vinheta-copa-do-mundo', title: 'Vinheta Copa do Mundo', cats: ['motion'], groups: [['Vinheta', 'vinheta-copa-do-mundo']] },
  { slug: 'o-som-dos-nossos-talentos', title: 'O Som dos Nossos Talentos', cats: ['eventos'], groups: [['Peças do evento', 'o-som-dos-nossos-talentos']] },
  { slug: 'gaba', title: 'GABA Wellness Club e GABA Week', cats: ['social'], cover: 'gaba-week/04', groups: [['GABA Wellness Club', 'gaba-wellness-club'], ['GABA Week', 'gaba-week']] },
  { slug: 'estacio-ia', title: 'Estácio', cats: ['ia'], groups: [['Vídeo com IA', 'estacio-ia']] },
  { slug: 'mundial-de-clubes-arena', title: 'Mundial de Clubes, Arena Uptown', cats: ['branding'], cover: 'mundial-de-clubes-arena/03', groups: [['Key visual e campanha', 'mundial-de-clubes-arena']] },
  { slug: 'pascoa', title: 'Páscoa', cats: ['motion'], groups: [['Painel de LED, telão e pirulito', 'pascoa-painel-led']] },
  { slug: 'olimpo-300', title: '300 Olimpo, CCC 2026', cats: ['eventos'], groups: [['Caneca e tirante', 'olimpo-300']] },
  { slug: 'ufrj-ia', title: 'UFRJ', cats: ['ia'], groups: [['Vídeo com IA', 'ufrj-ia']] },
  { slug: 'mapa-animado-rj', title: 'Mapa Animado do Rio de Janeiro', cats: ['motion'], groups: [['Animação', 'mapa-animado-rj']] },
  { slug: 'clinicou-110', title: 'Clinicou 110', cats: ['eventos'], cover: 'clinicou-110/03', groups: [['Canecas e tirantes', 'clinicou-110']] },
  { slug: 'festa-de-15-anos', title: 'Festa de 15 Anos', cats: ['motion'], groups: [['Painel de LED', 'festa-de-15-anos-painel-led']] },
  { slug: 'escola-parque', title: 'Escola Parque', cats: ['eventos'], groups: [['Canecas e tirantes', 'escola-parque']] },
  { slug: 'vinheta-uff-med', title: 'Vinheta UFF Med 26.1', cats: ['ia', 'motion'], groups: [['Vinheta com IA', 'vinheta-uff-med']] },
  { slug: 'pio-xi', title: 'PIO XI', cats: ['eventos'], groups: [['Canecas e tirantes', 'pio-xi']] },
  { slug: 'spw', title: 'SPW', cats: ['web'], groups: [['Site', 'spw']] },
  { slug: 'rock-na-calcada', title: 'Rock na Calçada', cats: ['print'], groups: [['Brindes e adesivos', 'rock-na-calcada-brindes']] },
];

// Peças que passam pelo túnel da abertura, da mais próxima à mais distante.
window.MR_TUNNEL = [
  'kpop-day/01', 'brilho-de-natal-kv/01', 'uptown-10-anos-branding/03', 'csa-ultimo-santo/01',
  'o-som-dos-nossos-talentos/01', 'csa-kalango-20/01', 'clinicou-brasao/01', 'festival-de-inverno/01',
  'kpop-day/03', 'cruzeiro-kalango-2026/01', 'telao-uff/01', 'gaba-week/04', 'pascoa-painel-led/01',
  'uptown-10-anos-painel-led/01', 'estacio-ia/01', 'csa-kalango-20/06', 'mundial-de-clubes-arena/03',
];
