import { type FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Info,
  Loader2,
  MessageCircle,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import {
  ORDER_CATEGORIES,
  type OrderCategory,
  PRODUCTS_BY_CATEGORY,
  SIZE_SUGGESTIONS_BY_CATEGORY,
} from '../data/catalog';
import {
  buildWhatsAppUrl,
  enqueueOfflineFallback,
  evaluateOrderTiming,
  formatDateBR,
  formatPhoneMask,
  getLocalDateISO,
  isValidBrazilianPhone,
} from '../utils/formatters';
import { Reveal } from './Reveal';

type Modality = 'Retirar na loja' | 'Entrega em Muzambinho';

interface OrderFormState {
  categoria: OrderCategory;
  produto: string;
  observacoes: string;
  tamanhoQuantidade: string;
  dataDesejada: string;
  horarioDesejado: string;
  modalidade: Modality;
  enderecoEntrega: string;
  clienteNome: string;
  clienteWhatsapp: string;
}

interface SubmittedOrderSummary {
  whatsappUrl: string;
  syncedWithIntranet: boolean;
  clienteNome: string;
  produto: string;
  dataBR: string;
  horarioDesejado: string;
}

function getSuggestedInitialDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 2);
  while (tomorrow.getDay() === 0 || tomorrow.getDay() === 1) {
    tomorrow.setDate(tomorrow.getDate() + 1);
  }
  return getLocalDateISO(tomorrow);
}

const DEFAULT_CATEGORY: OrderCategory = 'Torta / Bolo Inteiro';

