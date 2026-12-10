import { ArrowUpRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal } from './Reveal';

export function ClassicsShowcase() {
  const { content } = useSiteContent();
  const { classicsSection, store } = content;

  return (
    <section id="classicos" className="bg-[#faf8f5] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho editorial com entrada suave */}
        <Reveal direction="up">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
                {classicsSection.kicker}
              </span>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
                {classicsSection.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#65554a] sm:text-base">
                {classicsSection.subtitle}
              </p>
            </div>

            <a
              href={store.menuDoDiaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0a5f6c] underline decoration-[#0a5f6c]/30 underline-offset-4 transition-colors hover:text-[#074953] hover:decoration-[#074953]"
            >
              <span>Ver cardápio completo do dia</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </Reveal>

        {/* Grade 1:1 com entrada em cascata */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {classicsSection.products.map((product, index) => (
            <Reveal key={product.id} direction="up" delayMs={(index % 3) * 90}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#2c1e16]/8 bg-white transition-all duration-500 hover:-translate-y-1.5 hover:border-[#0a5f6c]/20 hover:shadow-editorial">
                <div className="relative aspect-square overflow-hidden bg-[#f4efe8]">
                  <img
                    src={product.image}
                    alt={product.imageAlt || product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  {product.tag && (
                    <span className="absolute top-4 left-4 rounded-full bg-[#faf8f5]/92 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#2c1e16] shadow-sm backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
                      {product.tag}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-semibold text-[#2c1e16] transition-colors group-hover:text-[#0a5f6c]">
                    {product.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#65554a]">
                    {product.description}
                  </p>

                  <div className="mt-5 border-t border-[#2c1e16]/6 pt-4">
                    <a
                      href={store.menuDoDiaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-dynamic btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#faf8f5] px-5 py-3 text-sm font-semibold text-[#0a5f6c] ring-1 ring-[#0a5f6c]/20 hover:bg-[#0a5f6c] hover:text-white hover:ring-[#0a5f6c]"
                    >
                      <span>Pedir agora</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
