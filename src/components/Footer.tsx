import { Clock, ExternalLink, Instagram, Lock, MapPin, MessageCircle, Navigation } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { buildWhatsAppUrl } from '../utils/formatters';
import { Reveal } from './Reveal';

export function Footer() {
  const { content } = useSiteContent();
  const { store, footer } = content;

  const genericWhatsAppUrl = buildWhatsAppUrl(
    'Olá, equipe Bola de Grude! Vim pelo site e gostaria de falar com vocês.',
    store.whatsappNumber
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
                alt={store.storeName}
                className="h-11 w-auto object-contain"
              />
              <p className="font-editorial mt-4 text-xl italic text-[#f6eed6]">
                “{store.tagline}”
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#faf8f5]/75">
                {footer.description}
              </p>
            </div>

            {/* Coluna 2: Endereço e Rotas */}
            <div className="lg:col-span-4">
              <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
                Onde Estamos
              </h3>
              <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-[#faf8f5]/90">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f6eed6]" />
                <span>{store.storeAddress}</span>
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={store.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic group inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-[#0a5f6c]"
                >
                  <Navigation className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
                  <span>Abrir no Google Maps</span>
                </a>
                <a
                  href={store.wazeUrl}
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
                  <p className="font-semibold text-white">{store.weekdaysLabel}</p>
                  <p className="mt-0.5 text-xs text-[#faf8f5]/70">{store.closedLabel}</p>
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
                  href={store.menuDoDiaUrl}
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
                    <span>WhatsApp {store.whatsappDisplay}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>

                <a
                  href={store.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dynamic group flex items-center justify-between rounded-2xl border border-white/15 bg-white/6 px-4 py-3 text-sm font-medium text-white hover:bg-white/14"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Instagram className="h-4 w-4 text-[#f6eed6] transition-transform duration-300 group-hover:scale-110" />
                    <span>Instagram {store.instagramHandle}</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Rodapé inferior com link discreto para /admin */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#faf8f5]/60 sm:flex-row">
          <p>
            © {currentYear} {store.storeName} — {store.cityState}. Todos os direitos reservados.
          </p>
          <a
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[#faf8f5]/50 transition-colors hover:text-[#f6eed6]"
          >
            <Lock className="h-3 w-3" />
            <span>Área administrativa</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
