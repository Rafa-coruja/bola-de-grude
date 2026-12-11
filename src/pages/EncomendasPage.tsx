import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { useSiteContent } from '../context/SiteContentContext';
import type {
  CakeSizeOption,
  CustomOrderCategory,
  CustomOrderItem,
  PartySweetTier,
} from '../types/siteContent';
import {
  buildWhatsAppUrl,
  enqueueOfflineFallback,
  evaluateOrderTimingWithRules,
  formatBlockedWeekdaysLabel,
  formatBRL,
  formatDateBR,
  formatPhoneMask,
  getLocalDateISO,
  getSuggestedOrderDate,
  isValidBrazilianPhone,
} from '../utils/formatters';

type FruitOption = 'semFruta' | 'morango' | 'abacaxi';
type Modality = 'Retirar na loja' | 'Entrega em Muzambinho';
type SweetPackQty = 25 | 50 | 100;

interface WaveTheme {
  bg: string;
  ink: string;
  subInk: string;
  highlight: string;
}

const WAVE_PALETTE: WaveTheme[] = [
  { bg: '#84d4ce', ink: '#06424b', subInk: '#0a5f6c', highlight: '#84d4ce' },
  { bg: '#f6c89f', ink: '#4a2511', subInk: '#6b3a1f', highlight: '#f6c89f' },
  { bg: '#f7c9d0', ink: '#5c1f2c', subInk: '#7d3040', highlight: '#f7c9d0' },
  { bg: '#fbeba8', ink: '#4d3a08', subInk: '#6d5410', highlight: '#fbeba8' },
  { bg: '#cde5d6', ink: '#144234', subInk: '#255c4b', highlight: '#cde5d6' },
  { bg: '#e3d5f2', ink: '#3a2254', subInk: '#533575', highlight: '#e3d5f2' },
];

const FRUIT_OPTIONS: { key: FruitOption; label: string; emoji: string }[] = [
  { key: 'semFruta', label: 'Sem Fruta', emoji: '🍫' },
  { key: 'morango', label: 'Com Morango', emoji: '🍓' },
  { key: 'abacaxi', label: 'Com Abacaxi', emoji: '🍍' },
];

interface EncomendaCategoryCard {
  id: string;
  kind: 'cake' | 'sweets' | 'custom';
  kicker: string;
  title: string;
  subtitle: string;
  countLabel: string;
  coverImage: string;
  pickupOnly: boolean;
  theme: WaveTheme;
  customCategory?: CustomOrderCategory;
}

interface BagItem {
  uid: string;
  categoryLabel: string;
  title: string;
  details: string;
  quantityLabel: string;
  price: number | null;
  image: string;
  pickupOnly: boolean;
  whatsappLines: string[];
}

interface SubmittedSummary {
  whatsappUrl: string;
  syncedWithIntranet: boolean;
  clienteNome: string;
  itemsCount: number;
  dataBR: string;
  horarioDesejado: string;
  estimatedTotal: number | null;
  hasConsultItems: boolean;
  depositPercent: number;
}

function getCakePrice(size: CakeSizeOption, fruit: FruitOption): number {
  if (fruit === 'morango') return size.priceMorango;
  if (fruit === 'abacaxi') return size.priceAbacaxi;
  return size.priceSemFruta;
}

function parseFlavorList(flavorsText: string): string[] {
  return flavorsText
    .split(/,| e /i)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter((s) => s.length > 1);
}

interface EncomendasPageProps {
  onNavigateHome?: () => void;
}

