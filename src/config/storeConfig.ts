export interface OpeningScheduleDay {
  dayOfWeek: number; // 0 = Domingo ... 6 = Sabado
  label: string;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  isOpen: boolean;
}

export interface StoreConfig {
  storeName: string;
  tagline: string;
  mission: string;
  cityState: string;
  menuDoDiaUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  intranetOrdersEndpoint: string;
  intranetLeadsEndpoint: string;
  supabasePublishableKey: string;
  storeAddress: string;
  storeAddressShort: string;
  googleMapsUrl: string;
  wazeUrl: string;
  openingHours: {
    summary: string;
    weekdaysLabel: string;
    closedLabel: string;
    note: string;
  };
  openingSchedule: OpeningScheduleDay[];
  instagramUrl: string;
  instagramHandle: string;
  minimumOrderAdvanceHours: number;
  googleRating: string;
  googleReviewsCount: number;
}

const DEFAULT_SUPABASE_REST_BASE = 'https://ufkoewlbrmchisnsvovd.supabase.co/rest/v1';

export const storeConfig: StoreConfig = {
  storeName: 'Bola de Grude Doceria e Café',
  tagline: 'O doce encontro do seu dia.',
  mission:
    'Transformar ingredientes selecionados e receitas artesanais em pausas acolhedoras que adoçam o dia e aproximam pessoas em Muzambinho.',
  cityState: 'Muzambinho/MG',

  // Link externo do Cardápio do Dia (configurável via .env ou diretamente aqui)
  menuDoDiaUrl:
    import.meta.env.VITE_MENU_DO_DIA_URL?.trim() || 'https://cardapio.boladegrude.com.br',

  // WhatsApp oficial da doceria (somente dígitos com DDI 55 + DDD)
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER?.trim() || '5535991787870',
  whatsappDisplay: '(35) 99178-7870',

  // Webhooks / Endpoints da Intranet (conectados diretamente ao Supabase da Intranet ou webhook externo)
  intranetOrdersEndpoint:
    import.meta.env.VITE_INTRANET_ORDERS_WEBHOOK_URL?.trim() ||
    `${DEFAULT_SUPABASE_REST_BASE}/encomendas`,
  intranetLeadsEndpoint:
    import.meta.env.VITE_INTRANET_LEADS_WEBHOOK_URL?.trim() ||
    `${DEFAULT_SUPABASE_REST_BASE}/clube_doce_leads`,
  supabasePublishableKey:
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    'sb_publishable_d1xPd-_qY4-8lgbuzcoq_w_nYswll-r',

  // Endereço físico & Rotas
  storeAddress: 'Rua João Pessoa, 247 — Centro, Muzambinho - MG, 37890-000',
  storeAddressShort: 'Rua João Pessoa, 247 • Centro, Muzambinho/MG',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Bola+de+Grude+Doceria+e+Cafe+Rua+Joao+Pessoa+247+Muzambinho+MG',
  wazeUrl: 'https://waze.com/ul?ll=-21.3756,-46.5262&navigate=yes',

  // Horários de funcionamento
  openingHours: {
    summary: 'Terça a Sábado, das 13h30 às 19h',
    weekdaysLabel: 'Terça a Sábado: 13h30 às 19h',
    closedLabel: 'Domingo e Segunda: Fechado (produção e descanso)',
    note: 'Retiradas de encomendas agendadas conforme combinado pelo WhatsApp.',
  },

  // Agenda usada pelo indicador dinâmico de status aberto/fechado (Horário de Brasília)
  openingSchedule: [
    { dayOfWeek: 0, label: 'Domingo', openHour: 0, openMinute: 0, closeHour: 0, closeMinute: 0, isOpen: false },
    { dayOfWeek: 1, label: 'Segunda-feira', openHour: 0, openMinute: 0, closeHour: 0, closeMinute: 0, isOpen: false },
    { dayOfWeek: 2, label: 'Terça-feira', openHour: 13, openMinute: 30, closeHour: 19, closeMinute: 0, isOpen: true },
    { dayOfWeek: 3, label: 'Quarta-feira', openHour: 13, openMinute: 30, closeHour: 19, closeMinute: 0, isOpen: true },
    { dayOfWeek: 4, label: 'Quinta-feira', openHour: 13, openMinute: 30, closeHour: 19, closeMinute: 0, isOpen: true },
    { dayOfWeek: 5, label: 'Sexta-feira', openHour: 13, openMinute: 30, closeHour: 19, closeMinute: 0, isOpen: true },
    { dayOfWeek: 6, label: 'Sábado', openHour: 13, openMinute: 30, closeHour: 19, closeMinute: 0, isOpen: true },
  ],

  instagramUrl: 'https://www.instagram.com/boladegrude/',
  instagramHandle: '@boladegrude',

  // Antecedência mínima padrão para encomendas (em horas)
  minimumOrderAdvanceHours: 24,

  // Prova social no Google
  googleRating: '4,9',
  googleReviewsCount: 180,
};
