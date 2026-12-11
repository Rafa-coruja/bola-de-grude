import { useMemo } from 'react';
import { ArrowUpRight, CalendarClock, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatBlockedWeekdaysLabel, formatBRL } from '../utils/formatters';
import { Reveal } from './Reveal';

interface OrderHubSectionProps {
  onOpenEncomendas?: (categoryId?: string) => void;
}

export function OrderHubSection({ onOpenEncomendas }: OrderHubSectionProps) {
  const { content } = useSiteContent();
  const { ordersSection } = content;
  const { rules } = ordersSection;

  const cards = useMemo(() => {
    const list: {
      id: string;
      title: string;
      badge: string;
      description: string;
      image: string;
      priceHint: string;
      pickupOnly: boolean;
    }[] = [];

    if (ordersSection.enableCakeBuilder && ordersSection.cakeSizes.length > 0) {
      const minCake = Math.min(...ordersSection.cakeSizes.map((s) => s.priceSemFruta));
      list.push({
        id: '__cake__',
        title: 'Bolos de Festa',
        badge: 'Menu Festa • 4 passos',
        description: `Escolha tamanho (${ordersSection.cakeSizes.map((s) => s.label.replace('Tamanho ', '')).join(', ')}), fruta, massa, até 2 recheios e cobertura.`,
        image: ordersSection.cakeCoverImage || '/images/encomendas/bolo-festa.webp',
        priceHint: `A partir de ${formatBRL(minCake)}`,
        pickupOnly: true,
      });
    }

    if (
      ordersSection.enablePartySweets &&
      (ordersSection.partySweetTiers.length > 0 || ordersSection.miniPopcorn.enabled)
    ) {
      const minSweet =
        ordersSection.partySweetTiers.length > 0
          ? Math.min(...ordersSection.partySweetTiers.map((t) => t.price25))
          : ordersSection.miniPopcorn.unitPrice * ordersSection.miniPopcorn.minQty;
      list.push({
        id: '__sweets__',
        title: 'Docinhos & Mini Pipoca',
        badge: 'Mesa de Festa',
        description:
          'Brigadeiros artesanais em pacotes de 25, 50 ou 100 unidades e mini pipoca gourmet para lembrancinhas.',
        image: ordersSection.sweetsCoverImage || '/images/encomendas/caixa-brigadeiros.webp',
        priceHint: `A partir de ${formatBRL(minSweet)}`,
        pickupOnly: false,
      });
    }

    for (const cat of ordersSection.customCategories) {
      if (cat.enabled === false) continue;
      const count = (cat.visualItems?.length ?? cat.items.length) || 0;
      list.push({
        id: cat.id,
        title: cat.name,
        badge: cat.pickupOnly ? 'Retirada na loja' : 'Sob encomenda',
        description: cat.description || 'Veja fotos reais e escolha seu sabor favorito.',
        image: cat.coverImage || '/images/encomendas/torta-morango.webp',
        priceHint: count > 0 ? `${count} opções com foto` : 'Ver opções',
        pickupOnly: cat.pickupOnly,
      });
    }

    return list;
  }, [ordersSection]);

  const blockedDaysLabel = useMemo(
    () => formatBlockedWeekdaysLabel(rules.blockedWeekdays),
    [rules.blockedWeekdays]
  );

  function handleNavigate(event: React.MouseEvent<HTMLAnchorElement>, categoryId?: string) {
    if (onOpenEncomendas && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      onOpenEncomendas(categoryId);
    }
  }

  return (
    <section id="encomendas" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho editorial com CTA principal para o Catálogo Visual */}
        <Reveal direction="up">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
                <Sparkles className="h-3.5 w-3.5" />
                {ordersSection.kicker}
              </span>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
                {ordersSection.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#65554a] sm:text-base">
                {ordersSection.subtitle}
              </p>
            </div>

            <a
              href="/encomendas"
              onClick={(e) => handleNavigate(e)}
              className="btn-dynamic btn-sheen group inline-flex w-fit items-center justify-center gap-2.5 rounded-full bg-[#0a5f6c] px-7 py-4 text-sm font-bold text-white shadow-teal-glow hover:bg-[#074953]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Abrir Catálogo de Encomendas</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </Reveal>

        {/* Vitrine fotográfica das categorias disponíveis */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, index) => (
            <Reveal key={card.id} direction="up" delayMs={(index % 3) * 85}>
              <a
                href={`/encomendas?categoria=${encodeURIComponent(card.id)}`}
                onClick={(e) => handleNavigate(e, card.id)}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#2c1e16]/8 bg-[#faf8f5] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#0a5f6c]/25 hover:bg-white hover:shadow-editorial"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f4efe8]">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#faf8f5]/94 px-3 py-1 text-[11px] font-bold text-[#2c1e16] shadow-sm backdrop-blur-sm">
                    {card.pickupOnly && <Store className="h-3 w-3 text-[#0a5f6c]" />}
                    {card.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xl font-semibold text-[#2c1e16] transition-colors group-hover:text-[#0a5f6c]">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#65554a] sm:text-sm">
                    {card.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#2c1e16]/8 pt-3.5">
                    <span className="text-xs font-extrabold text-[#0a5f6c]">{card.priceHint}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2c1e16] transition-colors group-hover:text-[#0a5f6c]">
                      <span>Ver e montar</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        {/* Faixa editorial com resumo das regras oficiais */}
        <Reveal direction="up" delayMs={120}>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#c59b27]/35 bg-[#faf8f5] p-5 sm:p-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0a5f6c]/10 text-[#0a5f6c]">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-sans text-sm font-extrabold uppercase tracking-wider text-[#2c1e16]">
                  Como funcionam nossas encomendas
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#65554a] sm:text-sm">
                  Pedidos com no mínimo <strong>{rules.minAdvanceDays} dias de antecedência</strong>
                  {rules.blockedWeekdays.length > 0 && (
                    <>
                      {' '}
                      • Não pegamos encomendas para <strong>{blockedDaysLabel}</strong>
                    </>
                  )}{' '}
                  • Confirmação com sinal de <strong>{rules.depositPercent}%</strong>.
                </p>
              </div>
            </div>

            <a
              href="/encomendas"
              onClick={(e) => handleNavigate(e)}
              className="btn-dynamic inline-flex shrink-0 items-center gap-2 rounded-full border border-[#0a5f6c]/25 bg-white px-5 py-3 text-xs font-extrabold text-[#0a5f6c] hover:bg-[#0a5f6c] hover:text-white"
            >
              <span>Montar minha sacola</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
