import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Cake,
  CalendarClock,
  Check,
  CheckCircle2,
  Gift,
  Info,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { useSiteContent } from '../context/SiteContentContext';
import type { CakeSizeOption } from '../types/siteContent';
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
import { Reveal } from './Reveal';

type FruitOption = 'semFruta' | 'morango' | 'abacaxi';
type Modality = 'Retirar na loja' | 'Entrega em Muzambinho';
type SweetPackQty = 0 | 25 | 50 | 100;

interface SubmittedOrderSummary {
  whatsappUrl: string;
  syncedWithIntranet: boolean;
  clienteNome: string;
  resumoCurto: string;
  dataBR: string;
  horarioDesejado: string;
  estimatedTotal: number | null;
  depositPercent: number;
}

const FRUIT_OPTIONS: { key: FruitOption; label: string }[] = [
  { key: 'semFruta', label: 'Sem Fruta' },
  { key: 'morango', label: 'Com Morango' },
  { key: 'abacaxi', label: 'Com Abacaxi' },
];

function getCakePrice(size: CakeSizeOption, fruit: FruitOption): number {
  if (fruit === 'morango') return size.priceMorango;
  if (fruit === 'abacaxi') return size.priceAbacaxi;
  return size.priceSemFruta;
}

export function OrderHubSection() {
  const { content } = useSiteContent();
  const { ordersSection, store } = content;
  const { rules } = ordersSection;

  // Lista dinâmica de abas (Bolos + Docinhos + Categorias Custom editáveis no Admin)
  const tabs = useMemo(() => {
    const list: { id: string; label: string; kind: 'cake' | 'sweets' | 'custom' }[] = [];
    if (ordersSection.enableCakeBuilder && ordersSection.cakeSizes.length > 0) {
      list.push({ id: '__cake__', label: 'Bolos de Festa', kind: 'cake' });
    }
    if (
      ordersSection.enablePartySweets &&
      (ordersSection.partySweetTiers.length > 0 || ordersSection.miniPopcorn.enabled)
    ) {
      list.push({ id: '__sweets__', label: 'Docinhos & Pipoca', kind: 'sweets' });
    }
    for (const cat of ordersSection.customCategories) {
      list.push({ id: cat.id, label: cat.name, kind: 'custom' });
    }
    return list;
  }, [ordersSection]);

  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0]?.id ?? '__cake__');

  // Garante que a aba ativa existe se o admin removeu alguma categoria
  useEffect(() => {
    if (tabs.length > 0 && !tabs.some((t) => t.id === activeTabId)) {
      setActiveTabId(tabs[0].id);
    }
  }, [tabs, activeTabId]);

  // Estado do Configurador de Bolos (4 passos do Menu Festa)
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

  // Estado de Docinhos & Mini Pipoca
  const [sweetPacks, setSweetPacks] = useState<Record<string, SweetPackQty>>(() => {
    const firstId = ordersSection.partySweetTiers[0]?.id;
    return firstId ? { [firstId]: 50 } : {};
  });
  const [sweetFlavorsNote, setSweetFlavorsNote] = useState('');
  const [includePopcorn, setIncludePopcorn] = useState(false);
  const [popcornQty, setPopcornQty] = useState<number>(
    () => ordersSection.miniPopcorn.minQty || 15
  );

  // Estado de Categorias Customizadas (Tortas, Caixas, Sazonal, etc.)
  const [customItem, setCustomItem] = useState('');
  const [customSize, setCustomSize] = useState('');

  // Campos comuns de agendamento e cliente
  const [dataDesejada, setDataDesejada] = useState(() =>
    getSuggestedOrderDate(rules.minAdvanceDays, rules.blockedWeekdays)
  );
  const [horarioDesejado, setHorarioDesejado] = useState('15:00');
  const [modalidade, setModalidade] = useState<Modality>('Retirar na loja');
  const [enderecoEntrega, setEnderecoEntrega] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [clienteNome, setClienteNome] = useState('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedOrderSummary | null>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const activeCustomCategory =
    activeTab?.kind === 'custom'
      ? ordersSection.customCategories.find((c) => c.id === activeTab.id) ?? null
      : null;

  // Atualiza seleções padrão ao trocar de categoria customizada
  useEffect(() => {
    if (activeCustomCategory) {
      setCustomItem(activeCustomCategory.items[0] ?? '');
      setCustomSize(activeCustomCategory.sizes[0] ?? '');
      if (activeCustomCategory.pickupOnly) {
        setModalidade('Retirar na loja');
        setEnderecoEntrega('');
      }
    }
  }, [activeCustomCategory?.id]);

  // Garante que Bolos sejam sempre Retirada na loja
  const isPickupOnly =
    activeTab?.kind === 'cake' || Boolean(activeCustomCategory?.pickupOnly);

  useEffect(() => {
    if (isPickupOnly) {
      setModalidade('Retirar na loja');
      setEnderecoEntrega('');
    }
  }, [isPickupOnly]);

  // Valores selecionados do configurador de bolo
  const selectedSize =
    ordersSection.cakeSizes.find((s) => s.id === selectedSizeId) ?? ordersSection.cakeSizes[0];
  const selectedFrosting =
    ordersSection.cakeFrostings.find((f) => f.id === selectedFrostingId) ??
    ordersSection.cakeFrostings[0];
  const selectedFillings = ordersSection.cakeFillings.filter((f) =>
    selectedFillingIds.includes(f.id)
  );

  // Lógica oficial dos até 2 recheios + regra (*) não combinável
  function handleToggleFilling(fillingId: string) {
    const target = ordersSection.cakeFillings.find((f) => f.id === fillingId);
    if (!target) return;

    setErrors((prev) => ({ ...prev, fillings: '' }));

    setSelectedFillingIds((prev) => {
      if (prev.includes(fillingId)) {
        return prev.filter((id) => id !== fillingId);
      }
      if (target.cannotCombine) {
        return [fillingId];
      }
      const hasExclusiveSelected = prev.some(
        (id) => ordersSection.cakeFillings.find((f) => f.id === id)?.cannotCombine
      );
      if (hasExclusiveSelected) {
        return [fillingId];
      }
      if (prev.length >= 2) {
        return [prev[1], fillingId];
      }
      return [...prev, fillingId];
    });
  }

  // Cálculo em tempo real do valor estimado e sinal de 50%
  const estimatedTotal = useMemo<number | null>(() => {
    if (activeTab?.kind === 'cake' && selectedSize) {
      return getCakePrice(selectedSize, selectedFruit);
    }
    if (activeTab?.kind === 'sweets') {
      let total = 0;
      for (const tier of ordersSection.partySweetTiers) {
        const qty = sweetPacks[tier.id] ?? 0;
        if (qty === 25) total += tier.price25;
        if (qty === 50) total += tier.price50;
        if (qty === 100) total += tier.price100;
      }
      if (ordersSection.miniPopcorn.enabled && includePopcorn) {
        const safeQty = Math.max(ordersSection.miniPopcorn.minQty, popcornQty);
        total += safeQty * ordersSection.miniPopcorn.unitPrice;
      }
      return total > 0 ? total : null;
    }
    return null;
  }, [
    activeTab?.kind,
    selectedSize,
    selectedFruit,
    ordersSection.partySweetTiers,
    ordersSection.miniPopcorn,
    sweetPacks,
    includePopcorn,
    popcornQty,
  ]);

  const depositValue =
    estimatedTotal !== null ? (estimatedTotal * (rules.depositPercent || 50)) / 100 : null;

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

  function buildOrderDetails(): {
    categoria: string;
    descricao: string;
    quantidade: string;
    whatsappLines: string[];
  } {
    if (activeTab?.kind === 'cake' && selectedSize) {
      const fruitLabel =
        FRUIT_OPTIONS.find((f) => f.key === selectedFruit)?.label ?? 'Sem Fruta';
      const fillingsText = selectedFillings.map((f) => f.name).join(' + ');
      const frostingText = selectedFrosting?.name ?? 'Padrão';
      const descricao = `Bolo ${selectedSize.label} (${selectedSize.aro}) • ${fruitLabel} • ${selectedBatter} • Recheio: ${fillingsText} • Cobertura: ${frostingText}`;
      const quantidade = `${selectedSize.label} (${selectedSize.aro} / ${selectedSize.fatias} / aprox. ${selectedSize.pesoAproximado})`;

      return {
        categoria: 'Bolo de Festa',
        descricao,
        quantidade,
        whatsappLines: [
          `🎂 *Categoria:* Bolo de Festa`,
          `📏 *Tamanho:* ${selectedSize.label} — Aro ${selectedSize.aro} (${selectedSize.fatias} • aprox. ${selectedSize.pesoAproximado})`,
          `🍓 *Fruta:* ${fruitLabel}`,
          `🍰 *Massa:* ${selectedBatter}`,
          `🍫 *Recheio(s):* ${fillingsText}`,
          `✨ *Cobertura:* ${frostingText}`,
        ],
      };
    }

    if (activeTab?.kind === 'sweets') {
      const parts: string[] = [];
      const wppLines: string[] = [`🍬 *Categoria:* Docinhos de Festa & Mini Pipoca`];

      for (const tier of ordersSection.partySweetTiers) {
        const qty = sweetPacks[tier.id] ?? 0;
        if (qty > 0) {
          const price =
            qty === 25 ? tier.price25 : qty === 50 ? tier.price50 : tier.price100;
          parts.push(`${qty} un. ${tier.name} (${formatBRL(price)})`);
          wppLines.push(`• *${tier.name}:* ${qty} unidades (${formatBRL(price)})`);
        }
      }
      if (sweetFlavorsNote.trim()) {
        wppLines.push(`🎨 *Sabores escolhidos:* ${sweetFlavorsNote.trim()}`);
      }
      if (ordersSection.miniPopcorn.enabled && includePopcorn) {
        const safeQty = Math.max(ordersSection.miniPopcorn.minQty, popcornQty);
        const popTotal = safeQty * ordersSection.miniPopcorn.unitPrice;
        parts.push(`${safeQty} un. ${ordersSection.miniPopcorn.name} (${formatBRL(popTotal)})`);
        wppLines.push(
          `🍿 *${ordersSection.miniPopcorn.name}:* ${safeQty} unidades (${formatBRL(popTotal)})`
        );
      }

      const fullDesc =
        parts.join(' + ') +
        (sweetFlavorsNote.trim() ? ` | Sabores: ${sweetFlavorsNote.trim()}` : '');

      return {
        categoria: 'Docinhos de Festa',
        descricao: fullDesc,
        quantidade: parts.join(', '),
        whatsappLines: wppLines,
      };
    }

    const catName = activeCustomCategory?.name ?? 'Encomenda Especial';
    return {
      categoria: catName,
      descricao: customItem.trim() || catName,
      quantidade: customSize.trim() || 'A definir',
      whatsappLines: [
        `📌 *Categoria:* ${catName}`,
        `🍰 *Produto / Sabor:* ${customItem.trim() || catName}`,
        `📏 *Tamanho / Quantidade:* ${customSize.trim() || 'A definir'}`,
      ],
    };
  }

  function validateForm(): boolean {
    const nextErrors: Record<string, string> = {};
    const effectiveModality: Modality = isPickupOnly ? 'Retirar na loja' : modalidade;

    if (activeTab?.kind === 'cake') {
      if (selectedFillings.length === 0) {
        nextErrors.fillings = 'Escolha 1 ou até 2 recheios para o seu bolo.';
      }
    } else if (activeTab?.kind === 'sweets') {
      const hasAnySweet = ordersSection.partySweetTiers.some(
        (t) => (sweetPacks[t.id] ?? 0) > 0
      );
      const hasPopcorn = ordersSection.miniPopcorn.enabled && includePopcorn;
      if (!hasAnySweet && !hasPopcorn) {
        nextErrors.sweets = 'Selecione pelo menos uma quantidade de brigadeiros ou mini pipoca.';
      }
    } else if (activeTab?.kind === 'custom') {
      if (!customItem.trim()) {
        nextErrors.customItem = 'Selecione ou informe o produto desejado.';
      }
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

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleOrderSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);

    const effectiveModality: Modality = isPickupOnly ? 'Retirar na loja' : modalidade;
    const details = buildOrderDetails();
    const timestamp = new Date().toISOString();

    const structuredPayload = {
      status: 'PENDENTE_CONFIRMACAO',
      origem: 'SITE_BOLA_DE_GRUDE',
      timestamp,
      categoria: details.categoria,
      produto: details.descricao,
      tamanhoQuantidade: details.quantidade,
      valorEstimado: estimatedTotal,
      sinalEstimado: depositValue,
      dataDesejada,
      horarioDesejado,
      modalidade: effectiveModality,
      enderecoEntrega:
        effectiveModality === 'Entrega em Muzambinho' ? enderecoEntrega.trim() : null,
      observacoes: observacoes.trim() || null,
      clienteNome: clienteNome.trim(),
      clienteWhatsapp: clienteWhatsapp.trim(),
      antecedenciaCurta: timingInfo.isShortNotice,
    };

    // 1. Persistência na Intranet (Supabase / Webhook) com timeout e fallback local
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
      const observacoesCompletas = observacoes.trim()
        ? `${observacoesTag} ${observacoes.trim()}`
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
            categoria: details.categoria,
            descricao: details.descricao.slice(0, 780),
            quantidade: details.quantidade.slice(0, 180),
            valor_total: estimatedTotal,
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

    // 2. Mensagem formatada para WhatsApp
    const dataBR = formatDateBR(dataDesejada);
    const wppLines = [
      `Olá, equipe Bola de Grude! ✨`,
      `Acabei de montar minha *pré-encomenda pelo site* e gostaria de confirmar a disponibilidade e o sinal de ${rules.depositPercent}%:`,
      ``,
      ...details.whatsappLines,
      `📅 *Data e Horário:* ${dataBR} às ${horarioDesejado}`,
      `📍 *Modalidade:* ${effectiveModality}`,
    ];

    if (effectiveModality === 'Entrega em Muzambinho' && enderecoEntrega.trim()) {
      wppLines.push(`🏠 *Endereço:* ${enderecoEntrega.trim()}`);
    }
    if (estimatedTotal !== null) {
      wppLines.push(
        `💰 *Valor estimado:* ${formatBRL(estimatedTotal)} (Sinal ${rules.depositPercent}%: ${formatBRL(depositValue ?? 0)})`
      );
    }
    if (observacoes.trim()) {
      wppLines.push(`📝 *Observações:* ${observacoes.trim()}`);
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
      resumoCurto: details.descricao,
      dataBR,
      horarioDesejado,
      estimatedTotal,
      depositPercent: rules.depositPercent,
    });
    setIsSubmitting(false);

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <section id="encomendas" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Coluna Esquerda: Regras Oficiais & Guia de Tamanhos */}
          <Reveal direction="left" className="lg:col-span-4">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
              {ordersSection.kicker}
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
              {ordersSection.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#65554a] sm:text-base">
              {ordersSection.subtitle}
            </p>

            {/* Cartão Informações Importantes (Menu Festa) */}
            <div className="mt-7 rounded-3xl border border-[#c59b27]/35 bg-[#faf8f5] p-5 shadow-sm">
              <div className="flex items-center gap-2.5 text-[#2c1e16]">
                <CalendarClock className="h-5 w-5 text-[#0a5f6c]" />
                <h3 className="font-sans text-sm font-bold uppercase tracking-wider">
                  Informações Importantes
                </h3>
              </div>

              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#65554a]">
                {rules.importantNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0a5f6c]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>

              {rules.blockedWeekdays.length > 0 && (
                <div className="mt-4 rounded-2xl bg-[#0a5f6c] px-4 py-3 text-center text-xs font-bold tracking-wide text-white">
                  NÃO PEGAMOS ENCOMENDAS PARA {blockedDaysLabel.toUpperCase()}
                </div>
              )}
            </div>

            {/* Guia rápido de tamanhos */}
            {ordersSection.enableCakeBuilder && ordersSection.cakeSizes.length > 0 && (
              <div className="mt-5 rounded-3xl border border-[#2c1e16]/10 bg-white p-5">
                <h3 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#0a5f6c]">
                  Guia de Tamanhos (Bolos)
                </h3>
                <div className="mt-3 space-y-2.5">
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
          </Reveal>

          {/* Coluna Direita: Configurador Inteligente */}
          <Reveal direction="right" delayMs={80} className="lg:col-span-8">
            <div className="rounded-[28px] border border-[#2c1e16]/10 bg-[#faf8f5] p-5 shadow-editorial sm:p-8">
              {submitted ? (
                <div className="py-5 text-center sm:py-8">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold text-[#2c1e16]">
                    Pré-encomenda registrada, {submitted.clienteNome.split(' ')[0]}!
                  </h3>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#65554a]">
                    Recebemos os dados de <strong>{submitted.resumoCurto}</strong> para{' '}
                    <strong>
                      {submitted.dataBR} às {submitted.horarioDesejado}
                    </strong>
                    .
                  </p>

                  {submitted.estimatedTotal !== null && (
                    <div className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl border border-[#0a5f6c]/20 bg-white px-5 py-3 text-xs sm:text-sm">
                      <span>
                        Valor estimado:{' '}
                        <strong className="text-[#2c1e16]">
                          {formatBRL(submitted.estimatedTotal)}
                        </strong>
                      </span>
                      <span className="text-[#2c1e16]/25">•</span>
                      <span>
                        Sinal ({submitted.depositPercent}%):{' '}
                        <strong className="text-[#0a5f6c]">
                          {formatBRL((submitted.estimatedTotal * submitted.depositPercent) / 100)}
                        </strong>
                      </span>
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

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <a
                      href={submitted.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-dynamic btn-sheen inline-flex items-center justify-center gap-2 rounded-full bg-[#0a5f6c] px-7 py-3.5 text-sm font-bold text-white shadow-teal-glow hover:bg-[#074953]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Confirmar e pagar sinal no WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="btn-dynamic inline-flex items-center justify-center rounded-full border border-[#2c1e16]/15 bg-white px-6 py-3.5 text-sm font-semibold text-[#2c1e16] hover:bg-[#f4efe8]"
                    >
                      Montar outra encomenda
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} noValidate className="space-y-6">
                  {/* Seletor de Abas / Categorias */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                      O que você deseja encomendar?
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {tabs.map((tab) => {
                        const isActive = tab.id === activeTab?.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setActiveTabId(tab.id);
                              setErrors({});
                            }}
                            className={`btn-dynamic inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold sm:text-sm ${
                              isActive
                                ? 'bg-[#0a5f6c] text-white shadow-sm'
                                : 'border border-[#2c1e16]/12 bg-white text-[#2c1e16] hover:border-[#0a5f6c]/40'
                            }`}
                          >
                            {tab.kind === 'cake' && <Cake className="h-3.5 w-3.5" />}
                            {tab.kind === 'sweets' && <Gift className="h-3.5 w-3.5" />}
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* MODO 1: CONFIGURADOR DE BOLOS EM 4 PASSOS */}
                  {activeTab?.kind === 'cake' && selectedSize && (
                    <div className="space-y-6 rounded-3xl border border-[#2c1e16]/8 bg-white p-4 sm:p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-sans text-sm font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                            1º Passo • Escolha o Tamanho e a Fruta
                          </h3>
                          <span className="text-[11px] font-medium text-[#65554a]">
                            Preços atualizados automaticamente
                          </span>
                        </div>

                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {FRUIT_OPTIONS.map((fruit) => {
                            const active = selectedFruit === fruit.key;
                            return (
                              <button
                                key={fruit.key}
                                type="button"
                                onClick={() => setSelectedFruit(fruit.key)}
                                className={`btn-dynamic rounded-xl border px-3 py-2.5 text-xs font-bold ${
                                  active
                                    ? 'border-[#c59b27] bg-[#f6eed6] text-[#2c1e16]'
                                    : 'border-[#2c1e16]/12 bg-[#faf8f5] text-[#65554a] hover:border-[#2c1e16]/30'
                                }`}
                              >
                                {fruit.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {ordersSection.cakeSizes.map((size) => {
                            const active = size.id === selectedSize.id;
                            const price = getCakePrice(size, selectedFruit);
                            return (
                              <button
                                key={size.id}
                                type="button"
                                onClick={() => setSelectedSizeId(size.id)}
                                className={`btn-dynamic flex flex-col items-start rounded-2xl border p-4 text-left ${
                                  active
                                    ? 'border-[#0a5f6c] bg-[#0a5f6c]/6 ring-2 ring-[#0a5f6c]/20'
                                    : 'border-[#2c1e16]/12 bg-[#faf8f5] hover:border-[#0a5f6c]/40'
                                }`}
                              >
                                <div className="flex w-full items-center justify-between">
                                  <span className="text-sm font-extrabold text-[#2c1e16]">
                                    {size.label}
                                  </span>
                                  <span className="rounded-full bg-[#0a5f6c]/10 px-2 py-0.5 text-[11px] font-bold text-[#0a5f6c]">
                                    Aro {size.aro}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs text-[#65554a]">
                                  {size.fatias} • ~{size.pesoAproximado}
                                </p>
                                <p className="mt-2.5 text-lg font-extrabold text-[#0a5f6c]">
                                  {formatBRL(price)}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="border-t border-[#2c1e16]/8 pt-5">
                        <h3 className="font-sans text-sm font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                          2º Passo • Escolha a Massa
                        </h3>
                        <div className="mt-3 grid grid-cols-2 gap-2.5">
                          {ordersSection.cakeBatters.map((batter) => {
                            const active = selectedBatter === batter;
                            return (
                              <button
                                key={batter}
                                type="button"
                                onClick={() => setSelectedBatter(batter)}
                                className={`btn-dynamic flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold ${
                                  active
                                    ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                    : 'border-[#2c1e16]/12 bg-[#faf8f5] text-[#2c1e16] hover:border-[#0a5f6c]/40'
                                }`}
                              >
                                {active && <Check className="h-4 w-4" />}
                                <span>{batter}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="border-t border-[#2c1e16]/8 pt-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-sans text-sm font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                            3º Passo • Escolha até 2 Recheios
                          </h3>
                          <span className="rounded-full bg-[#faf8f5] px-3 py-1 text-[11px] font-bold text-[#2c1e16]">
                            {selectedFillings.length}{' '}
                            {selectedFillings.some((f) => f.cannotCombine)
                              ? 'selecionado (exclusivo)'
                              : 'de 2 selecionados'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#65554a]">
                          Itens marcados com <strong>(*)</strong> são sabores exclusivos e não podem
                          ser combinados com outro recheio.
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {ordersSection.cakeFillings.map((filling) => {
                            const active = selectedFillingIds.includes(filling.id);
                            return (
                              <button
                                key={filling.id}
                                type="button"
                                onClick={() => handleToggleFilling(filling.id)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                                  active
                                    ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white shadow-sm'
                                    : 'border-[#2c1e16]/12 bg-[#faf8f5] text-[#2c1e16] hover:border-[#0a5f6c]/45'
                                }`}
                              >
                                {active && <Check className="h-3.5 w-3.5" />}
                                <span>
                                  {filling.name}
                                  {filling.cannotCombine ? ' *' : ''}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {errors.fillings && (
                          <p className="mt-2 text-xs font-medium text-red-700">{errors.fillings}</p>
                        )}
                      </div>

                      <div className="border-t border-[#2c1e16]/8 pt-5">
                        <h3 className="font-sans text-sm font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                          4º Passo • Escolha a Cobertura
                        </h3>
                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {ordersSection.cakeFrostings.map((frosting) => {
                            const active = frosting.id === selectedFrosting?.id;
                            return (
                              <button
                                key={frosting.id}
                                type="button"
                                onClick={() => setSelectedFrostingId(frosting.id)}
                                className={`btn-dynamic flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold ${
                                  active
                                    ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                    : 'border-[#2c1e16]/12 bg-[#faf8f5] text-[#2c1e16] hover:border-[#0a5f6c]/40'
                                }`}
                              >
                                {active && <Check className="h-4 w-4" />}
                                <span>{frosting.name}</span>
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-2.5 text-xs text-[#65554a]">{rules.cakeDecorationNote}</p>
                      </div>
                    </div>
                  )}

                  {/* MODO 2: DOCINHOS DE FESTA & MINI PIPOCA GOURMET */}
                  {activeTab?.kind === 'sweets' && (
                    <div className="space-y-5 rounded-3xl border border-[#2c1e16]/8 bg-white p-4 sm:p-6">
                      <div>
                        <h3 className="font-sans text-sm font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                          Brigadeiros de Festa (Mínimo 25 unidades)
                        </h3>
                        <div className="mt-3 space-y-4">
                          {ordersSection.partySweetTiers.map((tier) => {
                            const selectedQty = sweetPacks[tier.id] ?? 0;
                            const options: { qty: SweetPackQty; label: string; sub: string }[] = [
                              { qty: 0, label: 'Não incluir', sub: '—' },
                              { qty: 25, label: '25 un.', sub: formatBRL(tier.price25) },
                              { qty: 50, label: '50 un.', sub: formatBRL(tier.price50) },
                              { qty: 100, label: '100 un.', sub: formatBRL(tier.price100) },
                            ];
                            return (
                              <div
                                key={tier.id}
                                className="rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] p-4"
                              >
                                <p className="text-sm font-bold text-[#2c1e16]">{tier.name}</p>
                                <p className="mt-1 text-xs leading-relaxed text-[#65554a]">
                                  <strong>Sabores:</strong> {tier.flavors}
                                </p>
                                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                  {options.map((opt) => {
                                    const active = selectedQty === opt.qty;
                                    return (
                                      <button
                                        key={opt.qty}
                                        type="button"
                                        onClick={() => {
                                          setSweetPacks((prev) => ({
                                            ...prev,
                                            [tier.id]: opt.qty,
                                          }));
                                          setErrors((prev) => ({ ...prev, sweets: '' }));
                                        }}
                                        className={`rounded-xl border px-3 py-2 text-center transition-all ${
                                          active
                                            ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white'
                                            : 'border-[#2c1e16]/12 bg-white text-[#2c1e16] hover:border-[#0a5f6c]/40'
                                        }`}
                                      >
                                        <span className="block text-xs font-bold">{opt.label}</span>
                                        <span
                                          className={`block text-[11px] ${
                                            active ? 'text-[#f6eed6]' : 'text-[#65554a]'
                                          }`}
                                        >
                                          {opt.sub}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="mt-4">
                          <label
                            htmlFor="sweets-flavors"
                            className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                          >
                            Quais sabores de brigadeiro você gostaria?
                          </label>
                          <input
                            id="sweets-flavors"
                            type="text"
                            value={sweetFlavorsNote}
                            onChange={(e) => setSweetFlavorsNote(e.target.value)}
                            placeholder="Ex.: 25 tradicional, 25 ninho com nutella..."
                            className="mt-1.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 focus:border-[#0a5f6c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                          />
                        </div>
                      </div>

                      {ordersSection.miniPopcorn.enabled && (
                        <div className="border-t border-[#2c1e16]/8 pt-5">
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c59b27]/30 bg-[#f6eed6]/35 p-4">
                            <div>
                              <p className="text-sm font-bold text-[#2c1e16]">
                                {ordersSection.miniPopcorn.name} •{' '}
                                <span className="text-[#0a5f6c]">
                                  {formatBRL(ordersSection.miniPopcorn.unitPrice)}/un
                                </span>
                              </p>
                              <p className="mt-0.5 text-xs text-[#65554a]">
                                Mínimo de {ordersSection.miniPopcorn.minQty} unidades.{' '}
                                {ordersSection.miniPopcorn.description}
                              </p>
                            </div>

                            {includePopcorn ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPopcornQty((q) =>
                                      Math.max(ordersSection.miniPopcorn.minQty, q - 5)
                                    )
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2c1e16]/15 bg-white text-[#2c1e16]"
                                  aria-label="Diminuir quantidade"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="min-w-[3.5rem] text-center text-sm font-extrabold text-[#2c1e16]">
                                  {popcornQty} un
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setPopcornQty((q) => q + 5)}
                                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2c1e16]/15 bg-white text-[#2c1e16]"
                                  aria-label="Aumentar quantidade"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIncludePopcorn(false)}
                                  className="ml-1 text-xs font-semibold text-red-700 underline"
                                >
                                  Remover
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setIncludePopcorn(true);
                                  setPopcornQty(ordersSection.miniPopcorn.minQty || 15);
                                  setErrors((prev) => ({ ...prev, sweets: '' }));
                                }}
                                className="btn-dynamic rounded-full bg-[#0a5f6c] px-4 py-2 text-xs font-bold text-white"
                              >
                                + Adicionar ({ordersSection.miniPopcorn.minQty} un.)
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {errors.sweets && (
                        <p className="text-xs font-medium text-red-700">{errors.sweets}</p>
                      )}
                    </div>
                  )}

                  {/* MODO 3: CATEGORIAS EDITÁVEIS */}
                  {activeTab?.kind === 'custom' && activeCustomCategory && (
                    <div className="space-y-4 rounded-3xl border border-[#2c1e16]/8 bg-white p-4 sm:p-6">
                      {activeCustomCategory.description && (
                        <p className="text-xs leading-relaxed text-[#65554a] sm:text-sm">
                          {activeCustomCategory.description}
                        </p>
                      )}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="custom-item"
                            className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                          >
                            Produto / Sabor desejado *
                          </label>
                          {activeCustomCategory.items.length > 0 ? (
                            <select
                              id="custom-item"
                              value={customItem}
                              onChange={(e) => {
                                setCustomItem(e.target.value);
                                setErrors((prev) => ({ ...prev, customItem: '' }));
                              }}
                              className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3.5 text-sm text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                            >
                              {activeCustomCategory.items.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id="custom-item"
                              type="text"
                              value={customItem}
                              onChange={(e) => setCustomItem(e.target.value)}
                              placeholder="Descreva o item desejado"
                              className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3.5 text-sm text-[#2c1e16]"
                            />
                          )}
                          {errors.customItem && (
                            <p className="mt-1.5 text-xs text-red-700">{errors.customItem}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="custom-size"
                            className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                          >
                            Tamanho / Quantidade *
                          </label>
                          <input
                            id="custom-size"
                            list="custom-size-list"
                            type="text"
                            value={customSize}
                            onChange={(e) => setCustomSize(e.target.value)}
                            placeholder="Ex.: Aro 20 cm ou 2 caixas"
                            className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3.5 text-sm text-[#2c1e16] focus:border-[#0a5f6c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                          />
                          <datalist id="custom-size-list">
                            {activeCustomCategory.sizes.map((s) => (
                              <option key={s} value={s} />
                            ))}
                          </datalist>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Resumo financeiro ao vivo */}
                  {estimatedTotal !== null && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0a5f6c]/20 bg-[#0a5f6c]/8 px-5 py-3.5 text-sm">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#0a5f6c]">
                          Total estimado do pedido
                        </span>
                        <p className="text-xl font-extrabold text-[#2c1e16]">
                          {formatBRL(estimatedTotal)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-[#65554a]">
                          Sinal para confirmação ({rules.depositPercent}%)
                        </span>
                        <p className="text-base font-extrabold text-[#0a5f6c]">
                          {formatBRL(depositValue ?? 0)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Data e Horário */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-date"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Data desejada *
                      </label>
                      <input
                        id="order-date"
                        type="date"
                        min={todayISO}
                        value={dataDesejada}
                        onChange={(e) => {
                          setDataDesejada(e.target.value);
                          setErrors((prev) => ({ ...prev, dataDesejada: '' }));
                        }}
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.dataDesejada && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {errors.dataDesejada}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="order-time"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Horário desejado *
                      </label>
                      <input
                        id="order-time"
                        type="time"
                        value={horarioDesejado}
                        onChange={(e) => {
                          setHorarioDesejado(e.target.value);
                          setErrors((prev) => ({ ...prev, horarioDesejado: '' }));
                        }}
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.horarioDesejado && (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {errors.horarioDesejado}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Alertas de data bloqueada ou antecedência < 3 dias */}
                  {(timingInfo.isBlockedDay || timingInfo.isShortNotice) && (
                    <div
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs leading-relaxed ${
                        timingInfo.isBlockedDay
                          ? 'border-red-200 bg-red-50 text-red-900'
                          : 'border-[#c59b27]/40 bg-[#f6eed6]/70 text-[#2c1e16]'
                      }`}
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="space-y-1">
                        {timingInfo.isBlockedDay && (
                          <p>
                            <strong>{timingInfo.weekdayName} não está disponível:</strong> não
                            pegamos encomendas para {blockedDaysLabel}. Por favor, escolha outra
                            data.
                          </p>
                        )}
                        {!timingInfo.isBlockedDay && timingInfo.isShortNotice && (
                          <p>
                            <strong>
                              Antecedência mínima recomendada: {rules.minAdvanceDays} dias.
                            </strong>{' '}
                            Você pode enviar mesmo assim — nossa equipe vai verificar no WhatsApp a
                            disponibilidade na produção.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Modalidade */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                      Modalidade *
                    </span>

                    {isPickupOnly ? (
                      <div className="mt-2 space-y-2.5">
                        <div className="flex items-center justify-between rounded-2xl border border-[#0a5f6c] bg-[#0a5f6c] px-4 py-3.5 text-sm font-semibold text-white shadow-sm">
                          <span className="inline-flex items-center gap-2.5">
                            <Store className="h-4 w-4" />
                            <span>Retirar na loja (exclusivo para bolos e tortas inteiras)</span>
                          </span>
                          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                            Ativo
                          </span>
                        </div>
                        <p className="flex items-start gap-2 rounded-xl bg-[#0a5f6c]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#2c1e16]/85">
                          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0a5f6c]" />
                          <span>
                            {rules.cakePickupOnlyNote} Retirada em{' '}
                            <strong>{store.storeAddressShort}</strong>.
                          </span>
                        </p>
                      </div>
                    ) : (
                      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {(
                          [
                            { value: 'Retirar na loja', label: 'Retirar na loja', icon: Store },
                            {
                              value: 'Entrega em Muzambinho',
                              label: 'Entrega em Muzambinho',
                              icon: Truck,
                            },
                          ] as const
                        ).map(({ value, label, icon: Icon }) => {
                          const active = modalidade === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => {
                                setModalidade(value);
                                setErrors((prev) => ({ ...prev, enderecoEntrega: '' }));
                              }}
                              className={`btn-dynamic flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-3.5 text-sm font-semibold ${
                                active
                                  ? 'border-[#0a5f6c] bg-[#0a5f6c] text-white shadow-sm'
                                  : 'border-[#2c1e16]/15 bg-white text-[#2c1e16] hover:border-[#0a5f6c]/40'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Endereço condicional */}
                  {!isPickupOnly && modalidade === 'Entrega em Muzambinho' && (
                    <div>
                      <label
                        htmlFor="order-address"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Endereço de entrega em Muzambinho *
                      </label>
                      <input
                        id="order-address"
                        type="text"
                        value={enderecoEntrega}
                        onChange={(e) => {
                          setEnderecoEntrega(e.target.value);
                          setErrors((prev) => ({ ...prev, enderecoEntrega: '' }));
                        }}
                        placeholder="Rua, número, bairro e ponto de referência (frete a confirmar no WhatsApp)"
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.enderecoEntrega && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.enderecoEntrega}</p>
                      )}
                    </div>
                  )}

                  {/* Observações */}
                  <div>
                    <label
                      htmlFor="order-notes"
                      className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                    >
                      Observações (opcional)
                    </label>
                    <textarea
                      id="order-notes"
                      rows={2}
                      value={observacoes}
                      onChange={(e) => setObservacoes(e.target.value)}
                      placeholder="Ex.: bilhete de presente, restrição alimentar ou recado para a equipe..."
                      className="mt-2 w-full resize-none rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                    />
                  </div>

                  {/* Nome e WhatsApp */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Seu nome *
                      </label>
                      <input
                        id="order-name"
                        type="text"
                        autoComplete="name"
                        value={clienteNome}
                        onChange={(e) => {
                          setClienteNome(e.target.value);
                          setErrors((prev) => ({ ...prev, clienteNome: '' }));
                        }}
                        placeholder="Como podemos te chamar?"
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.clienteNome && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.clienteNome}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="order-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Seu WhatsApp *
                      </label>
                      <input
                        id="order-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        value={clienteWhatsapp}
                        onChange={(e) => {
                          setClienteWhatsapp(formatPhoneMask(e.target.value));
                          setErrors((prev) => ({ ...prev, clienteWhatsapp: '' }));
                        }}
                        placeholder="(35) 99999-9999"
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.clienteWhatsapp && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.clienteWhatsapp}</p>
                      )}
                    </div>
                  </div>

                  {/* Botão de Envio */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-dynamic btn-sheen group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0a5f6c] px-7 py-4 text-sm font-bold text-white shadow-teal-glow hover:bg-[#074953] disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Registrando pré-encomenda...</span>
                        </>
                      ) : (
                        <>
                          <MessageCircle className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                          <span>Enviar pré-encomenda e abrir WhatsApp</span>
                        </>
                      )}
                    </button>
                    <p className="mt-3 text-center text-xs text-[#65554a]">
                      A confirmação definitiva é feita após o sinal de {rules.depositPercent}% pelo
                      WhatsApp.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
