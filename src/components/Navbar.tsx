import { useEffect, useState } from 'react';
import { ExternalLink, ShoppingBag } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface NavbarProps {
  onOpenEncomendas?: () => void;
}

export function Navbar({ onOpenEncomendas }: NavbarProps) {
  const { content } = useSiteContent();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-[#faf8f5]/95 backdrop-blur-md border-b border-[#2c1e16]/8 shadow-sm'
          : 'bg-gradient-to-b from-[#074953]/75 via-[#074953]/35 to-transparent border-b border-white/10 backdrop-blur-[2px]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Logotipo */}
        <a
          href="#inicio"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label={`${content.store.storeName} — Início`}
        >
          <img
            src={scrolled ? '/images/brand/logo-marrom.png' : '/images/brand/logo-claro.png'}
            alt={content.store.storeName}
            className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-10"
          />
        </a>

        {/* Navegação sutil em telas médias/grandes */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
          {[
            { href: '#classicos', label: 'Os Clássicos' },
            { href: '#clube-doce', label: 'Clube Doce' },
            { href: '#experiencia', label: 'A Loja' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`relative py-1 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:rounded-full after:transition-all after:duration-300 hover:after:w-full ${
                scrolled
                  ? 'text-[#2c1e16]/80 hover:text-[#0a5f6c] after:bg-[#0a5f6c]'
                  : 'text-white/90 hover:text-white after:bg-[#f6eed6]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Ações rápidas */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={content.store.menuDoDiaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn-dynamic group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm ${
              scrolled
                ? 'text-[#0a5f6c] hover:bg-[#0a5f6c]/8'
                : 'text-white hover:bg-white/15'
            }`}
          >
            <span className="sm:hidden">Cardápio</span>
            <span className="hidden sm:inline">Cardápio do Dia</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-85 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <a
            href="/encomendas"
            onClick={(e) => {
              if (onOpenEncomendas && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                e.preventDefault();
                onOpenEncomendas();
              }
            }}
            className={`btn-dynamic btn-sheen group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm ${
              scrolled
                ? 'bg-[#0a5f6c] text-white hover:bg-[#074953] shadow-sm'
                : 'bg-[#faf8f5] text-[#0a5f6c] hover:bg-white shadow-md shadow-black/15'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-6 sm:h-4 sm:w-4" />
            <span>Encomendar</span>
          </a>
        </div>
      </div>
    </header>
  );
}
