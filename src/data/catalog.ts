export interface ClassicProduct {
  id: string;
  name: string;
  tag: string;
  description: string;
  image: string;
  imageAlt: string;
}

export type OrderCategory =
  | 'Torta / Bolo Inteiro'
  | 'Caixa de Presente'
  | 'Kit Festa / Docinhos'
  | 'Catálogo Sazonal (Natal/Páscoa)'
  | 'Outro';

export interface CustomerReview {
  id: string;
  author: string;
  context: string;
  rating: number;
  text: string;
}

export const CLASSIC_PRODUCTS: ClassicProduct[] = [
  {
    id: 'brigadeiros-artesanais',
    name: 'Brigadeiros Artesanais',
    tag: 'Clássico da casa',
    description:
      'Ponto cremoso de panela, chocolate nobre e textura que derrete na boca em sabores tradicionais e especiais.',
    image: '/images/produtos/brigadeiros.jpg',
    imageAlt: 'Brigadeiros artesanais cremosos com granulado nobre na Bola de Grude',
  },
  {
    id: 'bombom-de-morango',
    name: 'Bombom de Morango',
    tag: 'Mais pedido',
    description:
      'Morango fresco selecionado, envolto em brigadeiro branco aveludado e casquinha fina de chocolate meio amargo.',
    image: '/images/produtos/bombom-morango.jpg',
    imageAlt: 'Bombom de morango partido ao meio mostrando morango fresco e casquinha de chocolate',
  },
  {
    id: 'grand-gateau',
    name: 'Grand Gateau com Calda Quente',
    tag: 'Experiência na mesa',
    description:
      'Bolinho quente de chocolate com sorvete cremoso, castanhas crocantes, morangos frescos e calda brilhante.',
    image: '/images/produtos/grand-gateau.jpg',
    imageAlt: 'Grand Gateau artesanal com calda quente de chocolate, sorvete e morangos frescos',
  },
  {
    id: 'palha-italiana',
    name: 'Palha Italiana Artesanal',
    tag: 'Para levar ou presentear',
    description:
      'Camadas generosas de brigadeiro macio com biscoito crocante, finalizada no açúcar fino e embalada com carinho.',
    image: '/images/produtos/palha-italiana.jpg',
    imageAlt: 'Palhas italianas artesanais da Bola de Grude embaladas para presente',
  },
  {
    id: 'pao-de-queijo-e-cafes',
    name: 'Pão de Queijo Mineiro & Cafés Especiais',
    tag: 'Sabor de Minas',
    description:
      'Pão de queijo quentinho de casca dourada — puro ou bem recheado — acompanhado de café especial passado na hora.',
    image: '/images/produtos/pao-de-queijo.jpg',
    imageAlt: 'Pão de queijo mineiro quentinho e recheado servido na Bola de Grude',
  },
  {
    id: 'fondue-e-tacas',
    name: 'Fondue & Sobremesas na Taça',
    tag: 'Para dividir sem pressa',
    description:
      'Taças geladas em camadas generosas e fondue de chocolate quentinho com frutas da estação e brownie da casa.',
    image: '/images/produtos/taca-merengue.jpg',
    imageAlt: 'Taça artesanal de merengue com morangos frescos e creme leve da Bola de Grude',
  },
];

export const ORDER_CATEGORIES: OrderCategory[] = [
  'Torta / Bolo Inteiro',
  'Caixa de Presente',
  'Kit Festa / Docinhos',
  'Catálogo Sazonal (Natal/Páscoa)',
  'Outro',
];

export const PRODUCTS_BY_CATEGORY: Record<OrderCategory, string[]> = {
  'Torta / Bolo Inteiro': [
    'Torta Cremosa de Morango com Ninho e Nutella',
    'Torta Banoffee Artesanal',
    'Torta Três Mousses com Ganache',
    'Torta de Limão Siciliano com Frutas Vermelhas',
    'Torta de Café com Doce de Leite',
    'Torta de Prestígio',
    'Torta de Ovomaltine ou Alpino',
    'Bolo Decorado Personalizado (descrever abaixo)',
  ],
  'Caixa de Presente': [
    'Caixa Presente de Brigadeiros Artesanais (6, 12 ou 20 un.)',
    'Caixa Especial de Bombons de Morango',
    'Caixa Mix Afetivo (Palha Italiana + Brigadeiros + Trufas)',
    'Bandeja da Felicidade para Presentear',
    'Outra composição personalizada',
  ],
  'Kit Festa / Docinhos': [
    'Cento de Brigadeiros Artesanais (até 4 sabores)',
    'Meio Cento de Docinhos Finos (50 unidades)',
    'Kit Festa Completo (Torta + Docinhos Artesanais)',
    'Mini Tortinhas / Sobremesas Individuais para Eventos',
    'Outro formato de festa ou evento corporativo',
  ],
  'Catálogo Sazonal (Natal/Páscoa)': [
    'Chocotone Trufado / Torta Chocotone',
    'Guirlanda de Brownie ou Sobremesa Natalina na Taça',
    'Ovos de Colher & Kits de Páscoa Artesanais',
    'Lembrancinhas Sazonais Personalizadas',
    'Consultar disponibilidade do catálogo sazonal vigente',
  ],
  Outro: [
    'Pedido Corporativo / Coffee Break em Muzambinho',
    'Sobremesa na Travessa para Almoço em Família',
    'Encomenda Especial Sob Medida',
  ],
};

export const SIZE_SUGGESTIONS_BY_CATEGORY: Record<OrderCategory, string[]> = {
  'Torta / Bolo Inteiro': [
    'Pequena (10 a 12 fatias — aprox. 1,2 kg)',
    'Média (15 a 20 fatias — aprox. 1,8 kg)',
    'Grande (25 a 30 fatias — aprox. 2,5 kg)',
    'Preciso de ajuda para calcular o tamanho',
  ],
  'Caixa de Presente': [
    '1 caixa presenteável',
    '2 a 4 caixas',
    '5 ou mais caixas (brinde/presente coletivo)',
  ],
  'Kit Festa / Docinhos': [
    'Para até 15 pessoas',
    'Para 20 a 30 pessoas',
    'Para 40 a 50 pessoas',
    'Evento maior (+50 pessoas)',
  ],
  'Catálogo Sazonal (Natal/Páscoa)': [
    '1 unidade para família',
    '2 a 4 unidades',
    'Encomenda para presentear (5+ itens)',
  ],
  Outro: [
    'Pequeno (até 10 pessoas)',
    'Médio (10 a 25 pessoas)',
    'Grande (acima de 25 pessoas)',
  ],
};

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Mariana Oliveira',
    context: 'Avaliação no Google • Muzambinho',
    rating: 5,
    text: 'O lugar mais acolhedor de Muzambinho! O bombom de morango é impecável, o café chega fresquinho e a gente nem vê a hora passar jogando na mesa com os amigos.',
  },
  {
    id: 'rev-2',
    author: 'Lucas Henrique',
    context: 'Avaliação no Google • Encomenda de Torta',
    rating: 5,
    text: 'Encomendamos a torta cremosa de morango para o aniversário da minha mãe e foi unanimidade. Doce na medida certa, acabamento impecável e atendimento super carinhoso.',
  },
  {
    id: 'rev-3',
    author: 'Camila Ferreira',
    context: 'Avaliação no Google • Café da Tarde',
    rating: 5,
    text: 'Pão de queijo quentinho, Grand Gateau com calda de verdade e uma paz que dá vontade de voltar toda semana. A Bola de Grude é parada obrigatória no centro.',
  },
];
