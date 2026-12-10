import { Clock, ExternalLink, Instagram, MapPin, MessageCircle, Navigation } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { buildWhatsAppUrl } from '../utils/formatters';
import { Reveal } from './Reveal';

export function Footer() {
  const genericWhatsAppUrl = buildWhatsAppUrl(
    'Olá, equipe Bola de Grude! Vim pelo site e gostaria de falar com vocês.'
  );
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#2c1e16] pt-16 pb-28 text-[#faf8f5] md:pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal direction="up">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Coluna 1: Marca e Tagline */}
            <div className="lg:col-span-4">
              <img
                src="/images/brand/logo-claro.png"
                alt="Bola de Grude Doceria e Café"
                className="h-11 w-auto object-contain"
              />
              <p className="font-editorial mt-4 text-xl italic text-[#f6eed6]">
                “{storeConfig.tagline}”
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#faf8f5]/75">
                Doceria artesanal e cafeteria em Muzambinho/MG. Receitas feitas à mão, café especial
                passado na hora e encomendas para celebrar momentos importantes.
              </p>
            </div>

            {/* Coluna 2: Endereço e Rotas */}
            <div className="lg:col-span-4">
              <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
                Onde Estamos
              </h3>
              <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-[#faf8f5]/90">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f6eed6]" />
                <span>{storeConfig.storeAddress}</span>
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={storeConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic group inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-[#0a5f6c]"
                >
                  <Navigation className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
                  <span>Abrir no Google Maps</span>
                </a>
                <a
                  href={storeConfig.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic group inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-[#0a5f6c]"
                >
                  <Navigation className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
                  <span>Ir pelo Waze</span>
                </a>
              </div>

              <div className="mt-6 flex items-start gap-2.5 text-sm text-[#faf8f5]/85">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#f6eed6]" />
                <div>
                  <p className="font-semibold text-white">{storeConfig.openingHours.weekdaysLabel}</p>
                  <p className="mt-0.5 text-xs text-[#faf8f5]/70">
                    {storeConfig.openingHours.closedLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Coluna 3: Canais Diretos */}
            <div className="lg:col-span-4">
              <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
                Peça ou Fale Conosco
              </h3>

              <div className="mt-4 space-y-3">
                <a
                  href={storeConfig.menuDoDiaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic btn-sheen group flex items-center justify-between rounded-2xl bg-[#0a5f6c] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#107787]"
                >
                  <span>Pedir no Cardápio do Dia</span>
                  <ExternalLink className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={genericWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic group flex items-center justify-between rounded-2xl border border-white/15 bg-white/6 px-4 py-3 text-sm font-medium text-white hover:bg-white/14"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <MessageCircle className="h-4 w-4 text-emerald-300 transition-transform duration-300 group-hover:scale-110" />
                    <span>WhatsApp {storeConfig.whatsappDisplay}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>

                <a
                  href={storeConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic group flex items-center justify-between rounded-2xl border border-white/15 bg-white/6 px-4 py-3 text-sm font-medium text-white hover:bg-white/14"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Instagram className="h-4 w-4 text-[#f6eed6] transition-transform duration-300 group-hover:scale-110" />
                    <span>Instagram {storeConfig.instagramHandle}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Rodapé inferior */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#faf8f5]/60 sm:flex-row">
          <p>
            © {currentYear} {storeConfig.storeName} — {storeConfig.cityState}. Todos os direitos
            reservados.
          </p>
          <p>Confeitaria Artesanal &amp; Cafeteria</p>
        </div>
      </div>
    </footer>
  );
}