export function OrderHubSection() {
  const [form, setForm] = useState<OrderFormState>(() => ({
    categoria: DEFAULT_CATEGORY,
    produto: PRODUCTS_BY_CATEGORY[DEFAULT_CATEGORY][0],
    observacoes: '',
    tamanhoQuantidade: SIZE_SUGGESTIONS_BY_CATEGORY[DEFAULT_CATEGORY][1],
    dataDesejada: getSuggestedInitialDate(),
    horarioDesejado: '15:00',
    modalidade: 'Retirar na loja',
    enderecoEntrega: '',
    clienteNome: '',
    clienteWhatsapp: '',
  }));

  const [errors, setErrors] = useState<Partial<Record<keyof OrderFormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedOrderSummary | null>(null);

  // Regra oficial da loja: bolos e tortas inteiras são exclusivamente para retirada na loja
  const isPickupOnly = form.categoria === 'Torta / Bolo Inteiro';

  const productOptions = PRODUCTS_BY_CATEGORY[form.categoria];
  const sizeOptions = SIZE_SUGGESTIONS_BY_CATEGORY[form.categoria];
  const todayISO = useMemo(() => getLocalDateISO(), []);

  const timingInfo = useMemo(
    () => evaluateOrderTiming(form.dataDesejada, form.horarioDesejado),
    [form.dataDesejada, form.horarioDesejado]
  );

  function handleCategoryChange(newCategory: OrderCategory) {
    const nextPickupOnly = newCategory === 'Torta / Bolo Inteiro';
    setForm((prev) => ({
      ...prev,
      categoria: newCategory,
      produto: PRODUCTS_BY_CATEGORY[newCategory][0],
      tamanhoQuantidade: SIZE_SUGGESTIONS_BY_CATEGORY[newCategory][0],
      modalidade: nextPickupOnly ? 'Retirar na loja' : prev.modalidade,
      enderecoEntrega: nextPickupOnly ? '' : prev.enderecoEntrega,
    }));
    setErrors((prev) => ({
      ...prev,
      categoria: undefined,
      produto: undefined,
      enderecoEntrega: undefined,
    }));
  }

  function validateForm(): boolean {
    const nextErrors: Partial<Record<keyof OrderFormState, string>> = {};
    const effectiveModality: Modality = isPickupOnly ? 'Retirar na loja' : form.modalidade;

    if (!form.produto.trim()) {
      nextErrors.produto = 'Selecione ou informe o produto desejado.';
    }
    if (!form.tamanhoQuantidade.trim()) {
      nextErrors.tamanhoQuantidade = 'Informe o tamanho ou quantidade estimada.';
    }
    if (!form.dataDesejada) {
      nextErrors.dataDesejada = 'Escolha a data desejada.';
    } else if (timingInfo.isPast) {
      nextErrors.dataDesejada = 'Escolha uma data de hoje em diante.';
    }
    if (!form.horarioDesejado) {
      nextErrors.horarioDesejado = 'Informe o horário desejado.';
    }
    if (effectiveModality === 'Entrega em Muzambinho' && !form.enderecoEntrega.trim()) {
      nextErrors.enderecoEntrega = 'Informe o endereço em Muzambinho para calcularmos a entrega.';
    }
    if (form.clienteNome.trim().length < 2) {
      nextErrors.clienteNome = 'Informe seu nome completo.';
    }
    if (!isValidBrazilianPhone(form.clienteWhatsapp)) {
      nextErrors.clienteWhatsapp = 'Informe um WhatsApp válido com DDD, ex.: (35) 99999-9999.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function buildOrderWhatsAppMessage(payload: OrderFormState, effectiveModality: Modality): string {
    const dataBR = formatDateBR(payload.dataDesejada);
    const lines = [
      `Olá, equipe Bola de Grude! ✨`,
      `Acabei de enviar uma *pré-encomenda pelo site* e gostaria de confirmar a disponibilidade e o sinal:`,
      ``,
      `📌 *Categoria:* ${payload.categoria}`,
      `🍰 *Produto / Sabor:* ${payload.produto}`,
      `📏 *Tamanho / Quantidade:* ${payload.tamanhoQuantidade}`,
      `📅 *Data e Horário:* ${dataBR} às ${payload.horarioDesejado}`,
      `📍 *Modalidade:* ${effectiveModality}`,
    ];

    if (effectiveModality === 'Entrega em Muzambinho' && payload.enderecoEntrega.trim()) {
      lines.push(`🏠 *Endereço:* ${payload.enderecoEntrega.trim()}`);
    }
    if (payload.observacoes.trim()) {
      lines.push(`📝 *Observações / Personalização:* ${payload.observacoes.trim()}`);
    }

    lines.push(``);
    lines.push(`👤 *Cliente:* ${payload.clienteNome.trim()}`);
    lines.push(`📱 *WhatsApp:* ${payload.clienteWhatsapp.trim()}`);

    if (timingInfo.isSameDayOrShortNotice) {
      lines.push(
        `⏰ _Obs.: Pedido com menos de ${storeConfig.minimumOrderAdvanceHours}h de antecedência — sujeito à disponibilidade na produção._`
      );
    }

    return lines.join('\n');
  }

  async function handleOrderSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);

    const effectiveModality: Modality = isPickupOnly ? 'Retirar na loja' : form.modalidade;
    const timestamp = new Date().toISOString();
    const structuredPayload = {
      status: 'PENDENTE_CONFIRMACAO',
      origem: 'SITE_BOLA_DE_GRUDE',
      timestamp,
      categoria: form.categoria,
      produto: form.produto.trim(),
      tamanhoQuantidade: form.tamanhoQuantidade.trim(),
      dataDesejada: form.dataDesejada,
      horarioDesejado: form.horarioDesejado,
      modalidade: effectiveModality,
      enderecoEntrega:
        effectiveModality === 'Entrega em Muzambinho' ? form.enderecoEntrega.trim() : null,
      observacoes: form.observacoes.trim() || null,
      clienteNome: form.clienteNome.trim(),
      clienteWhatsapp: form.clienteWhatsapp.trim(),
      antecedenciaCurta: timingInfo.isSameDayOrShortNotice,
    };

    // 1. Persistência na Intranet (API / Webhook) com timeout + fallback local silencioso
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
        timingInfo.isSameDayOrShortNotice ? ' • ANTECEDENCIA_CURTA' : ''
      }]`;
      const observacoesCompletas = form.observacoes.trim()
        ? `${observacoesTag} ${form.observacoes.trim()}`
        : observacoesTag;

      const requestBody = isSupabaseRest
        ? {
            cliente_nome: form.clienteNome.trim(),
            cliente_telefone: form.clienteWhatsapp.trim(),
            data_entrega: form.dataDesejada,
            horario_entrega: form.horarioDesejado,
            tipo_entrega: effectiveModality === 'Entrega em Muzambinho' ? 'Entrega' : 'Retirada',
            endereco_entrega:
              effectiveModality === 'Entrega em Muzambinho' ? form.enderecoEntrega.trim() : null,
            categoria: form.categoria,
            descricao: form.produto.trim(),
            quantidade: form.tamanhoQuantidade.trim(),
            valor_total: null,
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

    // 2. Montagem e abertura automática do WhatsApp com resumo estruturado
    const whatsappMessage = buildOrderWhatsAppMessage(form, effectiveModality);
    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    setSubmitted({
      whatsappUrl,
      syncedWithIntranet,
      clienteNome: form.clienteNome.trim(),
      produto: form.produto.trim(),
      dataBR: formatDateBR(form.dataDesejada),
      horarioDesejado: form.horarioDesejado,
    });
    setIsSubmitting(false);

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <section id="encomendas" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Coluna Esquerda: Contexto e benefícios */}
          <Reveal direction="left" className="lg:col-span-5">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
              Central de Encomendas &amp; Presentes
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
              Encomende sem idas e vindas no atendimento.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#65554a] sm:text-base">
              Tortas inteiras, kits festa, caixas de presente e catálogos sazonais feitos sob
              medida para a sua celebração em Muzambinho.
            </p>

            {/* Como funciona em 3 passos limpos */}
            <ol className="mt-8 space-y-5">
              <li className="group flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0a5f6c]/10 text-sm font-bold text-[#0a5f6c] transition-transform duration-300 group-hover:scale-110">
                  1
                </span>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2c1e16]">
                    Monte seu pedido em 1 minuto
                  </h3>
                  <p className="mt-0.5 text-sm text-[#65554a]">
                    Escolha categoria, sabor, tamanho e a data desejada para retirada na loja.
                  </p>
                </div>
              </li>
              <li className="group flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0a5f6c]/10 text-sm font-bold text-[#0a5f6c] transition-transform duration-300 group-hover:scale-110">
                  2
                </span>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2c1e16]">
                    Registro direto na nossa produção
                  </h3>
                  <p className="mt-0.5 text-sm text-[#65554a]">
                    Sua pré-encomenda entra organizada na agenda da nossa cozinha automaticamente.
                  </p>
                </div>
              </li>
              <li className="group flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0a5f6c]/10 text-sm font-bold text-[#0a5f6c] transition-transform duration-300 group-hover:scale-110">
                  3
                </span>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2c1e16]">
                    Fechamento rápido pelo WhatsApp
                  </h3>
                  <p className="mt-0.5 text-sm text-[#65554a]">
                    O resumo já abre pronto no WhatsApp da loja para confirmarmos o sinal e os
                    últimos detalhes.
                  </p>
                </div>
              </li>
            </ol>

            {/* Cartão informativo de antecedência e retirada */}
            <div className="mt-8 space-y-3 rounded-2xl border border-[#c59b27]/30 bg-[#faf8f5] p-5">
              <div className="flex items-start gap-3">
                <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-[#c59b27]" />
                <div className="text-xs leading-relaxed text-[#65554a] sm:text-sm">
                  <p className="font-semibold text-[#2c1e16]">
                    Antecedência recomendada: {storeConfig.minimumOrderAdvanceHours}h
                  </p>
                  <p className="mt-1">
                    Nossas tortas e docinhos são feitos artesanalmente com insumos frescos. Precisa
                    para hoje? Envie mesmo assim — verificamos a pronta entrega no WhatsApp.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-[#2c1e16]/8 pt-3">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#0a5f6c]" />
                <p className="text-xs leading-relaxed text-[#65554a]">
                  <strong className="text-[#2c1e16]">Bolos e tortas inteiras:</strong> apenas para
                  retirada na loja ({storeConfig.storeAddressShort}), preservando a estrutura e o
                  acabamento artesanal.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Coluna Direita: Formulário Inteligente */}
          <Reveal direction="right" delayMs={100} className="lg:col-span-7">
            <div className="rounded-[28px] border border-[#2c1e16]/10 bg-[#faf8f5] p-5 shadow-editorial sm:p-8">
              {submitted ? (
                <div className="py-4 text-center sm:py-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold text-[#2c1e16]">
                    Pré-encomenda registrada, {submitted.clienteNome.split(' ')[0]}!
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#65554a]">
                    Recebemos os dados de <strong>{submitted.produto}</strong> para{' '}
                    <strong>
                      {submitted.dataBR} às {submitted.horarioDesejado}
                    </strong>
                    . Agora é só finalizar a confirmação e o sinal no nosso WhatsApp.
                  </p>

                  {submitted.syncedWithIntranet && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c]/10 px-3.5 py-1 text-xs font-semibold text-[#0a5f6c]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Agenda da cozinha notificada automaticamente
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
                      <span>Abrir resumo no WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="btn-dynamic inline-flex items-center justify-center rounded-full border border-[#2c1e16]/15 bg-white px-6 py-3.5 text-sm font-semibold text-[#2c1e16] hover:bg-[#f4efe8]"
                    >
                      Fazer outra encomenda
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} noValidate className="space-y-5">
                  {/* Categoria */}
                  <div>
                    <label
                      htmlFor="order-category"
                      className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                    >
                      Categoria da encomenda *
                    </label>
                    <select
                      id="order-category"
                      value={form.categoria}
                      onChange={(e) => handleCategoryChange(e.target.value as OrderCategory)}
                      className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm font-medium text-[#2c1e16] transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                    >
                      {ORDER_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Produto / Sabor + Tamanho / Quantidade */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-product"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Produto / Sabor desejado *
                      </label>
                      <select
                        id="order-product"
                        value={form.produto}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, produto: e.target.value }));
                          setErrors((prev) => ({ ...prev, produto: undefined }));
                        }}
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      >
                        {productOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.produto && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.produto}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="order-size"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Tamanho / Quantidade *
                      </label>
                      <input
                        id="order-size"
                        list="order-size-suggestions"
                        type="text"
                        value={form.tamanhoQuantidade}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, tamanhoQuantidade: e.target.value }));
                          setErrors((prev) => ({ ...prev, tamanhoQuantidade: undefined }));
                        }}
                        placeholder="Ex.: 15 fatias ou 50 docinhos"
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      <datalist id="order-size-suggestions">
                        {sizeOptions.map((suggestion) => (
                          <option key={suggestion} value={suggestion} />
                        ))}
                      </datalist>
                      {errors.tamanhoQuantidade && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.tamanhoQuantidade}</p>
                      )}
                    </div>
                  </div>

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
                        value={form.dataDesejada}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, dataDesejada: e.target.value }));
                          setErrors((prev) => ({ ...prev, dataDesejada: undefined }));
                        }}
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.dataDesejada && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.dataDesejada}</p>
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
                        value={form.horarioDesejado}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, horarioDesejado: e.target.value }));
                          setErrors((prev) => ({ ...prev, horarioDesejado: undefined }));
                        }}
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.horarioDesejado && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.horarioDesejado}</p>
                      )}
                    </div>
                  </div>

                  {/* Avisos amigáveis de antecedência < 24h ou dia de folga fixa */}
                  {(timingInfo.isSameDayOrShortNotice || timingInfo.isClosedDay) && (
                    <div className="flex items-start gap-3 rounded-2xl border border-[#c59b27]/40 bg-[#f6eed6]/70 p-3.5 text-xs leading-relaxed text-[#2c1e16]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9b7612]" />
                      <div className="space-y-1">
                        {timingInfo.isSameDayOrShortNotice && (
                          <p>
                            <strong>Pedido com menos de {storeConfig.minimumOrderAdvanceHours}h:</strong>{' '}
                            você pode enviar normalmente! Nossa equipe vai conferir no WhatsApp o que
                            conseguimos preparar ou oferecer a pronta entrega para hoje.
                          </p>
                        )}
                        {timingInfo.isClosedDay && (
                          <p>
                            <strong>Atenção ao dia escolhido:</strong> aos domingos e segundas nossa
                            loja física fica fechada. Confirmaremos no WhatsApp a disponibilidade
                            para retirada combinada.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Modalidade — Bolos e Tortas inteiras apenas para retirada */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80">
                      Modalidade *
                    </span>

                    {isPickupOnly ? (
                      <div className="mt-2 space-y-2.5">
                        <div className="flex items-center justify-between rounded-2xl border border-[#0a5f6c] bg-[#0a5f6c] px-4 py-3.5 text-sm font-semibold text-white shadow-sm">
                          <span className="inline-flex items-center gap-2.5">
                            <Store className="h-4 w-4" />
                            <span>Retirar na loja (exclusivo para bolos e tortas)</span>
                          </span>
                          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                            Ativo
                          </span>
                        </div>
                        <p className="flex items-start gap-2 rounded-xl bg-[#0a5f6c]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#2c1e16]/85">
                          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0a5f6c]" />
                          <span>
                            Não realizamos entrega de bolos e tortas inteiras para garantir que
                            cheguem intactos e perfeitos até a sua mesa. Retirada em{' '}
                            <strong>{storeConfig.storeAddressShort}</strong>.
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
                          const active = form.modalidade === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => {
                                setForm((prev) => ({ ...prev, modalidade: value }));
                                setErrors((prev) => ({ ...prev, enderecoEntrega: undefined }));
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

                  {/* Endereço condicional se Entrega (nunca exibido para Torta / Bolo Inteiro) */}
                  {!isPickupOnly && form.modalidade === 'Entrega em Muzambinho' && (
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
                        value={form.enderecoEntrega}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, enderecoEntrega: e.target.value }));
                          setErrors((prev) => ({ ...prev, enderecoEntrega: undefined }));
                        }}
                        placeholder="Rua, número, bairro e ponto de referência"
                        className="mt-2 w-full rounded-2xl border border-[#2c1e16]/15 bg-white px-4 py-3.5 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.enderecoEntrega && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.enderecoEntrega}</p>
                      )}
                    </div>
                  )}

                  {/* Observações / Personalização */}
                  <div>
                    <label
                      htmlFor="order-notes"
                      className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                    >
                      Observações ou personalização (opcional)
                    </label>
                    <textarea
                      id="order-notes"
                      rows={3}
                      value={form.observacoes}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, observacoes: e.target.value }))
                      }
                      placeholder="Ex.: bilhete de presente, restrição alimentar, sabores escolhidos dos docinhos, frase no topo..."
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
                        value={form.clienteNome}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, clienteNome: e.target.value }));
                          setErrors((prev) => ({ ...prev, clienteNome: undefined }));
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
                        value={form.clienteWhatsapp}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            clienteWhatsapp: formatPhoneMask(e.target.value),
                          }));
                          setErrors((prev) => ({ ...prev, clienteWhatsapp: undefined }));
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
                  <div className="pt-2">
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
                      Sua encomenda é registrada na nossa agenda e confirmada direto com a equipe
                      pelo WhatsApp.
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
