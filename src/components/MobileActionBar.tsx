import { ExternalLink, ShoppingBag } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface MobileActionBarProps {
  onOpenEncomendas?: () => void;
}

export function MobileActionBar({ onOpenEncomendas }: MobileActionBarProps) {
  const { content } = useSiteContent();

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#2c1e16]/10 bg-[#faf8f5]/95 px-3 pt-2.5 pb-safe shadow-[0_-10px_30px_-10px_rgba(44,30,22,0.18)] backdrop-blur-md md:hidden"
      role="navigation"
      aria-label="Atalhos rápidos"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <a
          href={content.store.menuDoDiaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-dynamic btn-sheen inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0a5f6c] px-4 py-3 text-xs font-bold text-white shadow-sm active:bg-[#074953]"
        >
          <span>Cardápio do Dia</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <a
          href="/encomendas"
          onClick={(e) => {
            if (onOpenEncomendas && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
              e.preventDefault();
              onOpenEncomendas();
            }
          }}
          className="btn-dynamic inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0a5f6c]/25 bg-white px-4 py-3 text-xs font-bold text-[#2c1e16] active:bg-[#f4efe8]"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#0a5f6c]" />
          <span>Encomendar</span>
        </a>
      </div>
    </div>
  );
}
