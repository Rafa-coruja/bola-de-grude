import { storeConfig } from '../config/storeConfig';
import type { SiteContent } from '../types/siteContent';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  store: {
    storeName: storeConfig.storeName,
    tagline: storeConfig.tagline,
    mission: storeConfig.mission,
    cityState: storeConfig.cityState,
    menuDoDiaUrl: storeConfig.menuDoDiaUrl,
    whatsappNumber: storeConfig.whatsappNumber,
    whatsappDisplay: storeConfig.whatsappDisplay,
    storeAddress: storeConfig.storeAddress,
    storeAddressShort: storeConfig.storeAddressShort,
    googleMapsUrl: storeConfig.googleMapsUrl,
    wazeUrl: storeConfig.wazeUrl,
    instagramUrl: 'https://www.instagram.com/boladegrudedoce/',
    instagramHandle: '@boladegrudedoce',
    openingSummary: 'Terça a Sábado, das 09h30 às 19h',
    weekdaysLabel: 'Terça a Sábado: 09h30 às 19h',
    closedLabel: 'Domingo e Segunda: Fechado (produção e descanso)',
    openHour: 9,
    openMinute: 30,
    closeHour: 19,
    closeMinute: 0,
    openWeekdays: [2, 3, 4, 5, 6],
    googleRating: storeConfig.googleRating,
    googleReviewsCount: storeConfig.googleReviewsCount,
    googlePlaceId: '',
    googleReviewsLastSync: '',
  },
  hero: {
    headlinePrefix: 'O doce encontro do seu dia em',
    headlineHighlight: 'Muzambinho.',
    subheadline:
      'Confeitaria artesanal, cafés especiais e pausas sem pressa feitas com afeto e rigor técnico.',
    primaryCtaLabel: 'Pedir no Cardápio do Dia',
    secondaryCtaLabel: 'Fazer Encomenda',
    badgeNote: 'Produção artesanal diária',
    backgroundImage: '/images/hero/abertura-grand-gateau.jpg',
    backgroundImageAlt:
      'Grand Gateau artesanal da Bola de Grude Doceria e Café com calda quente de chocolate e morangos frescos',
  },
  classicsSection: {
    kicker: 'Vitrine de Desejo',
    title: 'Os Clássicos da Casa',
    subtitle:
      'Receitas autorais preparadas diariamente com chocolate nobre, frutas selecionadas e aquele ponto de panela que conquistou Muzambinho.',
    products: [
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
        imageAlt:
          'Bombom de morango partido ao meio mostrando morango fresco e casquinha de chocolate',
      },
      {
        id: 'grand-gateau',
        name: 'Grand Gateau com Calda Quente',
        tag: 'Experiência na mesa',
        description:
          'Bolinho quente de chocolate com sorvete cremoso, castanhas crocantes, morangos frescos e calda brilhante.',
        image: '/images/produtos/grand-gateau.jpg',
        imageAlt:
          'Grand Gateau artesanal com calda quente de chocolate, sorvete e morangos frescos',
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
    ],
  },
  ordersSection: {
    kicker: 'Menu Festa & Central de Encomendas',
    title: 'Monte sua encomenda passo a passo.',
    subtitle:
      'Bolos artesanais montados no nosso padrão, docinhos de festa, tortas inteiras e caixas de presente. Escolha os detalhes e envie direto para a nossa produção e WhatsApp.',
    enableCakeBuilder: true,
    enablePartySweets: true,
    cakeCoverImage: '/images/encomendas/bolo-festa.webp',
    sweetsCoverImage: '/images/encomendas/caixa-brigadeiros.webp',
    cakeSizes: [
      {
        id: 'p',
        label: 'Tamanho P',
        aro: '15 cm',
        pesoAproximado: '1,9 a 2 kg',
        fatias: '10 a 13 fatias',
        priceSemFruta: 175,
        priceMorango: 200,
        priceAbacaxi: 190,
      },
      {
        id: 'm',
        label: 'Tamanho M',
        aro: '20 cm',
        pesoAproximado: '3,3 kg',
        fatias: '20 a 25 fatias',
        priceSemFruta: 220,
        priceMorango: 270,
        priceAbacaxi: 240,
      },
      {
        id: 'g',
        label: 'Tamanho G',
        aro: '25 cm',
        pesoAproximado: '5,5 kg',
        fatias: '30 a 35 fatias',
        priceSemFruta: 320,
        priceMorango: 390,
        priceAbacaxi: 340,
      },
    ],
    cakeBatters: ['Massa Branca', 'Massa de Chocolate'],
    cakeFillings: [
      { id: 'brig-gourmet-preto', name: 'Brigadeiro Gourmet Preto', cannotCombine: false },
      { id: 'brig-gourmet-branco', name: 'Brigadeiro Gourmet Branco', cannotCombine: false },
      { id: 'brig-ao-leite', name: 'Brigadeiro ao Leite', cannotCombine: false },
      { id: 'brig-tradicional', name: 'Brigadeiro Tradicional', cannotCombine: false },
      { id: 'brig-nutella', name: 'Brigadeiro Nutella', cannotCombine: false },
      { id: 'brig-ovomaltine', name: 'Brigadeiro de Ovomaltine', cannotCombine: false },
      { id: 'doce-de-leite', name: 'Doce de Leite', cannotCombine: true },
      { id: 'ninho', name: 'Ninho', cannotCombine: false },
      { id: 'alpino', name: 'Alpino', cannotCombine: true },
      { id: 'beijinho-coco', name: 'Beijinho (Coco)', cannotCombine: false },
      { id: 'beijinho-queimado', name: 'Beijinho (Coco Queimado)', cannotCombine: false },
      { id: 'mousse-limao', name: 'Mousse de Limão', cannotCombine: true },
      { id: 'mousse-maracuja', name: 'Mousse de Maracujá', cannotCombine: true },
      { id: 'mousse-chocolate', name: 'Mousse de Chocolate', cannotCombine: false },
      { id: 'mousse-ninho', name: 'Mousse de Ninho', cannotCombine: false },
      { id: 'pacoca', name: 'Paçoca', cannotCombine: false },
      { id: 'olho-de-sogra', name: 'Olho de Sogra', cannotCombine: false },
      { id: 'ouro-branco', name: 'Ouro Branco', cannotCombine: false },
      { id: 'sonho-de-valsa', name: 'Sonho de Valsa', cannotCombine: false },
    ],
    cakeFrostings: [
      { id: 'ganache', name: 'Ganache de Chocolate' },
      { id: 'chantininho', name: 'Chantininho' },
      { id: 'merengue', name: 'Merengue' },
    ],
    partySweetTiers: [
      {
        id: 'brigadeiros-classicos',
        name: 'Brigadeiros — Linha Clássica',
        flavors:
          'Tradicional, Ovomaltine, Paçoca, 100% Cacau, Branco, Café, Beijinho, Prestígio, Ninho e Nutella',
        price25: 60,
        price50: 110,
        price100: 180,
        image: '/images/produtos/brigadeiros.jpg',
      },
      {
        id: 'brigadeiros-especiais',
        name: 'Brigadeiros — Linha Especial',
        flavors:
          'Churros, Olho de Sogra, Ninho com Nutella, Gourmet com Castanha de Caju e Casadinho',
        price25: 75,
        price50: 137.5,
        price100: 250,
        image: '/images/encomendas/doces-especiais.webp',
      },
    ],
    miniPopcorn: {
      enabled: true,
      name: 'Mini Pipoca Gourmet',
      unitPrice: 7,
      minQty: 15,
      description: 'Pacotinhos artesanais perfeitos para lembrancinhas e mesa de festa.',
      image: '/images/produtos/palha-italiana.jpg',
    },
    customCategories: [
      {
        id: 'tortas-inteiras',
        name: 'Torta Inteira',
        description: 'Tortas geladas e cremosas da vitrine preparadas inteiras sob encomenda.',
        pickupOnly: true,
        enabled: true,
        coverImage: '/images/encomendas/torta-morango.webp',
        items: [
          'Torta Cremosa de Morango com Ninho e Nutella',
          'Torta Banoffee Artesanal',
          'Torta Três Mousses com Ganache',
          'Torta de Limão Siciliano com Frutas Vermelhas',
          'Torta de Café com Doce de Leite',
          'Torta de Prestígio',
          'Torta de Ovomaltine ou Alpino',
        ],
        visualItems: [
          {
            id: 'torta-morango',
            name: 'Torta Cremosa de Morango com Ninho e Nutella',
            description: 'Morangos frescos selecionados, creme aveludado de Ninho e camadas de Nutella.',
            image: '/images/encomendas/torta-morango.webp',
          },
          {
            id: 'torta-banoffee',
            name: 'Torta Banoffee Artesanal',
            description: 'Base crocante amanteigada, doce de leite cremoso, bananas frescas e chantilly leve.',
            image: '/images/encomendas/torta-banoffee.webp',
          },
          {
            id: 'torta-tres-mousses',
            name: 'Torta Três Mousses com Ganache',
            description: 'Camadas equilibradas de mousse meio amargo, ao leite e chocolate branco com ganache.',
            image: '/images/encomendas/torta-tres-mousses.webp',
          },
          {
            id: 'torta-limao',
            name: 'Torta de Limão Siciliano com Frutas Vermelhas',
            description: 'Creme cítrico suave de limão siciliano com toque fresco e merengue tostado.',
            image: '/images/encomendas/torta-limao.webp',
          },
          {
            id: 'torta-cafe',
            name: 'Torta de Café com Doce de Leite',
            description: 'Sabor marcante do café do Sul de Minas harmonizado com doce de leite artesanal.',
            image: '/images/encomendas/torta-cafe-doce-leite.webp',
          },
          {
            id: 'torta-prestigio',
            name: 'Torta de Prestígio',
            description: 'Chocolate intenso com recheio úmido de coco cremoso e cobertura brilhante.',
            image: '/images/encomendas/torta-prestigio.webp',
          },
          {
            id: 'torta-ovomaltine',
            name: 'Torta de Ovomaltine ou Alpino',
            description: 'Creme chocolatudo com crocância de Ovomaltine ou mousse aveludada de Alpino.',
            image: '/images/encomendas/torta-brownie.webp',
          },
        ],
        sizes: [
          'Aro 15 cm (10 a 13 fatias)',
          'Aro 20 cm (20 a 25 fatias)',
          'Aro 25 cm (30 a 35 fatias)',
        ],
      },
      {
        id: 'caixas-presente',
        name: 'Caixa de Presente',
        description: 'Caixas afetivas prontas para presentear quem você ama.',
        pickupOnly: false,
        enabled: true,
        coverImage: '/images/encomendas/caixa-brigadeiros.webp',
        items: [
          'Caixa Presente de Brigadeiros Artesanais (6, 12 ou 20 un.)',
          'Caixa Especial de Bombons de Morango',
          'Caixa Mix Afetivo (Palha Italiana + Brigadeiros + Trufas)',
          'Bandeja da Felicidade para Presentear',
        ],
        visualItems: [
          {
            id: 'cx-brigadeiros',
            name: 'Caixa Presente de Brigadeiros Artesanais (6, 12 ou 20 un.)',
            description: 'Embalagem presenteável com seleção dos nossos brigadeiros de panela.',
            image: '/images/encomendas/caixa-brigadeiros.webp',
          },
          {
            id: 'cx-bombom-morango',
            name: 'Caixa Especial de Bombons de Morango',
            description: 'Morangos frescos envoltos em brigadeiro branco cremoso e casquinha de chocolate.',
            image: '/images/produtos/bombom-morango.jpg',
          },
          {
            id: 'cx-mix-afetivo',
            name: 'Caixa Mix Afetivo (Palha Italiana + Brigadeiros + Trufas)',
            description: 'Combinação variada dos clássicos mais pedidos da casa, pronta para presentear.',
            image: '/images/produtos/palha-italiana.jpg',
          },
          {
            id: 'cx-bandeja-felicidade',
            name: 'Bandeja da Felicidade para Presentear',
            description: 'Nossa bandeja recheada com camadas cremosas, brownie, frutas e cobertura especial.',
            image: '/images/encomendas/bandeja-felicidade.webp',
          },
        ],
        sizes: ['1 caixa presenteável', '2 a 4 caixas', '5 ou mais caixas (brinde coletivo)'],
      },
      {
        id: 'catalogo-sazonal',
        name: 'Catálogo Sazonal (Natal/Páscoa)',
        description: 'Edições limitadas para datas comemorativas.',
        pickupOnly: false,
        enabled: true,
        coverImage: '/images/encomendas/chocotone-trufado.webp',
        items: [
          'Chocotone Trufado / Torta Chocotone',
          'Guirlanda de Brownie ou Sobremesa na Taça',
          'Ovos de Colher & Kits de Páscoa Artesanais',
          'Lembrancinhas Sazonais Personalizadas',
        ],
        visualItems: [
          {
            id: 'saz-chocotone',
            name: 'Chocotone Trufado / Torta Chocotone',
            description: 'Massa macia super recheada com trufa cremosa e cobertura generosa.',
            image: '/images/encomendas/chocotone-trufado.webp',
          },
          {
            id: 'saz-guirlanda',
            name: 'Guirlanda de Brownie ou Sobremesa na Taça',
            description: 'Brownie intenso decorado em formato festivo com brigadeiros e morangos.',
            image: '/images/encomendas/guirlanda-brownie.webp',
          },
          {
            id: 'saz-pascoa',
            name: 'Ovos de Colher & Kits de Páscoa Artesanais',
            description: 'Casca de chocolate nobre recheada com os sabores assinatura da casa.',
            image: '/images/encomendas/doces-especiais.webp',
          },
          {
            id: 'saz-lembrancinhas',
            name: 'Lembrancinhas Sazonais Personalizadas',
            description: 'Opções delicadas para presentear amigos, familiares ou equipes.',
            image: '/images/produtos/palha-italiana.jpg',
          },
        ],
        sizes: ['1 unidade', '2 a 4 unidades', '5 ou mais itens'],
      },
      {
        id: 'outro',
        name: 'Outro Pedido Especial',
        description: 'Coffee breaks, sobremesas na travessa ou combinações sob consulta.',
        pickupOnly: false,
        enabled: true,
        coverImage: '/images/produtos/taca-merengue.jpg',
        items: [
          'Pedido Corporativo / Coffee Break em Muzambinho',
          'Sobremesa na Travessa para Almoço em Família',
          'Encomenda Especial Sob Consulta',
        ],
        visualItems: [
          {
            id: 'outro-coffee',
            name: 'Pedido Corporativo / Coffee Break em Muzambinho',
            description: 'Pão de queijo mineiro, doces artesanais e cafés especiais para sua reunião.',
            image: '/images/produtos/pao-de-queijo.jpg',
          },
          {
            id: 'outro-travessa',
            name: 'Sobremesa na Travessa para Almoço em Família',
            description: 'Merengue de morango, pavê ou banoffee montados em tamanho família.',
            image: '/images/produtos/taca-merengue.jpg',
          },
          {
            id: 'outro-consulta',
            name: 'Encomenda Especial Sob Consulta',
            description: 'Conte sua ideia para nossa equipe e montamos uma proposta sob medida.',
            image: '/images/produtos/grand-gateau.jpg',
          },
        ],
        sizes: ['Até 15 pessoas', '15 a 30 pessoas', 'Acima de 30 pessoas'],
      },
    ],
    rules: {
      minAdvanceDays: 3,
      blockedWeekdays: [0, 1, 2], // Domingo, Segunda e Terça-feira
      depositPercent: 50,
      cakeSizeFootnote:
        'O peso e a quantidade de fatias são valores aproximados. As fatias são consideradas 100g de bolo por pessoa.',
      cakeDecorationNote:
        'A decoração é padrão da casa. Caso queira verificar algum detalhe, consulte a disponibilidade no WhatsApp.',
      cakePickupOnlyNote:
        'Bolos e tortas inteiras são exclusivamente para retirada na loja, garantindo que cheguem intactos à sua comemoração.',
      importantNotes: [
        'As encomendas são feitas com no mínimo 3 dias de antecedência.',
        'Não pegamos encomendas para Domingo, Segunda e Terça-feira.',
        'Não alteramos o padrão dos nossos bolos e não trabalhamos com temáticos ou personalizados.',
        'A confirmação da encomenda só será feita com o pagamento de 50% do valor do pedido.',
        'Para entrega de docinhos ou caixas, verifique valor do frete e disponibilidade de horário no WhatsApp.',
      ],
    },
  },
  clubeDoceSection: {
    badge: 'Clube Doce',
    title: 'Ganhe um mimo da Bola de Grude no mês do seu aniversário.',
    subtitle:
      'Aqui em Muzambinho, aniversário bom se comemora com doce de verdade. Cadastre seu contato em 15 segundos e receba um carinho nosso no WhatsApp quando o seu mês chegar.',
    ctaLabel: 'Quero meu mimo de aniversário',
  },
  experienceSection: {
    kicker: 'A Experiência na Loja',
    title: 'Um refúgio contra a pressa no centro de Muzambinho.',
    description:
      'Transformar ingredientes selecionados e receitas artesanais em pausas acolhedoras que adoçam o dia e aproximam pessoas em Muzambinho. Na nossa casa, cada mesa foi pensada para você desacelerar: sentir o aroma do café passado na hora, dividir um doce recém-saído da cozinha e esticar a conversa sem olhar no relógio.',
    mainPhoto: '/images/espaco/salao-principal.jpg',
    topSidePhoto: '/images/espaco/fachada.jpg',
    bottomSidePhoto: '/images/produtos/cafe-especial.jpg',
    pillars: [
      {
        id: 'pilar-cafe',
        icon: 'coffee',
        title: 'Café passado na hora & receitas de afeto',
        description:
          'Grãos selecionados do Sul de Minas harmonizados com pão de queijo quentinho e nossa confeitaria diária.',
      },
      {
        id: 'pilar-jogos',
        icon: 'dice',
        title: 'Jogos de mesa enquanto o pedido fica pronto',
        description:
          'Temos jogos à disposição nas mesas para deixar a espera mais leve e transformar uma tarde comum em boa lembrança.',
      },
      {
        id: 'pilar-mineiro',
        icon: 'heart',
        title: 'Hospitalidade de casa mineira',
        description:
          'Atendimento próximo, ambiente acolhedor e cuidado técnico em cada detalhe do balcão à entrega.',
      },
    ],
    reviewsKicker: 'Quem visita, recomenda',
    reviewsTitle: 'Carinho que volta em cada avaliação',
    reviews: [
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
    ],
  },
  footer: {
    description:
      'Doceria artesanal e cafeteria em Muzambinho/MG. Receitas feitas à mão, café especial passado na hora e encomendas para celebrar momentos importantes.',
  },
};
