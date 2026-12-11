import { useMemo } from 'react';
import { ArrowDownRight, ChevronDown, Clock, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { getStoreOpenStatus } from '../utils/formatters';

interface HeroSectionProps {
  onOpenEncomendas?: () => void;
}

export function HeroSection({ onOpenEncomendas }: HeroSectionProps) {
  const { content } = useSiteContent();
  const status = useMemo(() => getStoreOpenStatus(content.store), [content.store]);

  return (
    <section
      id="inicio"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#074953] text-white"
    >
      {/* Imagem ocupando 100% da tela na abertura com movimento Ken Burns suave */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          src={content.hero.backgroundImage}
          alt={content.hero.backgroundImageAlt}
          className="animate-hero-kenburns h-full w-full object-cover object-[56%_center] sm:object-center"
          loading="eager"
          fetchPriority="high"
        />

        {/* Véu editorial em verde-petróleo #0a5f6c + café escuro para contraste impecável mantendo a foto viva */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(7, 73, 83, 0.88) 0%, rgba(10, 95, 108, 0.64) 44%, rgba(44, 30, 22, 0.34) 76%, rgba(44, 30, 22, 0.48) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7, 73, 83, 0.55) 0%, rgba(7, 73, 83, 0.08) 32%, rgba(44, 30, 22, 0.18) 68%, rgba(44, 30, 22, 0.72) 100%)',
          }}
        />
      </div>

      {/* Espaçador para compensar a barra superior fixa */}
      <div className="h-20 sm:h-24" aria-hidden="true" />

      {/* Conteúdo principal centralizado verticalmente sobre a fotografia em tela cheia */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          {/* Indicador dinâmico de status e horário */}
          <div
            className="animate-hero-in inline-flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-[#074953]/65 px-4 py-2 text-xs text-white shadow-lg backdrop-blur-md"
            style={{ animationDelay: '60ms' }}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  status.isOpen ? 'animate-ping bg-emerald-300' : 'bg-[#c59b27]'
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                  status.isOpen ? 'bg-emerald-300' : 'bg-[#c59b27]'
                }`}
              />
            </span>
            <span className="font-semibold">{status.headline}</span>
            <span className="text-white/50">•</span>
            <span className="inline-flex items-center gap-1 text-white/90">
              <Clock className="h-3.5 w-3.5" />
              {status.detail}
            </span>
          </div>

          <h1
            className="animate-hero-in mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.28)] sm:text-5xl lg:text-[4rem]"
            style={{ animationDelay: '180ms' }}
          >
            {content.hero.headlinePrefix}{' '}
            <span className="italic text-[#f6eed6]">{content.hero.headlineHighlight}</span>
          </h1>

          <p
            className="animate-hero-in mt-5 max-w-xl text-base leading-relaxed text-white/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)] sm:text-lg"
            style={{ animationDelay: '300ms' }}
          >
            {content.hero.subheadline}
          </p>

          {/* Dois CTAs claros e dinâmicos */}
          <div
            className="animate-hero-in mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4"
            style={{ animationDelay: '420ms' }}
          >
            <a
              href={content.store.menuDoDiaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-dynamic btn-sheen group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#faf8f5] px-8 py-4 text-sm font-bold text-[#0a5f6c] shadow-xl shadow-black/25 hover:bg-white sm:text-base"
            >
              <span>{content.hero.primaryCtaLabel}</span>
              <ExternalLink className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="/encomendas"
              onClick={(e) => {
                if (onOpenEncomendas && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                  e.preventDefault();
                  onOpenEncomendas();
                }
              }}
              className="btn-dynamic group inline-flex items-center justify-center gap-2 rounded-full border border-white/45 bg-[#074953]/45 px-8 py-4 text-sm font-semibold text-white backdrop-blur-md hover:border-white/80 hover:bg-[#0a5f6c]/70 sm:text-base"
            >
              <span>{content.hero.secondaryCtaLabel}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
          </div>

          {/* Nota de localização e produção artesanal */}
          <div
            className="animate-hero-in mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-5 text-xs text-white/90 sm:text-sm"
            style={{ animationDelay: '540ms' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#f6eed6]" />
              {content.store.storeAddressShort}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#f6eed6]" />
              {content.hero.badgeNote}
            </span>
          </div>
        </div>
      </div>

      {/* Indicador interativo de rolagem na base da abertura */}
      <div className="relative z-10 pb-20 sm:pb-8 md:pb-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="#classicos"
            className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition-all hover:border-white/50 hover:bg-black/35"
          >
            <span>Explorar Os Clássicos</span>
            <ChevronDown className="animate-float-cue h-4 w-4 text-[#f6eed6]" />
          </a>

          <p className="hidden text-xs font-medium tracking-wide text-white/75 sm:block">
            {content.store.openingSummary}
          </p>
        </div>
      </div>
    </section>
  );
}
