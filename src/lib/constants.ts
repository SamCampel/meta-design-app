export type Area = 'ig' | 'tt' | 'cli' | 'port';

export const AREAS: Record<Area, { name: string; short: string; color: string }> = {
  ig: { name: 'Instagram', short: 'IG', color: '#D6336C' },
  tt: { name: 'TikTok', short: 'TT', color: '#2F9E9E' },
  cli: { name: 'Clientes', short: 'CL', color: '#E0A100' },
  port: { name: 'Portfólio/estudo', short: 'PF', color: '#6C5CE7' },
};

export const AREA_KEYS = Object.keys(AREAS) as Area[];

/** Verde-limão da marca: destaque padrão do app. */
export const BRAND = '#CDF24B';

export const APP_COLORS = [BRAND, '#FF4D2E', '#D6336C', '#7048E8', '#1C7ED6', '#0CA678', '#E8590C', '#212529'];

export const DEFAULT_HABITS: { title: string; area: Area }[] = [
  { title: 'Postar ou programar conteúdo', area: 'ig' },
  { title: 'Gravar ou editar 1 vídeo pro TikTok', area: 'tt' },
  { title: '30 min de estudo de design', area: 'port' },
  { title: 'Responder clientes e prospectar 1 contato', area: 'cli' },
];

export const IDEAS: Record<string, { area: Area; format: string; list: string[] }> = {
  'IG · Identidade visual': {
    area: 'ig',
    format: 'Carrossel 4:5 com 6 a 8 telas',
    list: [
      'Rebrand fictício de uma padaria do seu bairro: logo, paleta e embalagem',
      'Carrossel "antes e depois" de uma marca que você redesenharia',
      'Mostre o processo de um logo: rascunho, vetor, aplicação',
      'Identidade visual completa para uma marca de café inventada',
      'Carrossel explicando a escolha de cada cor de uma paleta',
      'Mockups da mesma marca em 5 superfícies diferentes',
    ],
  },
  'IG · Posters': {
    area: 'ig',
    format: 'Post único 4:5 ou série em grade',
    list: [
      'Série de 3 posters tipográficos com a mesma palavra em estilos diferentes',
      'Poster de filme alternativo em estilo suíço',
      'Poster de evento fictício usando só formas geométricas',
      'Desafio: 1 poster por dia com uma cor só',
      'Poster com tipografia experimental distorcida',
      'Recrie um poster clássico com a sua linguagem visual',
    ],
  },
  'IG · Merch': {
    area: 'ig',
    format: 'Carrossel com mockups + reels curto',
    list: [
      'Coleção de camisetas para uma banda fictícia',
      'Mockup de boné, ecobag e adesivos de uma mesma marca',
      'Estampa inspirada na sua cidade',
      'Linha de merch para um artista independente local',
      'Carrossel mostrando a estampa do sketch ao produto',
      'Pack de adesivos com a sua identidade pessoal',
    ],
  },
  'IG · Design musical': {
    area: 'ig',
    format: 'Post 1:1 + stories animados',
    list: [
      'Capa de single para um artista que você curte (redesign)',
      'Capa de álbum + 3 visualizers para stories',
      'Pôster de turnê fictício',
      'Como o lo-fi parece visualmente? Capa inspirada em um gênero',
      'Kit visual de lançamento: capa, story, post de contagem',
      'Redesenhe a capa de um álbum clássico com outra estética',
    ],
  },
  'TikTok · Design de posts': {
    area: 'tt',
    format: 'Vídeo 9:16 de 15 a 45 s, com gancho nos 2 primeiros segundos',
    list: [
      'Timelapse fazendo um post do zero em 30 segundos',
      '"Arrumando o design ruim de um post": antes e depois',
      '3 erros que deixam um post amador',
      'O template que eu uso para carrosséis',
      'Transformando um texto chato em post bonito',
      'Tipografia: combinando fontes ao vivo',
      'POV: o cliente pediu "algo moderno"',
      'Refazendo posts enviados por seguidores',
    ],
  },
};
