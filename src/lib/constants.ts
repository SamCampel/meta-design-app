export type Area = 'ig' | 'tt' | 'cli' | 'port';

/**
 * O app é pensado para designers, mas qualquer profissional pode usar a meta financeira.
 * As quatro áreas são as mesmas no banco; só o nome muda conforme a profissão.
 */
export type Profession = 'design' | 'outro';

export const PROFESSIONS: { value: Profession; label: string }[] = [
  { value: 'design', label: 'Design' },
  { value: 'outro', label: 'Outra área' },
];

export type AreaInfo = { name: string; short: string; color: string };

const AREA_COLORS: Record<Area, string> = { ig: '#D6336C', tt: '#2F9E9E', cli: '#E0A100', port: '#6C5CE7' };

const AREA_NAMES: Record<Profession, Record<Area, { name: string; short: string }>> = {
  design: {
    ig: { name: 'Instagram', short: 'IG' },
    tt: { name: 'TikTok', short: 'TT' },
    cli: { name: 'Clientes', short: 'CL' },
    port: { name: 'Portfólio/estudo', short: 'PF' },
  },
  outro: {
    ig: { name: 'Divulgação', short: 'DV' },
    tt: { name: 'Entregas', short: 'EN' },
    cli: { name: 'Clientes', short: 'CL' },
    port: { name: 'Estudo', short: 'ES' },
  },
};

export const AREA_KEYS: Area[] = ['ig', 'tt', 'cli', 'port'];

export function areasFor(p: Profession = 'design'): Record<Area, AreaInfo> {
  const names = AREA_NAMES[p] ?? AREA_NAMES.design;
  return Object.fromEntries(AREA_KEYS.map((a) => [a, { ...names[a], color: AREA_COLORS[a] }])) as Record<Area, AreaInfo>;
}

/** Verde-limão da marca (o mesmo do ponto da logo): destaque padrão do app. */
export const BRAND = '#D8FE07';
/** Verde anterior. Perfis que ainda o têm salvo passam a usar o novo. */
export const LEGACY_BRAND = '#CDF24B';
/** Versão clara do verde, para formas de fundo. */
export const BRAND_SOFT = '#EAFE7A';

export const APP_COLORS = [BRAND, '#FF4D2E', '#D6336C', '#7048E8', '#1C7ED6', '#0CA678', '#E8590C', '#212529'];

const DEFAULT_HABITS: Record<Profession, { title: string; area: Area }[]> = {
  design: [
    { title: 'Postar ou programar conteúdo', area: 'ig' },
    { title: 'Gravar ou editar 1 vídeo pro TikTok', area: 'tt' },
    { title: '30 min de estudo de design', area: 'port' },
    { title: 'Responder clientes e prospectar 1 contato', area: 'cli' },
  ],
  outro: [
    { title: 'Divulgar meu trabalho (post, story ou indicação)', area: 'ig' },
    { title: 'Avançar 1 entrega em andamento', area: 'tt' },
    { title: '30 min de estudo da minha área', area: 'port' },
    { title: 'Responder clientes e prospectar 1 contato', area: 'cli' },
  ],
};

export function defaultHabits(p: Profession = 'design') {
  return DEFAULT_HABITS[p] ?? DEFAULT_HABITS.design;
}

/** Textos de exemplo que mudam com a profissão. */
export const COPY: Record<Profession, { service: string; task: string; ideasSubtitle: string }> = {
  design: { service: 'Ex: capa de single', task: 'Ex: gravar reels do poster', ideasSubtitle: 'Ideias de conteúdo para o Instagram e o TikTok.' },
  outro: { service: 'Ex: consultoria, aula, projeto', task: 'Ex: enviar orçamento', ideasSubtitle: 'Ideias para divulgar seu trabalho e achar clientes.' },
};

export type IdeaBank = Record<string, { area: Area; format: string; list: string[] }>;

export function ideasFor(p: Profession = 'design'): IdeaBank {
  return p === 'outro' ? IDEAS_GENERAL : IDEAS;
}

const IDEAS_GENERAL: IdeaBank = {
  'Bastidores': {
    area: 'ig',
    format: 'Stories ou vídeo curto 9:16',
    list: [
      'Mostre um dia normal de trabalho em 5 cenas',
      'Antes e depois de uma entrega recente (com permissão do cliente)',
      'As ferramentas que você usa todo dia e por quê',
      'Como você organiza a semana para dar conta de tudo',
      'Um erro que você cometeu no começo e o que aprendeu',
    ],
  },
  'Autoridade': {
    area: 'ig',
    format: 'Carrossel 4:5 ou post único',
    list: [
      '3 dúvidas que todo cliente faz, respondidas',
      'Um mito da sua área que você quer derrubar',
      'Checklist gratuito de algo que você domina',
      'Passo a passo de como você resolve um problema comum',
      'O que diferencia um trabalho bom de um mediano na sua área',
    ],
  },
  'Prova social': {
    area: 'ig',
    format: 'Post com depoimento ou estudo de caso',
    list: [
      'Print (autorizado) de um elogio de cliente com o contexto do projeto',
      'Estudo de caso: problema, solução e resultado em 4 telas',
      'Números do seu trabalho no último mês',
      'Peça para um cliente gravar 15 segundos falando do resultado',
    ],
  },
  'Prospecção': {
    area: 'cli',
    format: 'Ação direta, sem post',
    list: [
      'Mande mensagem para 3 ex-clientes perguntando como estão',
      'Peça uma indicação para o último cliente satisfeito',
      'Monte uma oferta pacote com preço fechado',
      'Liste 10 empresas que você gostaria de atender e contate 1 hoje',
      'Atualize seu portfólio ou apresentação com o trabalho mais recente',
    ],
  },
};

const IDEAS: IdeaBank = {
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
