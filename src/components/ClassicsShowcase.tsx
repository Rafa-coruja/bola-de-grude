import { ArrowUpRight } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { CLASSIC_PRODUCTS } from '../data/catalog';

export function ClassicsShowcase() {
  return (
    <section id="classicos" className="bg-[#faf8f5] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho editorial */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
              Vitrine de Desejo
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
              Os Clássicos da Casa
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#65554a] sm:text-base">
              Receitas autorais preparadas diariamente com chocolate nobre, frutas selecionadas e
              aquele ponto de panela que conquistou Muzambinho.
            </p>
          </div>

          <a
            href={storeConfig.menuDoDiaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0a5f6c] underline decoration-[#0a5f6c]/30 underline-offset-4 transition-colors hover:text-[#074953] hover:decoration-[#074953]"
          >
            <span>Ver cardápio completo do dia</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Grade 1:1 limpa e sensorial */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {CLASSIC_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#2c1e16]/8 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
            >
              <div className="relative aspect-square overflow-hidden bg-[#f4efe8]">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 rounded-full bg-[#faf8f5]/92 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#2c1e16] backdrop-blur-sm">
                  {product.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-semibold text-[#2c1e16]">{product.name}</h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#65554a]">
                  {product.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#2c1e16]/6">
                  <a
                    href={storeConfig.menuDoDiaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#faf8f5] px-5 py-3 text-sm font-semibold text-[#0a5f6c] ring-1 ring-[#0a5f6c]/20 transition-all hover:bg-[#0a5f6c] hover:text-white hover:ring-[#0a5f6c]"
                  >
                    <span>Pedir agora</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