export function EncomendasPage({ onNavigateHome }: EncomendasPageProps) {
  const { content } = useSiteContent();
  const { ordersSection, store } = content;
  const { rules } = ordersSection;

  // Monta as categorias disponíveis (respeitando toggles do /admin)
  const categories = useMemo<EncomendaCategoryCard[]>(() => {
    const list: EncomendaCategoryCard[] = [];
    let paletteIdx = 0;

    if (ordersSection.enableCakeBuilder && ordersSection.cakeSizes.length > 0) {
      list.push({
        id: '__cake__',
        kind: 'cake',
        kicker: 'Menu Festa',
        title: 'Bolos de Festa',
        subtitle: `Monte em 4 passos • ${ordersSection.cakeSizes.map((s) => s.label.replace('Tamanho ', '')).join(', ')}`,
        countLabel: `${ordersSection.cakeFillings.length}`,
        coverImage: ordersSection.cakeCoverImage || '/images/encomendas/bolo-festa.webp',
        pickupOnly: true,
        theme: WAVE_PALETTE[paletteIdx++ % WAVE_PALETTE.length],
      });
    }

    if (
      ordersSection.enablePartySweets &&
      (ordersSection.partySweetTiers.length > 0 || ordersSection.miniPopcorn.enabled)
    ) {
      const count =
        ordersSection.partySweetTiers.length + (ordersSection.miniPopcorn.enabled ? 1 : 0);
      list.push({
        id: '__sweets__',
        kind: 'sweets',
        kicker: 'Mesa de Festa',
        title: 'Docinhos & Pipoca',
        subtitle: 'Brigadeiros em pacotes de 25, 50 ou 100 un. e mini pipoca gourmet',
        countLabel: `${count}`,
        coverImage: ordersSection.sweetsCoverImage || '/images/encomendas/caixa-brigadeiros.webp',
        pickupOnly: false,
        theme: WAVE_PALETTE[paletteIdx++ % WAVE_PALETTE.length],
      });
    }

    for (const cat of ordersSection.customCategories) {
      if (cat.enabled === false) continue;
      const itemsCount = (cat.visualItems?.length ?? cat.items.length) || 0;
      list.push({
        id: cat.id,
        kind: 'custom',
        kicker: cat.pickupOnly ? 'Retirada na Loja' : 'Sob Encomenda',
        title: cat.name,
        subtitle: cat.description || 'Escolha seu sabor e tamanho favoritos',
        countLabel: `${itemsCount}`,
        coverImage: cat.coverImage || '/images/encomendas/torta-morango.webp',
        pickupOnly: cat.pickupOnly,
        theme: WAVE_PALETTE[paletteIdx++ % WAVE_PALETTE.length],
        customCategory: cat,
      });
    }

    return list;
  }, [ordersSection]);

  // Lê categoria inicial da query string (?categoria=...)
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('categoria');
  });

  // Se o parâmetro inicial não existir nas categorias ativas, limpa
  useEffect(() => {
    if (openCategoryId && categories.length > 0 && !categories.some((c) => c.id === openCategoryId)) {
      setOpenCategoryId(null);
    }
  }, [categories, openCategoryId]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === openCategoryId) ?? null,
    [categories, openCategoryId]
  );

  // Sacola unificada de encomenda
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagBumpKey, setBagBumpKey] = useState(0);
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  function showToast(msg: string) {
    setToastText(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastText(null), 2600);
  }

  function addToBag(item: BagItem) {
    setBag((prev) => [...prev, item]);
    setBagBumpKey((k) => k + 1);
    showToast(`Adicionado à sacola: ${item.title}`);
  }

  function removeFromBag(uid: string) {
    setBag((prev) => prev.filter((i) => i.uid !== uid));
  }

  // Modais / Sheets
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showBagModal, setShowBagModal] = useState(false);

  // Sheet de customização de produto (Outras Categorias)
  const [selectedCustomModal, setSelectedCustomModal] = useState<{
    category: CustomOrderCategory;
    item: CustomOrderItem;
  } | null>(null);
  const [modalSize, setModalSize] = useState('');
  const [modalItemNote, setModalItemNote] = useState('');

  // Sheet de customização de docinhos
  const [selectedSweetModal, setSelectedSweetModal] = useState<PartySweetTier | null>(null);
  const [sweetModalQty, setSweetModalQty] = useState<SweetPackQty>(50);
  const [sweetModalFlavors, setSweetModalFlavors] = useState<string[]>([]);
  const [sweetModalNote, setSweetModalNote] = useState('');

  // Estado do configurador visual de Bolo de Festa
  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    () => ordersSection.cakeSizes[1]?.id ?? ordersSection.cakeSizes[0]?.id ?? 'm'
  );
  const [selectedFruit, setSelectedFruit] = useState<FruitOption>('semFruta');
  const [selectedBatter, setSelectedBatter] = useState<string>(
    () => ordersSection.cakeBatters[0] ?? 'Massa Branca'
  );
  const [selectedFillingIds, setSelectedFillingIds] = useState<string[]>(() =>
    ordersSection.cakeFillings[0] ? [ordersSection.cakeFillings[0].id] : []
  );
  const [selectedFrostingId, setSelectedFrostingId] = useState<string>(
    () => ordersSection.cakeFrostings[0]?.id ?? ''
  );
  const [cakeError, setCakeError] = useState('');
  const [cakeJustAdded, setCakeJustAdded] = useState(false);

  // Estado da Mini Pipoca Gourmet
  const [popcornQty, setPopcornQty] = useState<number>(
    () => ordersSection.miniPopcorn.minQty || 15
  );

  // Campos do checkout na Sacola
  const [dataDesejada, setDataDesejada] = useState(() =>
    getSuggestedOrderDate(rules.minAdvanceDays, rules.blockedWeekdays)
  );
  const [horarioDesejado, setHorarioDesejado] = useState('15:00');
  const [modalidade, setModalidade] = useState<Modality>('Retirar na loja');
  const [enderecoEntrega, setEnderecoEntrega] = useState('');
  const [observacoesGerais, setObservacoesGerais] = useState('');
  const [clienteNome, setClienteNome] = useState('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState('');
  const [checkoutErrors, setCheckoutErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  const selectedSize =
    ordersSection.cakeSizes.find((s) => s.id === selectedSizeId) ?? ordersSection.cakeSizes[0];
  const selectedFrosting =
    ordersSection.cakeFrostings.find((f) => f.id === selectedFrostingId) ??
    ordersSection.cakeFrostings[0];
  const selectedFillings = ordersSection.cakeFillings.filter((f) =>
    selectedFillingIds.includes(f.id)
  );
  const currentCakePrice = selectedSize ? getCakePrice(selectedSize, selectedFruit) : 0;

  // Cálculos da sacola
  const bagPickupOnly = useMemo(() => bag.some((item) => item.pickupOnly), [bag]);
  const bagKnownTotal = useMemo(
    () => bag.reduce((acc, item) => acc + (item.price ?? 0), 0),
    [bag]
  );
  const bagHasConsultItems = useMemo(() => bag.some((item) => item.price === null), [bag]);
  const bagEstimatedTotal = bagKnownTotal > 0 ? bagKnownTotal : null;
  const bagDepositValue =
    bagEstimatedTotal !== null ? (bagEstimatedTotal * (rules.depositPercent || 50)) / 100 : null;

  useEffect(() => {
    if (bagPickupOnly) {
      setModalidade('Retirar na loja');
      setEnderecoEntrega('');
    }
  }, [bagPickupOnly]);

  const todayISO = useMemo(() => getLocalDateISO(), []);
  const timingInfo = useMemo(
    () =>
      evaluateOrderTimingWithRules(dataDesejada, rules.minAdvanceDays, rules.blockedWeekdays),
    [dataDesejada, rules.minAdvanceDays, rules.blockedWeekdays]
  );
  const blockedDaysLabel = useMemo(
    () => formatBlockedWeekdaysLabel(rules.blockedWeekdays),
    [rules.blockedWeekdays]
  );

  // Rola detalhe para o topo ao trocar categoria
  const detailScrollRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (openCategoryId && detailScrollRef.current) {
      detailScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openCategoryId]);

  function handleToggleFilling(fillingId: string) {
    const target = ordersSection.cakeFillings.find((f) => f.id === fillingId);
    if (!target) return;
    setCakeError('');

    setSelectedFillingIds((prev) => {
      if (prev.includes(fillingId)) return prev.filter((id) => id !== fillingId);
      if (target.cannotCombine) return [fillingId];
      const hasExclusive = prev.some(
        (id) => ordersSection.cakeFillings.find((f) => f.id === id)?.cannotCombine
      );
      if (hasExclusive) return [fillingId];
      if (prev.length >= 2) return [prev[1], fillingId];
      return [...prev, fillingId];
    });
  }

  function handleAddCakeToBag() {
    if (!selectedSize) return;
    if (selectedFillings.length === 0) {
      setCakeError('Escolha 1 ou até 2 recheios para montar o seu bolo.');
      return;
    }

    const fruitLabel = FRUIT_OPTIONS.find((f) => f.key === selectedFruit)?.label ?? 'Sem Fruta';
    const fillingsText = selectedFillings.map((f) => f.name).join(' + ');
    const frostingText = selectedFrosting?.name ?? 'Padrão';
    const price = getCakePrice(selectedSize, selectedFruit);

    addToBag({
      uid: `cake-${Date.now()}`,
      categoryLabel: 'Bolo de Festa',
      title: `Bolo ${selectedSize.label} (${selectedSize.aro})`,
      details: `${fruitLabel} • ${selectedBatter} • Recheio: ${fillingsText} • Cobertura: ${frostingText}`,
      quantityLabel: `${selectedSize.label} (${selectedSize.aro} / ${selectedSize.fatias} / ~${selectedSize.pesoAproximado})`,
      price,
      image: ordersSection.cakeCoverImage || '/images/encomendas/bolo-festa.webp',
      pickupOnly: true,
      whatsappLines: [
        `🎂 *Bolo de Festa* — ${formatBRL(price)}`,
        `   • Tamanho: ${selectedSize.label} — Aro ${selectedSize.aro} (${selectedSize.fatias} • aprox. ${selectedSize.pesoAproximado})`,
        `   • Fruta: ${fruitLabel} | Massa: ${selectedBatter}`,
        `   • Recheio(s): ${fillingsText}`,
        `   • Cobertura: ${frostingText}`,
      ],
    });

    setCakeJustAdded(true);
    window.setTimeout(() => setCakeJustAdded(false), 1200);
  }

  function openSweetSheet(tier: PartySweetTier) {
    setSelectedSweetModal(tier);
    setSweetModalQty(50);
    setSweetModalFlavors([]);
    setSweetModalNote('');
  }

  function handleConfirmSweetToBag() {
    if (!selectedSweetModal) return;
    const price =
      sweetModalQty === 25
        ? selectedSweetModal.price25
        : sweetModalQty === 50
          ? selectedSweetModal.price50
          : selectedSweetModal.price100;

    const flavorsSummary = [
      sweetModalFlavors.length > 0 ? sweetModalFlavors.join(', ') : '',
      sweetModalNote.trim(),
    ]
      .filter(Boolean)
      .join(' • ');

    addToBag({
      uid: `sweet-${Date.now()}`,
      categoryLabel: 'Docinhos de Festa',
      title: `${sweetModalQty} un. ${selectedSweetModal.name}`,
      details: flavorsSummary ? `Sabores: ${flavorsSummary}` : 'Sabores a combinar no WhatsApp',
      quantityLabel: `${sweetModalQty} unidades`,
      price,
      image: selectedSweetModal.image || '/images/produtos/brigadeiros.jpg',
      pickupOnly: false,
      whatsappLines: [
        `🍬 *${selectedSweetModal.name}:* ${sweetModalQty} unidades (${formatBRL(price)})`,
        ...(flavorsSummary ? [`   • Sabores: ${flavorsSummary}`] : []),
      ],
    });
    setSelectedSweetModal(null);
  }

  function handleAddPopcornToBag() {
    const safeQty = Math.max(ordersSection.miniPopcorn.minQty || 15, popcornQty);
    const total = safeQty * ordersSection.miniPopcorn.unitPrice;
    addToBag({
      uid: `pop-${Date.now()}`,
      categoryLabel: 'Docinhos & Pipoca',
      title: `${safeQty} un. ${ordersSection.miniPopcorn.name}`,
      details: `${formatBRL(ordersSection.miniPopcorn.unitPrice)} por pacotinho artesanal`,
      quantityLabel: `${safeQty} unidades`,
      price: total,
      image: ordersSection.miniPopcorn.image || '/images/produtos/palha-italiana.jpg',
      pickupOnly: false,
      whatsappLines: [
        `🍿 *${ordersSection.miniPopcorn.name}:* ${safeQty} unidades (${formatBRL(total)})`,
      ],
    });
  }

  function openCustomItemSheet(category: CustomOrderCategory, item: CustomOrderItem) {
    setSelectedCustomModal({ category, item });
    setModalSize(category.sizes[0] ?? '');
    setModalItemNote('');
  }

  function handleConfirmCustomToBag() {
    if (!selectedCustomModal) return;
    const { category, item } = selectedCustomModal;
    const chosenSize = modalSize.trim() || 'Tamanho a combinar';
    const note = modalItemNote.trim();
    const itemPrice = typeof item.price === 'number' && item.price > 0 ? item.price : null;

    addToBag({
      uid: `custom-${Date.now()}`,
      categoryLabel: category.name,
      title: item.name,
      details: [chosenSize, note].filter(Boolean).join(' • '),
      quantityLabel: chosenSize,
      price: itemPrice,
      image: item.image || category.coverImage || '/images/encomendas/torta-morango.webp',
      pickupOnly: category.pickupOnly,
      whatsappLines: [
        `🍰 *${category.name}:* ${item.name}${itemPrice ? ` (${formatBRL(itemPrice)})` : ' (valor a confirmar)'}`,
        `   • Tamanho / Qtd.: ${chosenSize}`,
        ...(note ? [`   • Obs. do item: ${note}`] : []),
      ],
    });
    setSelectedCustomModal(null);
  }

  // Busca global instantânea
  const searchResults = useMemo(() => {
    const q = searchQuery
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!q) return [];

    const results: {
      id: string;
      title: string;
      subtitle: string;
      categoryTitle: string;
      image: string;
      priceLabel: string;
      onSelect: () => void;
    }[] = [];

    if (ordersSection.enableCakeBuilder && ordersSection.cakeSizes.length > 0) {
      const cakeText = `bolo de festa ${ordersSection.cakeFillings.map((f) => f.name).join(' ')}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (cakeText.includes(q)) {
        const minPrice = Math.min(...ordersSection.cakeSizes.map((s) => s.priceSemFruta));
        results.push({
          id: 'search-cake',
          title: 'Bolo de Festa Personalizado',
          subtitle: 'Monte tamanho, fruta, massa, até 2 recheios e cobertura',
          categoryTitle: 'Bolos de Festa',
          image: ordersSection.cakeCoverImage || '/images/encomendas/bolo-festa.webp',
          priceLabel: `A partir de ${formatBRL(minPrice)}`,
          onSelect: () => {
            setShowSearchModal(false);
            setOpenCategoryId('__cake__');
          },
        });
      }
    }

    if (ordersSection.enablePartySweets) {
      for (const tier of ordersSection.partySweetTiers) {
        const hay = `${tier.name} ${tier.flavors}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (hay.includes(q)) {
          results.push({
            id: `search-${tier.id}`,
            title: tier.name,
            subtitle: tier.flavors,
            categoryTitle: 'Docinhos & Pipoca',
            image: tier.image || '/images/produtos/brigadeiros.jpg',
            priceLabel: `A partir de ${formatBRL(tier.price25)}`,
            onSelect: () => {
              setShowSearchModal(false);
              setOpenCategoryId('__sweets__');
              openSweetSheet(tier);
            },
          });
        }
      }
      if (ordersSection.miniPopcorn.enabled) {
        const hay = `${ordersSection.miniPopcorn.name} ${ordersSection.miniPopcorn.description}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (hay.includes(q)) {
          results.push({
            id: 'search-popcorn',
            title: ordersSection.miniPopcorn.name,
            subtitle: ordersSection.miniPopcorn.description,
            categoryTitle: 'Docinhos & Pipoca',
            image: ordersSection.miniPopcorn.image || '/images/produtos/palha-italiana.jpg',
            priceLabel: `${formatBRL(ordersSection.miniPopcorn.unitPrice)}/un`,
            onSelect: () => {
              setShowSearchModal(false);
              setOpenCategoryId('__sweets__');
            },
          });
        }
      }
    }

    for (const cat of ordersSection.customCategories) {
      if (cat.enabled === false) continue;
      const items: CustomOrderItem[] =
        cat.visualItems && cat.visualItems.length > 0
          ? cat.visualItems
          : cat.items.map((name, i) => ({ id: `${cat.id}-${i}`, name, image: cat.coverImage }));
      for (const item of items) {
        const hay = `${cat.name} ${item.name} ${item.description ?? ''}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (hay.includes(q)) {
          results.push({
            id: `search-${cat.id}-${item.id}`,
            title: item.name,
            subtitle: item.description || cat.description,
            categoryTitle: cat.name,
            image: item.image || cat.coverImage || '/images/encomendas/torta-morango.webp',
            priceLabel: item.price && item.price > 0 ? formatBRL(item.price) : 'Sob consulta',
            onSelect: () => {
              setShowSearchModal(false);
              setOpenCategoryId(cat.id);
              openCustomItemSheet(cat, item);
            },
          });
        }
      }
    }

    return results;
  }, [searchQuery, ordersSection]);

  function validateCheckout(): boolean {
    const nextErrors: Record<string, string> = {};
    const effectiveModality: Modality = bagPickupOnly ? 'Retirar na loja' : modalidade;

    if (bag.length === 0) {
      nextErrors.bag = 'Adicione pelo menos um item à sacola antes de enviar.';
    }
    if (!dataDesejada) {
      nextErrors.dataDesejada = 'Escolha a data desejada.';
    } else if (timingInfo.isPast) {
      nextErrors.dataDesejada = 'Escolha uma data futura.';
    } else if (timingInfo.isBlockedDay) {
      nextErrors.dataDesejada = `Não pegamos encomendas para ${blockedDaysLabel}. Escolha outra data.`;
    }
    if (!horarioDesejado) {
      nextErrors.horarioDesejado = 'Informe o horário desejado.';
    }
    if (effectiveModality === 'Entrega em Muzambinho' && !enderecoEntrega.trim()) {
      nextErrors.enderecoEntrega = 'Informe o endereço em Muzambinho para verificarmos o frete.';
    }
    if (clienteNome.trim().length < 2) {
      nextErrors.clienteNome = 'Informe seu nome completo.';
    }
    if (!isValidBrazilianPhone(clienteWhatsapp)) {
      nextErrors.clienteWhatsapp = 'Informe um WhatsApp válido com DDD, ex.: (35) 99999-9999.';
    }

    setCheckoutErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validateCheckout()) return;

    setIsSubmitting(true);

    const effectiveModality: Modality = bagPickupOnly ? 'Retirar na loja' : modalidade;
    const timestamp = new Date().toISOString();

    const uniqueCats = Array.from(new Set(bag.map((b) => b.categoryLabel)));
    const categoriaResumo = uniqueCats.join(' + ');
    const descricaoResumo = bag.map((b) => `${b.title} (${b.details})`).join(' | ');
    const quantidadeResumo = bag.map((b) => b.quantityLabel).join(' + ');

    const structuredPayload = {
      status: 'PENDENTE_CONFIRMACAO',
      origem: 'SITE_BOLA_DE_GRUDE_CATALOGO',
      timestamp,
      categoria: categoriaResumo,
      produto: descricaoResumo,
      tamanhoQuantidade: quantidadeResumo,
      valorEstimado: bagEstimatedTotal,
      sinalEstimado: bagDepositValue,
      dataDesejada,
      horarioDesejado,
      modalidade: effectiveModality,
      enderecoEntrega:
        effectiveModality === 'Entrega em Muzambinho' ? enderecoEntrega.trim() : null,
      observacoes: observacoesGerais.trim() || null,
      clienteNome: clienteNome.trim(),
      clienteWhatsapp: clienteWhatsapp.trim(),
      antecedenciaCurta: timingInfo.isShortNotice,
    };

    let syncedWithIntranet = false;
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 6500);

      const isSupabaseRest = storeConfig.intranetOrdersEndpoint.includes('/rest/v1/');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (
        storeConfig.intranetOrdersEndpoint.includes('.supabase.co') &&
        storeConfig.supabasePublishableKey
      ) {
        headers.apikey = storeConfig.supabasePublishableKey;
        headers.Authorization = `Bearer ${storeConfig.supabasePublishableKey}`;
      }
      if (isSupabaseRest) {
        headers.Prefer = 'return=minimal';
      }

      const observacoesTag = `[SITE_BOLA_DE_GRUDE • PENDENTE_CONFIRMACAO${
        timingInfo.isShortNotice ? ' • ANTECEDENCIA_CURTA' : ''
      }]`;
      const observacoesCompletas = observacoesGerais.trim()
        ? `${observacoesTag} ${observacoesGerais.trim()}`
        : observacoesTag;

      const requestBody = isSupabaseRest
        ? {
            cliente_nome: clienteNome.trim(),
            cliente_telefone: clienteWhatsapp.trim(),
            data_entrega: dataDesejada,
            horario_entrega: horarioDesejado,
            tipo_entrega: effectiveModality === 'Entrega em Muzambinho' ? 'Entrega' : 'Retirada',
            endereco_entrega:
              effectiveModality === 'Entrega em Muzambinho' ? enderecoEntrega.trim() : null,
            categoria: categoriaResumo.slice(0, 120),
            descricao: descricaoResumo.slice(0, 780),
            quantidade: quantidadeResumo.slice(0, 180),
            valor_total: bagEstimatedTotal,
            valor_sinal: 0,
            pago: false,
            status: 'Pendente',
            observacoes: observacoesCompletas,
          }
        : structuredPayload;

      const response = await fetch(storeConfig.intranetOrdersEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      if (response.ok) {
        syncedWithIntranet = true;
      } else {
        enqueueOfflineFallback('bdg_offline_orders_queue_v1', structuredPayload);
      }
    } catch {
      enqueueOfflineFallback('bdg_offline_orders_queue_v1', structuredPayload);
    }

    const dataBR = formatDateBR(dataDesejada);
    const wppLines = [
      `Olá, equipe Bola de Grude! ✨`,
      `Acabei de montar minha *pré-encomenda pelo catálogo visual do site* e gostaria de confirmar a disponibilidade e o sinal de ${rules.depositPercent}%:`,
      ``,
      ...bag.flatMap((item) => item.whatsappLines),
      ``,
      `📅 *Data e Horário:* ${dataBR} às ${horarioDesejado}`,
      `📍 *Modalidade:* ${effectiveModality}`,
    ];

    if (effectiveModality === 'Entrega em Muzambinho' && enderecoEntrega.trim()) {
      wppLines.push(`🏠 *Endereço:* ${enderecoEntrega.trim()}`);
    }
    if (bagEstimatedTotal !== null) {
      wppLines.push(
        `💰 *Valor estimado:* ${formatBRL(bagEstimatedTotal)}${
          bagHasConsultItems ? ' (+ itens sob consulta)' : ''
        } • Sinal ${rules.depositPercent}%: ${formatBRL(bagDepositValue ?? 0)}`
      );
    }
    if (observacoesGerais.trim()) {
      wppLines.push(`📝 *Observações:* ${observacoesGerais.trim()}`);
    }
    wppLines.push(``);
    wppLines.push(`👤 *Cliente:* ${clienteNome.trim()}`);
    wppLines.push(`📱 *WhatsApp:* ${clienteWhatsapp.trim()}`);

    if (timingInfo.isShortNotice) {
      wppLines.push(
        `⏰ _Obs.: Pedido com menos de ${rules.minAdvanceDays} dias de antecedência — sujeito à verificação de agenda._`
      );
    }

    const whatsappUrl = buildWhatsAppUrl(wppLines.join('\n'), store.whatsappNumber);

    setSubmitted({
      whatsappUrl,
      syncedWithIntranet,
      clienteNome: clienteNome.trim(),
      itemsCount: bag.length,
      dataBR,
      horarioDesejado,
      estimatedTotal: bagEstimatedTotal,
      hasConsultItems: bagHasConsultItems,
      depositPercent: rules.depositPercent,
    });
    setBag([]);
    setIsSubmitting(false);

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

  function handleBackToSite() {
    if (onNavigateHome) {
      onNavigateHome();
    } else {
      window.location.href = '/';
    }
  }

  return (
    <div className="enc-stage antialiased">
      {/* Formas orgânicas suaves no fundo (desktop, igual ao Cardápio Diário) */}
      <div className="enc-ambient-shapes" aria-hidden="true">
        <svg className="h-full w-full" viewBox="0 0 1440 900" fill="none" preserveAspectRatio="xMidYMid slice">
          <rect x="1150" y="-40" width="84" height="170" rx="42" transform="rotate(14 1150 -40)" fill="#FFFFFF" fillOpacity="0.45" />
          <rect x="1280" y="95" width="76" height="150" rx="38" transform="rotate(-12 1280 95)" fill="#FFFFFF" fillOpacity="0.38" />
          <rect x="1080" y="210" width="88" height="180" rx="44" transform="rotate(24 1080 210)" fill="#FFFFFF" fillOpacity="0.32" />
          <rect x="1220" y="420" width="80" height="165" rx="40" transform="rotate(-18 1220 420)" fill="#FFFFFF" fillOpacity="0.4" />
          <circle cx="160" cy="180" r="95" fill="#9AD8D3" fillOpacity="0.22" />
          <circle cx="240" cy="720" r="120" fill="#F5CFA0" fillOpacity="0.24" />
        </svg>
      </div>

      {/* FRAME PRINCIPAL DO APP DE ENCOMENDAS */}
      <div className={`enc-shell ${activeCategory ? 'is-detail-open' : ''}`}>
        {/* =====================================================
            TELA 1 (HOME): HERO TEAL + ONDAS ORGÂNICAS EMPILHADAS
           ===================================================== */}
        <main className="enc-view enc-view--home no-scrollbar" aria-label="Categorias de Encomendas">
          <div className="relative flex min-h-full flex-col">
            <section className="enc-hero-top">
              {/* Detalhes decorativos sutis */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-white/8 blur-2xl"
              />

              {/* Barra superior translúcida */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleBackToSite}
                  className="enc-squircle-btn px-3 text-xs font-bold"
                  title="Voltar para o site principal"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Site</span>
                </button>

                <img
                  src="/images/brand/logo-claro.png"
                  alt={store.storeName}
                  className="h-9 w-auto object-contain"
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowRulesModal(true)}
                    className="enc-squircle-btn w-10"
                    aria-label="Regras de encomenda"
                    title="Regras e prazos"
                  >
                    <CalendarClock className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearchModal(true);
                    }}
                    className="enc-squircle-btn w-10"
                    aria-label="Buscar produto"
                    title="Buscar sabor ou produto"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Cabeçalho editorial */}
              <div className="relative z-10 mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f6eed6]">
                  {ordersSection.kicker}
                </p>
                <h1 className="mt-1 text-3xl font-semibold leading-tight text-white">
                  Encomendas
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                  Toque em uma categoria abaixo para ver fotos reais, escolher sabores e montar sua
                  sacola.
                </p>

                {/* Chips informativos rápidos */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRulesModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm transition hover:bg-white/22"
                  >
                    <CalendarClock className="h-3.5 w-3.5 text-[#f6eed6]" />
                    <span>Mín. {rules.minAdvanceDays} dias • Sinal {rules.depositPercent}%</span>
                  </button>
                  <a
                    href={store.menuDoDiaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/15 px-3 py-1.5 text-[11px] font-semibold text-[#f6eed6] transition hover:bg-black/25"
                  >
                    <span>Cardápio do Dia</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </section>

            {/* Ondas orgânicas empilhadas (igual ao Cardápio Diário) */}
            {categories.length === 0 ? (
              <div className="flex-1 rounded-t-[38px] bg-[#faf8f5] px-6 py-12 text-center -mt-12 relative z-10">
                <h2 className="text-xl font-semibold text-[#2c1e16]">
                  Encomendas temporariamente pausadas
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#65554a]">
                  Fale diretamente com nossa equipe no WhatsApp para verificar disponibilidade.
                </p>
                <a
                  href={buildWhatsAppUrl(
                    'Olá, equipe Bola de Grude! Gostaria de consultar disponibilidade para encomenda.',
                    store.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0a5f6c] px-6 py-3 text-xs font-bold text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chamar no WhatsApp</span>
                </a>
              </div>
            ) : (
              <div className="relative z-10 flex flex-1 flex-col">
                {categories.map((cat, idx) => {
                  const isLast = idx === categories.length - 1;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setOpenCategoryId(cat.id)}
                      style={{
                        animationDelay: `${idx * 90 + 100}ms`,
                      }}
                      className={`enc-wave-band enc-wave-band--enter ${
                        isLast ? 'enc-wave-band--last' : ''
                      }`}
                    >
                      {/* Curva S orgânica da onda */}
                      <svg
                        className="enc-wave-band__cap"
                        viewBox="0 0 440 84"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,48 C110,-12 290,98 440,22 L440,84 L0,84 Z"
                          fill={cat.theme.bg}
                        />
                      </svg>

                      <div
                        className="enc-wave-band__body"
                        style={{ backgroundColor: cat.theme.bg }}
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div className="enc-wave-band__thumb bg-white/40">
                            <img
                              src={cat.coverImage}
                              alt={cat.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p
                              className="text-[10px] font-extrabold uppercase tracking-[0.16em] opacity-80"
                              style={{ color: cat.theme.subInk }}
                            >
                              {cat.kicker}
                            </p>
                            <h2
                              className="truncate font-sans text-xl font-extrabold tracking-tight"
                              style={{ color: cat.theme.ink }}
                            >
                              {cat.title}
                            </h2>
                            <p
                              className="mt-0.5 line-clamp-2 text-xs leading-snug opacity-85"
                              style={{ color: cat.theme.subInk }}
                            >
                              {cat.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span
                            className="block text-2xl font-extrabold leading-none tracking-tight"
                            style={{ color: cat.theme.ink }}
                          >
                            {cat.countLabel}
                          </span>
                          <span
                            className="mt-0.5 block text-[10px] font-bold uppercase opacity-75"
                            style={{ color: cat.theme.subInk }}
                          >
                            {cat.kind === 'cake' ? 'recheios' : 'opções'}
                          </span>
                        </div>

                        {!isLast && (
                          <div
                            className="enc-wave-band__apron"
                            style={{ backgroundColor: cat.theme.bg }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </main>

        {/* DOCK BRANCO CANTO INFERIOR DIREITO (HOME — ASSINATURA CARDÁPIO DIÁRIO) */}
        <button
          key={`dock-${bagBumpKey}`}
          type="button"
          onClick={() => {
            setSubmitted(null);
            setShowBagModal(true);
          }}
          className={`enc-corner-dock ${bagBumpKey > 0 ? 'enc-jelly-pop' : ''}`}
          aria-label="Abrir sacola de encomendas"
        >
          {bag.length === 0 ? (
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#0a5f6c]" />
              <span className="text-xs font-extrabold text-[#0a5f6c]">Sacola</span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <ShoppingBag className="h-5 w-5 text-[#0a5f6c]" />
                <span className="absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#8b1e24] px-1 text-[10px] font-extrabold text-white shadow-sm">
                  {bag.length}
                </span>
              </div>
              <div className="text-left leading-tight">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#65554a]">
                  Sacola
                </p>
                <p className="text-xs font-extrabold text-[#0a5f6c]">
                  {bagEstimatedTotal !== null ? formatBRL(bagEstimatedTotal) : `${bag.length} item(ns)`}
                </p>
              </div>
            </div>
          )}
        </button>

        {/* =====================================================
            TELA 2 (DETALHE): PULL-UP BRANCA SUPER VISUAL
           ===================================================== */}
        <section
          ref={detailScrollRef}
          className="enc-view enc-view--detail no-scrollbar"
          aria-label="Detalhes da categoria de encomenda"
        >
          {activeCategory && (
            <>
              {/* Faixa superior na cor da onda aberta */}
              <div
                className="relative h-2.5 w-full shrink-0 transition-colors duration-300"
                style={{ backgroundColor: activeCategory.theme.bg }}
              />

              {/* Topo fixo clean white */}
              <header className="sticky top-0 z-20 flex items-center justify-between gap-2 bg-white/95 px-5 pt-4 pb-3 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setOpenCategoryId(null)}
                  className="inline-flex items-center gap-1.5 py-1 pr-2 text-sm font-semibold text-[#65554a] transition hover:text-[#2c1e16]"
                >
                  <X className="h-4 w-4" />
                  <span>Voltar</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRulesModal(true)}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f6f1ea] text-[#2c1e16] transition hover:bg-[#efe7dc]"
                    title="Regras e prazos"
                    aria-label="Regras de encomenda"
                  >
                    <CalendarClock className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearchModal(true);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f6f1ea] text-[#2c1e16] transition hover:bg-[#efe7dc]"
                    aria-label="Buscar"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null);
                      setShowBagModal(true);
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#e7f4f3] px-3 text-xs font-extrabold text-[#0a5f6c] transition hover:bg-[#d7ecea]"
                    aria-label="Abrir sacola"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>{bag.length}</span>
                  </button>
                </div>
              </header>

              {/* Cabeçalho editorial em 2 linhas + grifo pastel animado + pills de troca rápida */}
              <div className="px-5 pt-1 pb-4">
                <p className="enc-editorial-line1">{activeCategory.kicker}</p>
                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <h2
                    key={activeCategory.id}
                    className="enc-editorial-line2 font-sans"
                    style={{ ['--enc-highlight' as string]: activeCategory.theme.highlight }}
                  >
                    {activeCategory.title}
                  </h2>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#65554a]">
                  {activeCategory.subtitle}
                </p>

                {/* Troca rápida entre categorias disponíveis */}
                <nav
                  aria-label="Outras categorias"
                  className="no-scrollbar -mx-5 mt-4 flex items-center gap-2 overflow-x-auto px-5 pb-1"
                >
                  {categories.map((cat) => {
                    const isCurrent = cat.id === activeCategory.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setOpenCategoryId(cat.id)}
                        className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                          isCurrent
                            ? 'bg-[#0a5f6c] text-white shadow-sm'
                            : 'bg-[#f6f1ea] text-[#2c1e16]/80 hover:bg-[#ede4d8]'
                        }`}
                      >
                        {cat.title}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* CORPO VISUAL DA CATEGORIA */}
              <div className="px-5 pb-28">
                {/* ==================== MODO 1: BOLOS DE FESTA ==================== */}
                {activeCategory.kind === 'cake' && selectedSize && (
                  <div className="space-y-5">
                    {/* Banner visual do bolo com preview ao vivo */}
                    <div className="overflow-hidden rounded-[26px] border border-[#2c1e16]/8 bg-[#faf7f3]">
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f4efe8]">
                        <img
                          src={activeCategory.coverImage}
                          alt="Bolo artesanal Bola de Grude"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#2c1e16]/75 via-[#2c1e16]/15 to-transparent" />
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold text-[#0a5f6c] shadow-sm">
                          <Store className="h-3 w-3" />
                          Retirada na loja
                        </span>
                        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2 text-white">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#f6eed6]">
                              Seu bolo montado
                            </p>
                            <p className="text-base font-extrabold leading-tight">
                              {selectedSize.label} • Aro {selectedSize.aro}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="rounded-2xl bg-[#0a5f6c] px-3 py-1.5 text-sm font-extrabold text-white shadow-md">
                              {formatBRL(currentCakePrice)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Resumo vivo das escolhas */}
                      <div className="flex flex-wrap gap-1.5 p-3.5 text-[11px]">
                        <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#2c1e16] ring-1 ring-[#2c1e16]/8">
                          {FRUIT_OPTIONS.find((f) => f.key === selectedFruit)?.emoji}{' '}
                          {FRUIT_OPTIONS.find((f) => f.key === selectedFruit)?.label}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#2c1e16] ring-1 ring-[#2c1e16]/8">
                          🍰 {selectedBatter}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#0a5f6c] ring-1 ring-[#0a5f6c]/20">
                          🍫{' '}
                          {selectedFillings.length > 0
                            ? selectedFillings.map((f) => f.name).join(' + ')
                            : 'Escolha o recheio'}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#2c1e16] ring-1 ring-[#2c1e16]/8">
                          ✨ {selectedFrosting?.name}
                        </span>
                      </div>
                    </div>

                    {/* 1º Passo: Fruta & Tamanho */}
                    <div className="space-y-3">
                      <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                        1º Passo • Fruta e Tamanho
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {FRUIT_OPTIONS.map((fruit) => {
                          const active = selectedFruit === fruit.key;
                          return (
                            <button
                              key={fruit.key}
                              type="button"
                              onClick={() => setSelectedFruit(fruit.key)}
                              className={`rounded-2xl border px-2.5 py-2.5 text-xs font-bold transition ${
                                active
                                  ? 'border-[#c59b27] bg-[#f6eed6] text-[#2c1e16] shadow-sm'
                                  : 'border-[#2c1e16]/10 bg-[#faf7f3] text-[#65554a]'
                              }`}
                            >
                              <span className="mr-1">{fruit.emoji}</span>
                              {fruit.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-2.5">
                        {ordersSection.cakeSizes.map((size) => {
                          const active = size.id === selectedSize.id;
                          const price = getCakePrice(size, selectedFruit);
                          return (
                            <button
                              key={size.id}
                              type="button"
                              onClick={() => setSelectedSizeId(size.id)}
                              className={`flex w-full items-center justify-between rounded-[22px] border p-4 text-left transition ${
                                active
                                  ? 'border-[#0a5f6c] bg-[#0a5f6c]/6 ring-2 ring-[#0a5f6c]/20'
                                  : 'border-[#2c1e16]/10 bg-[#faf7f3] hover:border-[#0a5f6c]/35'
                              }`}
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-extrabold text-[#2c1e16]">
                                    {size.label}
                                  </span>
                                  <span className="rounded-full bg-[#0a5f6c]/10 px-2 py-0.5 text-[10px] font-bold text-[#0a5f6c]">
                                    Aro {size.aro}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs text-[#65554a]">
                                  {size.fatias} • aprox. {size.pesoAproximado}
                                </p>
                              </div>
                              <span className="text-base font-extrabold text-[#0a5f6c]">
                                {formatBRL(price)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2º Passo: Massa */}
                    <div className="space-y-2.5 border-t border-[#2c1e16]/8 pt-4">
                      <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                        2º Passo • Massa
                      </h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {ordersSection.cakeBatters.map((batter) => {
                          const active = selectedBatter === batter;
                          return (
                            <button
                              key={batter}
                              type="button"
                              onClick={() => setSelectedBatter(batter)}
                              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-bold transition ${
                                active
                                  ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                  : 'border-[#2c1e16]/10 bg-[#faf7f3] text-[#2c1e16]'
                              }`}
                            >
                              {active && <Check className="h-3.5 w-3.5" />}
                              <span>{batter}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 3º Passo: Recheios */}
                    <div className="space-y-2.5 border-t border-[#2c1e16]/8 pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                          3º Passo • Até 2 Recheios
                        </h3>
                        <span className="rounded-full bg-[#faf7f3] px-2.5 py-0.5 text-[11px] font-bold text-[#2c1e16]">
                          {selectedFillings.some((f) => f.cannotCombine)
                            ? '1 exclusivo'
                            : `${selectedFillings.length}/2`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#65554a]">
                        Sabores com <strong>(*)</strong> são exclusivos e não combinam com outro
                        recheio.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ordersSection.cakeFillings.map((filling) => {
                          const active = selectedFillingIds.includes(filling.id);
                          return (
                            <button
                              key={filling.id}
                              type="button"
                              onClick={() => handleToggleFilling(filling.id)}
                              className={`inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold transition ${
                                active
                                  ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white shadow-sm'
                                  : 'border-[#2c1e16]/12 bg-[#faf7f3] text-[#2c1e16]'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                              <span>
                                {filling.name}
                                {filling.cannotCombine ? ' *' : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {cakeError && (
                        <p className="text-xs font-semibold text-red-700">{cakeError}</p>
                      )}
                    </div>

                    {/* 4º Passo: Cobertura */}
                    <div className="space-y-2.5 border-t border-[#2c1e16]/8 pt-4">
                      <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                        4º Passo • Cobertura
                      </h3>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {ordersSection.cakeFrostings.map((frost) => {
                          const active = frost.id === selectedFrosting?.id;
                          return (
                            <button
                              key={frost.id}
                              type="button"
                              onClick={() => setSelectedFrostingId(frost.id)}
                              className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-bold transition ${
                                active
                                  ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                  : 'border-[#2c1e16]/10 bg-[#faf7f3] text-[#2c1e16]'
                              }`}
                            >
                              {active && <Check className="h-3.5 w-3.5" />}
                              <span>{frost.name}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#65554a]">
                        {rules.cakeDecorationNote}
                      </p>
                    </div>

                    {/* Botão Adicionar Bolo à Sacola */}
                    <button
                      type="button"
                      onClick={handleAddCakeToBag}
                      className={`btn-dynamic btn-sheen flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-extrabold text-white shadow-teal-glow ${
                        cakeJustAdded
                          ? 'bg-emerald-600'
                          : 'bg-[#0a5f6c] hover:bg-[#074953]'
                      }`}
                    >
                      {cakeJustAdded ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Bolo adicionado à sacola!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          <span>Adicionar Bolo à Sacola • {formatBRL(currentCakePrice)}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* ==================== MODO 2: DOCINHOS & MINI PIPOCA ==================== */}
                {activeCategory.kind === 'sweets' && (
                  <div className="space-y-3.5">
                    {ordersSection.partySweetTiers.map((tier, idx) => (
                      <div
                        key={tier.id}
                        style={{ animationDelay: `${idx * 60 + 80}ms` }}
                        onClick={() => openSweetSheet(tier)}
                        className="enc-squircle-card enc-squircle-card--enter flex cursor-pointer items-center gap-3.5 p-3.5"
                      >
                        <div className="enc-thumb-squircle bg-[#f4efe8]">
                          <img
                            src={tier.image || '/images/produtos/brigadeiros.jpg'}
                            alt={tier.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-sans text-sm font-extrabold leading-snug text-[#2c1e16]">
                            {tier.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#65554a]">
                            {tier.flavors}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-[#0a5f6c]">
                              A partir de {formatBRL(tier.price25)}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-3 py-1.5 text-[11px] font-bold text-white">
                              <Plus className="h-3 w-3" />
                              Escolher
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}

                    {ordersSection.miniPopcorn.enabled && (
                      <div
                        style={{
                          animationDelay: `${ordersSection.partySweetTiers.length * 60 + 80}ms`,
                        }}
                        className="enc-squircle-card enc-squircle-card--enter p-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="enc-thumb-squircle bg-[#f4efe8]">
                            <img
                              src={
                                ordersSection.miniPopcorn.image ||
                                '/images/produtos/palha-italiana.jpg'
                              }
                              alt={ordersSection.miniPopcorn.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-sans text-sm font-extrabold text-[#2c1e16]">
                              {ordersSection.miniPopcorn.name}
                            </h3>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#65554a]">
                              {ordersSection.miniPopcorn.description}
                            </p>
                            <p className="mt-1.5 text-xs font-extrabold text-[#0a5f6c]">
                              {formatBRL(ordersSection.miniPopcorn.unitPrice)}/un • Mín.{' '}
                              {ordersSection.miniPopcorn.minQty} un.
                            </p>
                          </div>
                        </div>

                        <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#2c1e16]/8 pt-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPopcornQty((q) =>
                                  Math.max(ordersSection.miniPopcorn.minQty || 15, q - 5)
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2c1e16]/15 bg-white text-[#2c1e16]"
                              aria-label="Diminuir"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="min-w-[3.25rem] text-center text-sm font-extrabold text-[#2c1e16]">
                              {popcornQty} un
                            </span>
                            <button
                              type="button"
                              onClick={() => setPopcornQty((q) => q + 5)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2c1e16]/15 bg-white text-[#2c1e16]"
                              aria-label="Aumentar"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={handleAddPopcornToBag}
                            className="btn-dynamic inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c] px-4 py-2 text-xs font-bold text-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>
                              Adicionar •{' '}
                              {formatBRL(popcornQty * ordersSection.miniPopcorn.unitPrice)}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== MODO 3: OUTRAS CATEGORIAS VISUAIS ==================== */}
                {activeCategory.kind === 'custom' && activeCategory.customCategory && (
                  <div className="space-y-3.5">
                    {activeCategory.customCategory.pickupOnly && (
                      <div className="flex items-start gap-2 rounded-2xl bg-[#0a5f6c]/8 px-3.5 py-2.5 text-xs text-[#06424b]">
                        <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#0a5f6c]" />
                        <span>
                          <strong>Retirada exclusiva na loja:</strong>{' '}
                          {store.storeAddressShort}.
                        </span>
                      </div>
                    )}

                    {(activeCategory.customCategory.visualItems &&
                    activeCategory.customCategory.visualItems.length > 0
                      ? activeCategory.customCategory.visualItems
                      : (activeCategory.customCategory.items.map((name, i) => ({
                          id: `${activeCategory.id}-${i}`,
                          name,
                          description: '',
                          image: activeCategory.coverImage,
                        })) as CustomOrderItem[])
                    ).map((item, idx) => (
                      <div
                        key={item.id}
                        style={{ animationDelay: `${idx * 55 + 70}ms` }}
                        onClick={() => openCustomItemSheet(activeCategory.customCategory!, item)}
                        className="enc-squircle-card enc-squircle-card--enter flex cursor-pointer items-center gap-3.5 p-3.5"
                      >
                        <div className="enc-thumb-squircle bg-[#f4efe8]">
                          <img
                            src={item.image || activeCategory.coverImage}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-sans text-sm font-extrabold leading-snug text-[#2c1e16]">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#65554a]">
                              {item.description}
                            </p>
                          )}
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-[#0a5f6c]">
                              {typeof item.price === 'number' && item.price > 0
                                ? formatBRL(item.price)
                                : 'Sob consulta'}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#0a5f6c] px-3 py-1.5 text-[11px] font-bold text-white">
                              <Plus className="h-3 w-3" />
                              Escolher
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* BARRA CTA INFERIOR DIREITA NA TELA DE DETALHE (ASSINATURA DO CARDÁPIO DIÁRIO) */}
        {activeCategory && bag.length > 0 && (
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 flex justify-end">
            <button
              key={`cta-${bagBumpKey}`}
              type="button"
              onClick={() => {
                setSubmitted(null);
                setShowBagModal(true);
              }}
              className="enc-corner-cta pointer-events-auto"
            >
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-extrabold tracking-normal">
                {bag.length}
              </span>
              <span>VER SACOLA</span>
              {bagEstimatedTotal !== null && (
                <>
                  <span className="opacity-50">•</span>
                  <span className="font-extrabold tracking-normal">
                    {formatBRL(bagEstimatedTotal)}
                  </span>
                </>
              )}
            </button>
          </div>
        )}

        {/* TOAST DE FEEDBACK */}
        {toastText && (
          <div className="pointer-events-none absolute top-16 left-1/2 z-50 -translate-x-1/2">
            <div className="enc-sheet-enter whitespace-nowrap rounded-2xl bg-[#2c1e16] px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
              {toastText}
            </div>
          </div>
        )}

        {/* =====================================================
            MODAL: ESCOLHER TAMANHO DE PRODUTO (OUTRAS CATEGORIAS)
           ===================================================== */}
        {selectedCustomModal && (
          <div
            className="absolute inset-0 z-50 flex items-end justify-center bg-[#0f2428]/50 backdrop-blur-xs"
            onClick={() => setSelectedCustomModal(null)}
          >
            <div
              className="enc-sheet-enter flex max-h-[90%] w-full flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <button
                  type="button"
                  onClick={() => setSelectedCustomModal(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65554a] hover:text-[#2c1e16]"
                >
                  <X className="h-4 w-4" />
                  <span>Cancelar</span>
                </button>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0a5f6c]">
                  {selectedCustomModal.category.name}
                </span>
              </div>

              <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-6">
                <div className="overflow-hidden rounded-[24px] bg-[#f4efe8]">
                  <img
                    src={
                      selectedCustomModal.item.image ||
                      selectedCustomModal.category.coverImage ||
                      '/images/encomendas/torta-morango.webp'
                    }
                    alt={selectedCustomModal.item.name}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                <div>
                  <h3 className="text-xl font-semibold leading-tight text-[#2c1e16]">
                    {selectedCustomModal.item.name}
                  </h3>
                  {selectedCustomModal.item.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#65554a]">
                      {selectedCustomModal.item.description}
                    </p>
                  )}
                  <p className="mt-2 text-sm font-extrabold text-[#0a5f6c]">
                    {typeof selectedCustomModal.item.price === 'number' &&
                    selectedCustomModal.item.price > 0
                      ? formatBRL(selectedCustomModal.item.price)
                      : 'Valor confirmado pelo WhatsApp conforme o tamanho'}
                  </p>
                </div>

                {/* Tamanhos / Quantidades */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                    Escolha o tamanho ou quantidade
                  </label>
                  {selectedCustomModal.category.sizes.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedCustomModal.category.sizes.map((size) => {
                        const active = modalSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setModalSize(size)}
                            className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                              active
                                ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                : 'border-[#2c1e16]/12 bg-[#faf7f3] text-[#2c1e16]'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <input
                    type="text"
                    value={modalSize}
                    onChange={(e) => setModalSize(e.target.value)}
                    placeholder="Ou digite um tamanho/quantidade específico..."
                    className="mt-2.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf7f3] px-4 py-3 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                    Algum detalhe para este item? (opcional)
                  </label>
                  <input
                    type="text"
                    value={modalItemNote}
                    onChange={(e) => setModalItemNote(e.target.value)}
                    placeholder="Ex.: bilhete de presente, preferência de sabor..."
                    className="mt-1.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf7f3] px-4 py-3 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-[#2c1e16]/8 bg-white pt-2">
                <button
                  type="button"
                  onClick={handleConfirmCustomToBag}
                  className="enc-corner-cta"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar à Sacola</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================
            MODAL: ESCOLHER DOCINHOS DE FESTA (PACOTES + SABORES)
           ===================================================== */}
        {selectedSweetModal && (
          <div
            className="absolute inset-0 z-50 flex items-end justify-center bg-[#0f2428]/50 backdrop-blur-xs"
            onClick={() => setSelectedSweetModal(null)}
          >
            <div
              className="enc-sheet-enter flex max-h-[90%] w-full flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <button
                  type="button"
                  onClick={() => setSelectedSweetModal(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65554a]"
                >
                  <X className="h-4 w-4" />
                  <span>Cancelar</span>
                </button>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0a5f6c]">
                  Docinhos de Festa
                </span>
              </div>

              <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 pb-6">
                <div className="overflow-hidden rounded-[24px] bg-[#f4efe8]">
                  <img
                    src={selectedSweetModal.image || '/images/produtos/brigadeiros.jpg'}
                    alt={selectedSweetModal.name}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-[#2c1e16]">
                    {selectedSweetModal.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#65554a]">
                    {selectedSweetModal.flavors}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                    Quantidade do pacote
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        { qty: 25, price: selectedSweetModal.price25 },
                        { qty: 50, price: selectedSweetModal.price50 },
                        { qty: 100, price: selectedSweetModal.price100 },
                      ] as const
                    ).map((opt) => {
                      const active = sweetModalQty === opt.qty;
                      return (
                        <button
                          key={opt.qty}
                          type="button"
                          onClick={() => setSweetModalQty(opt.qty)}
                          className={`rounded-2xl border p-3 text-center transition ${
                            active
                              ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                              : 'border-[#2c1e16]/12 bg-[#faf7f3] text-[#2c1e16]'
                          }`}
                        >
                          <span className="block text-sm font-extrabold">{opt.qty} un.</span>
                          <span
                            className={`mt-0.5 block text-xs font-semibold ${
                              active ? 'text-[#f6eed6]' : 'text-[#0a5f6c]'
                            }`}
                          >
                            {formatBRL(opt.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Chips clicáveis de sabores */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                    Toque nos sabores desejados
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {parseFlavorList(selectedSweetModal.flavors).map((flavor) => {
                      const active = sweetModalFlavors.includes(flavor);
                      return (
                        <button
                          key={flavor}
                          type="button"
                          onClick={() =>
                            setSweetModalFlavors((prev) =>
                              prev.includes(flavor)
                                ? prev.filter((f) => f !== flavor)
                                : [...prev, flavor]
                            )
                          }
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                              : 'border-[#2c1e16]/12 bg-[#faf7f3] text-[#2c1e16]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                          <span>{flavor}</span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={sweetModalNote}
                    onChange={(e) => setSweetModalNote(e.target.value)}
                    placeholder="Divisão de quantidades (ex.: 25 tradicional + 25 ninho)..."
                    className="mt-2.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf7f3] px-4 py-3 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end border-t border-[#2c1e16]/8 bg-white pt-2">
                <button
                  type="button"
                  onClick={handleConfirmSweetToBag}
                  className="enc-corner-cta"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    Adicionar •{' '}
                    {formatBRL(
                      sweetModalQty === 25
                        ? selectedSweetModal.price25
                        : sweetModalQty === 50
                          ? selectedSweetModal.price50
                          : selectedSweetModal.price100
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================
            MODAL: BUSCA INSTANTÂNEA
           ===================================================== */}
        {showSearchModal && (
          <div
            className="absolute inset-0 z-50 flex items-end justify-center bg-[#0f2428]/50 backdrop-blur-xs"
            onClick={() => setShowSearchModal(false)}
          >
            <div
              className="enc-sheet-enter flex h-[84%] w-full flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 pt-4 pb-2">
                <button
                  type="button"
                  onClick={() => setShowSearchModal(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65554a]"
                >
                  <X className="h-4 w-4" />
                  <span>Fechar</span>
                </button>
                <p className="enc-editorial-line1 mt-2">Buscar em</p>
                <h2
                  className="enc-editorial-line2 font-sans"
                  style={{ ['--enc-highlight' as string]: '#84d4ce' }}
                >
                  Encomendas
                </h2>

                <div className="relative mt-4">
                  <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#65554a]" />
                  <input
                    type="search"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Bolo, banoffee, brigadeiro, morango, caixa..."
                    className="w-full rounded-[20px] border border-[#2c1e16]/12 bg-[#faf6f1] py-3.5 pr-4 pl-11 text-sm text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
                {!searchQuery.trim() ? (
                  <p className="py-8 text-center text-xs text-[#65554a]">
                    Digite o nome de um bolo, torta, brigadeiro ou presente para encontrar rápido.
                  </p>
                ) : searchResults.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#65554a]">
                    Nenhum item encontrado para “{searchQuery}”.
                  </p>
                ) : (
                  searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={res.onSelect}
                      className="enc-squircle-card flex w-full items-center gap-3 p-3 text-left"
                    >
                      <img
                        src={res.image}
                        alt={res.title}
                        className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0a5f6c]">
                          {res.categoryTitle}
                        </span>
                        <p className="truncate text-sm font-extrabold text-[#2c1e16]">{res.title}</p>
                        <p className="truncate text-xs text-[#65554a]">{res.subtitle}</p>
                        <p className="mt-1 text-xs font-bold text-[#0a5f6c]">{res.priceLabel}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================
            MODAL: REGRAS DE ENCOMENDA & GUIA DE TAMANHOS
           ===================================================== */}
        {showRulesModal && (
          <div
            className="absolute inset-0 z-50 flex items-end justify-center bg-[#0f2428]/50 backdrop-blur-xs"
            onClick={() => setShowRulesModal(false)}
          >
            <div
              className="enc-sheet-enter flex max-h-[86%] w-full flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <button
                  type="button"
                  onClick={() => setShowRulesModal(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65554a]"
                >
                  <X className="h-4 w-4" />
                  <span>Fechar</span>
                </button>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0a5f6c]">
                  Menu Festa
                </span>
              </div>

              <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-5 pb-8">
                <div>
                  <p className="enc-editorial-line1">Informações</p>
                  <h2
                    className="enc-editorial-line2 font-sans"
                    style={{ ['--enc-highlight' as string]: '#fbeba8' }}
                  >
                    Importantes
                  </h2>
                </div>

                <ul className="space-y-2.5 text-xs leading-relaxed text-[#65554a]">
                  {rules.importantNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0a5f6c]" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>

                {rules.blockedWeekdays.length > 0 && (
                  <div className="rounded-2xl bg-[#0a5f6c] px-4 py-3 text-center text-xs font-bold tracking-wide text-white">
                    NÃO PEGAMOS ENCOMENDAS PARA {blockedDaysLabel.toUpperCase()}
                  </div>
                )}

                {ordersSection.enableCakeBuilder && ordersSection.cakeSizes.length > 0 && (
                  <div className="rounded-2xl border border-[#2c1e16]/10 bg-[#faf7f3] p-4">
                    <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                      Guia de Tamanhos (Bolos)
                    </h3>
                    <div className="mt-3 space-y-2">
                      {ordersSection.cakeSizes.map((size) => (
                        <div
                          key={size.id}
                          className="flex items-center justify-between border-b border-[#2c1e16]/6 pb-2 text-xs last:border-none last:pb-0"
                        >
                          <span className="font-bold text-[#2c1e16]">
                            {size.label} ({size.aro})
                          </span>
                          <span className="text-[#65554a]">
                            {size.fatias} • ~{size.pesoAproximado}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[11px] leading-relaxed text-[#65554a]">
                      {rules.cakeSizeFootnote}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================
            MODAL: SACOLA & FINALIZAÇÃO DA PRÉ-ENCOMENDA
           ===================================================== */}
        {showBagModal && (
          <div
            className="absolute inset-0 z-50 flex items-end justify-center bg-[#0f2428]/55 backdrop-blur-xs"
            onClick={() => setShowBagModal(false)}
          >
            <div
              className="enc-sheet-enter flex h-[92%] w-full flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#2c1e16]/8 px-5 pt-4 pb-3">
                <button
                  type="button"
                  onClick={() => setShowBagModal(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#65554a]"
                >
                  <X className="h-4 w-4" />
                  <span>Continuar escolhendo</span>
                </button>
                <span className="text-xs font-extrabold text-[#0a5f6c]">
                  Sacola ({bag.length})
                </span>
              </div>

              <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-5">
                {submitted ? (
                  <div className="py-6 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold text-[#2c1e16]">
                      Pré-encomenda registrada, {submitted.clienteNome.split(' ')[0]}!
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#65554a]">
                      Recebemos sua encomenda ({submitted.itemsCount}{' '}
                      {submitted.itemsCount === 1 ? 'item' : 'itens'}) para{' '}
                      <strong>
                        {submitted.dataBR} às {submitted.horarioDesejado}
                      </strong>
                      .
                    </p>

                    {submitted.estimatedTotal !== null && (
                      <div className="mt-4 rounded-2xl border border-[#0a5f6c]/20 bg-[#faf7f3] p-3.5 text-xs">
                        <p>
                          Valor estimado:{' '}
                          <strong className="text-[#2c1e16]">
                            {formatBRL(submitted.estimatedTotal)}
                            {submitted.hasConsultItems ? ' (+ itens sob consulta)' : ''}
                          </strong>
                        </p>
                        <p className="mt-1">
                          Sinal ({submitted.depositPercent}%):{' '}
                          <strong className="text-[#0a5f6c]">
                            {formatBRL((submitted.estimatedTotal * submitted.depositPercent) / 100)}
                          </strong>
                        </p>
                      </div>
                    )}

                    {submitted.syncedWithIntranet && (
                      <p className="mt-3 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c]/10 px-3.5 py-1 text-xs font-semibold text-[#0a5f6c]">
                          <Sparkles className="h-3.5 w-3.5" />
                          Agenda da cozinha notificada automaticamente
                        </span>
                      </p>
                    )}

                    <div className="mt-6 space-y-2.5">
                      <a
                        href={submitted.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-dynamic btn-sheen flex w-full items-center justify-center gap-2 rounded-full bg-[#0a5f6c] px-6 py-3.5 text-xs font-extrabold text-white shadow-teal-glow"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Confirmar e pagar sinal no WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(null);
                          setShowBagModal(false);
                        }}
                        className="w-full rounded-full border border-[#2c1e16]/15 py-3 text-xs font-bold text-[#2c1e16]"
                      >
                        Voltar ao catálogo
                      </button>
                    </div>
                  </div>
                ) : bag.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#faf7f3] text-[#0a5f6c]">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-xl font-semibold text-[#2c1e16]">
                      Sua sacola está vazia
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#65554a]">
                      Explore os bolos de festa, docinhos, tortas inteiras e caixas de presente para
                      montar sua encomenda.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowBagModal(false)}
                      className="mt-5 rounded-full bg-[#0a5f6c] px-6 py-3 text-xs font-bold text-white"
                    >
                      Explorar catálogo
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCheckoutSubmit} noValidate className="space-y-5">
                    {/* Itens da sacola */}
                    <div className="space-y-2.5">
                      <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                        Itens da sua encomenda
                      </h3>
                      {bag.map((item) => (
                        <div
                          key={item.uid}
                          className="flex items-start gap-3 rounded-2xl border border-[#2c1e16]/10 bg-[#faf7f3] p-3"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-extrabold text-[#2c1e16]">{item.title}</p>
                              <button
                                type="button"
                                onClick={() => removeFromBag(item.uid)}
                                className="rounded-lg p-1 text-red-700 hover:bg-red-50"
                                aria-label="Remover item"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#65554a]">
                              {item.details}
                            </p>
                            <p className="mt-1 text-xs font-extrabold text-[#0a5f6c]">
                              {item.price !== null ? formatBRL(item.price) : 'Valor sob consulta'}
                            </p>
                          </div>
                        </div>
                      ))}

                      {bagEstimatedTotal !== null && (
                        <div className="flex items-center justify-between rounded-2xl border border-[#0a5f6c]/20 bg-[#0a5f6c]/8 px-4 py-3 text-xs">
                          <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0a5f6c]">
                              Total estimado{bagHasConsultItems ? ' (parcial)' : ''}
                            </span>
                            <span className="text-base font-extrabold text-[#2c1e16]">
                              {formatBRL(bagEstimatedTotal)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[10px] text-[#65554a]">
                              Sinal ({rules.depositPercent}%)
                            </span>
                            <span className="text-sm font-extrabold text-[#0a5f6c]">
                              {formatBRL(bagDepositValue ?? 0)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Agendamento */}
                    <div className="space-y-3 border-t border-[#2c1e16]/8 pt-4">
                      <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                        Data, Horário e Retirada
                      </h3>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2c1e16]/80">
                            Data desejada *
                          </label>
                          <input
                            type="date"
                            min={todayISO}
                            value={dataDesejada}
                            onChange={(e) => {
                              setDataDesejada(e.target.value);
                              setCheckoutErrors((prev) => ({ ...prev, dataDesejada: '' }));
                            }}
                            className="mt-1 w-full rounded-xl border border-[#2c1e16]/15 bg-[#faf7f3] px-3 py-2.5 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                          />
                          {checkoutErrors.dataDesejada && (
                            <p className="mt-1 text-[11px] text-red-700">
                              {checkoutErrors.dataDesejada}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2c1e16]/80">
                            Horário *
                          </label>
                          <input
                            type="time"
                            value={horarioDesejado}
                            onChange={(e) => {
                              setHorarioDesejado(e.target.value);
                              setCheckoutErrors((prev) => ({ ...prev, horarioDesejado: '' }));
                            }}
                            className="mt-1 w-full rounded-xl border border-[#2c1e16]/15 bg-[#faf7f3] px-3 py-2.5 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      {(timingInfo.isBlockedDay || timingInfo.isShortNotice) && (
                        <div
                          className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs leading-relaxed ${
                            timingInfo.isBlockedDay
                              ? 'border-red-200 bg-red-50 text-red-900'
                              : 'border-[#c59b27]/40 bg-[#f6eed6]/70 text-[#2c1e16]'
                          }`}
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <p>
                            {timingInfo.isBlockedDay ? (
                              <>
                                <strong>{timingInfo.weekdayName} não está disponível:</strong> não
                                pegamos encomendas para {blockedDaysLabel}.
                              </>
                            ) : (
                              <>
                                <strong>
                                  Antecedência mínima recomendada: {rules.minAdvanceDays} dias.
                                </strong>{' '}
                                Nossa equipe confirmará a agenda no WhatsApp.
                              </>
                            )}
                          </p>
                        </div>
                      )}

                      {/* Modalidade */}
                      {bagPickupOnly ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between rounded-2xl bg-[#0a5f6c] px-4 py-3 text-xs font-bold text-white">
                            <span className="inline-flex items-center gap-2">
                              <Store className="h-4 w-4" />
                              Retirar na loja (obrigatório para bolos/tortas)
                            </span>
                          </div>
                          <p className="flex items-start gap-1.5 text-[11px] text-[#65554a]">
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0a5f6c]" />
                            <span>
                              Retirada em <strong>{store.storeAddressShort}</strong>.
                            </span>
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {(
                            [
                              { value: 'Retirar na loja', label: 'Retirar na loja', icon: Store },
                              {
                                value: 'Entrega em Muzambinho',
                                label: 'Entrega',
                                icon: Truck,
                              },
                            ] as const
                          ).map(({ value, label, icon: Icon }) => {
                            const active = modalidade === value;
                            return (
                              <button
                                key={value}
                                type="button"
                                onClick={() => setModalidade(value)}
                                className={`flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-bold transition ${
                                  active
                                    ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                    : 'border-[#2c1e16]/12 bg-[#faf7f3] text-[#2c1e16]'
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {!bagPickupOnly && modalidade === 'Entrega em Muzambinho' && (
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2c1e16]/80">
                            Endereço em Muzambinho *
                          </label>
                          <input
                            type="text"
                            value={enderecoEntrega}
                            onChange={(e) => {
                              setEnderecoEntrega(e.target.value);
                              setCheckoutErrors((prev) => ({ ...prev, enderecoEntrega: '' }));
                            }}
                            placeholder="Rua, número, bairro e ponto de referência"
                            className="mt-1 w-full rounded-xl border border-[#2c1e16]/15 bg-[#faf7f3] px-3.5 py-2.5 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                          />
                          {checkoutErrors.enderecoEntrega && (
                            <p className="mt-1 text-[11px] text-red-700">
                              {checkoutErrors.enderecoEntrega}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Dados do Cliente */}
                    <div className="space-y-3 border-t border-[#2c1e16]/8 pt-4">
                      <h3 className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                        Seus Dados
                      </h3>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2c1e16]/80">
                            Seu nome *
                          </label>
                          <input
                            type="text"
                            value={clienteNome}
                            onChange={(e) => {
                              setClienteNome(e.target.value);
                              setCheckoutErrors((prev) => ({ ...prev, clienteNome: '' }));
                            }}
                            placeholder="Como podemos te chamar?"
                            className="mt-1 w-full rounded-xl border border-[#2c1e16]/15 bg-[#faf7f3] px-3.5 py-2.5 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                          />
                          {checkoutErrors.clienteNome && (
                            <p className="mt-1 text-[11px] text-red-700">
                              {checkoutErrors.clienteNome}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2c1e16]/80">
                            Seu WhatsApp *
                          </label>
                          <input
                            type="tel"
                            inputMode="numeric"
                            value={clienteWhatsapp}
                            onChange={(e) => {
                              setClienteWhatsapp(formatPhoneMask(e.target.value));
                              setCheckoutErrors((prev) => ({ ...prev, clienteWhatsapp: '' }));
                            }}
                            placeholder="(35) 99999-9999"
                            className="mt-1 w-full rounded-xl border border-[#2c1e16]/15 bg-[#faf7f3] px-3.5 py-2.5 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                          />
                          {checkoutErrors.clienteWhatsapp && (
                            <p className="mt-1 text-[11px] text-red-700">
                              {checkoutErrors.clienteWhatsapp}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2c1e16]/80">
                          Observações gerais (opcional)
                        </label>
                        <textarea
                          rows={2}
                          value={observacoesGerais}
                          onChange={(e) => setObservacoesGerais(e.target.value)}
                          placeholder="Recado para nossa equipe ou restrição alimentar..."
                          className="mt-1 w-full resize-none rounded-xl border border-[#2c1e16]/15 bg-[#faf7f3] px-3.5 py-2.5 text-xs text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-dynamic btn-sheen flex w-full items-center justify-center gap-2 rounded-full bg-[#0a5f6c] px-6 py-4 text-sm font-extrabold text-white shadow-teal-glow hover:bg-[#074953] disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Registrando pré-encomenda...</span>
                        </>
                      ) : (
                        <>
                          <MessageCircle className="h-4 w-4" />
                          <span>Enviar pré-encomenda no WhatsApp</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
