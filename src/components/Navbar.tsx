import { useEffect, useState } from 'react';
import { ExternalLink, ShoppingBag } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#faf8f5]/95 backdrop-blur-md border-b border-[#2c1e16]/8 shadow-sm'
          : 'bg-[#0a5f6c]/90 backdrop-blur-md border-b border-white/10'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Logotipo */}
        <a
          href="#inicio"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Bola de Grude Doceria e Café — Início"
        >
          <img
            src={scrolled ? '/images/brand/logo-marrom.png' : '/images/brand/logo-claro.png'}
            alt="Bola de Grude Doceria e Café"
            className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-10"
          />
        </a>

        {/* Navegação sutil em telas médias/grandes */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
          <a
            href="#classicos"
            className={`text-sm font-medium transition-colors ${
              scrolled
                ? 'text-[#2c1e16]/80 hover:text-[#0a5f6c]'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Os Clássicos
          </a>
          <a
            href="#clube-doce"
            className={`text-sm font-medium transition-colors ${
              scrolled
                ? 'text-[#2c1e16]/80 hover:text-[#0a5f6c]'
                : 'text-white/85 hover:text-white'
            }`}
          >
            Clube Doce
          </a>
          <a
            href="#experiencia"
            className={`text-sm font-medium transition-colors ${
              scrolled
                ? 'text-[#2c1e16]/80 hover:text-[#0a5f6c]'
                : 'text-white/85 hover:text-white'
            }`}
          >
            A Loja
          </a>
        </nav>

        {/* Ações rápidas */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={storeConfig.menuDoDiaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
              scrolled
                ? 'text-[#0a5f6c] hover:bg-[#0a5f6c]/8'
                : 'text-white/95 hover:bg-white/12'
            }`}
          >
            <span className="sm:hidden">Cardápio</span>
            <span className="hidden sm:inline">Cardápio do Dia</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>

          <a
            href="#encomendas"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:px-5 sm:py-2.5 sm:text-sm ${
              scrolled
                ? 'bg-[#0a5f6c] text-white hover:bg-[#074953] shadow-sm'
                : 'bg-[#faf8f5] text-[#0a5f6c] hover:bg-white shadow-sm'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Encomendar</span>
          </a>
        </div>
      </div>
    </header>
  );
}
