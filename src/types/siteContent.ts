export interface ClassicProduct {
  id: string;
  name: string;
  tag: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  context: string;
  rating: number;
  text: string;
  authorPhotoUrl?: string;
  relativeTime?: string;
  reviewUrl?: string;
  source?: 'google' | 'manual';
}

export interface ExperiencePillar {
  id: string;
  icon: 'coffee' | 'dice' | 'heart';
  title: string;
  description: string;
}

/* =================================================
   MENU FESTA — BOLOS, DOCINHOS E CATEGORIAS CUSTOM
   ================================================= */

export interface CakeSizeOption {
  id: string;
  label: string; // Ex.: "Tamanho P"
  aro: string; // Ex.: "15 cm"
  pesoAproximado: string; // Ex.: "2 kg"
  fatias: string; // Ex.: "10 a 13 fatias"
  priceSemFruta: number;
  priceMorango: number;
  priceAbacaxi: number;
}

export interface CakeFillingOption {
  id: string;
  name: string;
  cannotCombine: boolean; // (*) Não é possível combinar esses recheios
}

export interface CakeFrostingOption {
  id: string;
  name: string;
  note?: string;
}

export interface PartySweetTier {
  id: string;
  name: string; // Ex.: "Brigadeiros Tradicionais"
  flavors: string; // Lista separada por vírgula
  price25: number; // Total para 25 un
  price50: number; // Total para 50 un
  price100: number; // Total para 100 un
  image?: string;
}

export interface MiniPopcornConfig {
  enabled: boolean;
  name: string;
  unitPrice: number;
  minQty: number;
  description: string;
  image?: string;
}

export interface CustomOrderItem {
  id: string;
  name: string;
  description?: string;
  image?: string;
  price?: number;
}

export interface CustomOrderCategory {
  id: string;
  name: string; // Ex.: "Torta Inteira", "Caixa de Presente", "Catálogo Sazonal (Natal/Páscoa)"
  description: string;
  pickupOnly: boolean; // true para tortas inteiras
  enabled: boolean; // true = disponível no site; false = oculta no formulário de encomendas
  coverImage?: string;
  items: string[];
  visualItems?: CustomOrderItem[];
  sizes: string[];
}

export interface OrderRulesConfig {
  minAdvanceDays: number; // Padrão: 3 dias
  blockedWeekdays: number[]; // 0 = Dom, 1 = Seg, 2 = Ter ... (Padrão: [0, 1, 2])
  depositPercent: number; // Padrão: 50%
  importantNotes: string[];
  cakeSizeFootnote: string;
  cakeDecorationNote: string;
  cakePickupOnlyNote: string;
}

export interface SiteContent {
  store: {
    storeName: string;
    tagline: string;
    mission: string;
    cityState: string;
    menuDoDiaUrl: string;
    whatsappNumber: string;
    whatsappDisplay: string;
    storeAddress: string;
    storeAddressShort: string;
    googleMapsUrl: string;
    wazeUrl: string;
    instagramUrl: string;
    instagramHandle: string;
    openingSummary: string;
    weekdaysLabel: string;
    closedLabel: string;
    openHour: number;
    openMinute: number;
    closeHour: number;
    closeMinute: number;
    openWeekdays: number[]; // Ex.: [2, 3, 4, 5, 6]
    googleRating: string;
    googleReviewsCount: number;
    googlePlaceId?: string;
    googleReviewsLastSync?: string;
  };
  hero: {
    headlinePrefix: string;
    headlineHighlight: string;
    subheadline: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    badgeNote: string;
    backgroundImage: string;
    backgroundImageAlt: string;
  };
  classicsSection: {
    kicker: string;
    title: string;
    subtitle: string;
    products: ClassicProduct[];
  };
  ordersSection: {
    kicker: string;
    title: string;
    subtitle: string;
    enableCakeBuilder: boolean;
    enablePartySweets: boolean;
    cakeCoverImage?: string;
    sweetsCoverImage?: string;
    cakeSizes: CakeSizeOption[];
    cakeBatters: string[];
    cakeFillings: CakeFillingOption[];
    cakeFrostings: CakeFrostingOption[];
    partySweetTiers: PartySweetTier[];
    miniPopcorn: MiniPopcornConfig;
    customCategories: CustomOrderCategory[];
    rules: OrderRulesConfig;
  };
  clubeDoceSection: {
    badge: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
  };
  experienceSection: {
    kicker: string;
    title: string;
    description: string;
    mainPhoto: string;
    topSidePhoto: string;
    bottomSidePhoto: string;
    pillars: ExperiencePillar[];
    reviewsKicker: string;
    reviewsTitle: string;
    reviews: CustomerReview[];
  };
  footer: {
    description: string;
  };
}
