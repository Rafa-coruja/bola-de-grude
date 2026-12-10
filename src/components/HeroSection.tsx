import { useMemo } from 'react';
import { ArrowDownRight, Clock, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { getStoreOpenStatus } from '../utils/formatters';

export function HeroSection() {
  const status = useMemo(() => getStoreOpenStatus(), []);

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#0a5f6c] pt-24 pb-16 text-white sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28"
    >
      {/* Textura orgânica muito sutil no fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 12% 20%, rgba(197, 155, 39, 0.28) 0%, transparent 45%), radial-gradient(circle at 85% 75%, rgba(250, 248, 245, 0.16) 0%, transparent 42%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Coluna Editorial Esquerda */}
          <div className="lg:col-span-7">
            {/* Indicador discreto de status e horário */}
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/18 bg-white/10 px-3.5 py-1.5 text-xs text-white/95 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    status.isOpen ? 'animate-ping bg-emerald-300' : 'bg-[#c59b27]'
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    status.isOpen ? 'bg-emerald-300' : 'bg-[#c59b27]'
                  }`}
                />
              </span>
              <span className="font-semibold">{status.headline}</span>
              <span className="text-white/50">•</span>
              <span className="inline-flex items-center gap-1 text-white/85">
                <Clock className="h-3 w-3" />
                {status.detail}
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              O doce encontro do seu dia em{' '}
              <span className="italic text-[#f6eed6]">Muzambinho.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Confeitaria artesanal, cafés especiais e pausas sem pressa feitas com afeto e rigor
              técnico.
            </p>

            {/* Dois CTAs claros e hierarquizados */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <a
                href={storeConfig.menuDoDiaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#faf8f5] px-7 py-4 text-sm font-bold text-[#0a5f6c] shadow-lg shadow-black/15 transition-all hover:-translate-y-0.5 hover:bg-white sm:text-base"
              >
                <span>Pedir no Cardápio do Dia</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              <a
                href="#encomendas"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 bg-white/8 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/14 sm:text-base"
              >
                <span>Fazer Encomenda</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </div>

            {/* Nota de localização & tradição */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-xs text-white/80 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#f6eed6]" />
                {storeConfig.storeAddressShort}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#f6eed6]" />
                Produção diária artesanal
              </span>
            </div>
          </div>

          {/* Coluna Fotográfica Editorial Direita */}
          <div className="relative lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Moldura principal */}
              <div className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[#074953] shadow-2xl shadow-black/25">
                <img
                  src="/images/produtos/grand-gateau.jpg"
                  alt="Grand Gateau artesanal da Bola de Grude com calda quente de chocolate, sorvete cremoso e morangos frescos"
                  className="aspect-[4/4.3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  loading="eager"
                  fetchPriority="high"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2c1e16]/85 via-[#2c1e16]/35 to-transparent p-5 sm:p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f6eed6]">
                    Feito na hora
                  </p>
                  <p className="font-editorial mt-1 text-lg text-white sm:text-xl">
                    Grand Gateau &amp; caldas quentes artesanais
                  </p>
                </div>
              </div>

              {/* Cartão complementar discreto abaixo da foto (zero sobreposição) */}
              <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-white/15 bg-[#faf8f5] p-3.5 text-[#2c1e16] shadow-editorial">
                <img
                  src="/images/produtos/bombom-morango.jpg"
                  alt="Bombom de Morango Bola de Grude"
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0a5f6c]">
                    Vitrine fresca todo dia
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#65554a]">
                    Peça agora no cardápio digital ou reserve sua encomenda artesanal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
