import { Coffee, Dice5, HeartHandshake, Star } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { CUSTOMER_REVIEWS } from '../data/catalog';
import { Reveal } from './Reveal';

export function StoreExperienceSection() {
  return (
    <section id="experiencia" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Parte 1: A Experiência na Loja */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Galeria real da casa em Muzambinho */}
          <Reveal direction="left" className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
              <div className="group col-span-7 overflow-hidden rounded-3xl bg-[#f4efe8] shadow-editorial">
                <img
                  src="/images/espaco/salao-principal.jpg"
                  alt="Salão aconchegante da Bola de Grude Doceria e Café com parede verde-petróleo e piso de taco em Muzambinho"
                  loading="lazy"
                  className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <div className="group overflow-hidden rounded-3xl bg-[#f4efe8] shadow-md">
                  <img
                    src="/images/espaco/fachada.jpg"
                    alt="Fachada florida e charmosa da Bola de Grude Doceria e Café em Muzambinho"
                    loading="lazy"
                    className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="group overflow-hidden rounded-3xl bg-[#f4efe8] shadow-md">
                  <img
                    src="/images/produtos/cafe-especial.jpg"
                    alt="Café especial passado na hora servido em xícara artesanal na Bola de Grude"
                    loading="lazy"
                    className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </Reveal>

          {/* Narrativa sensorial mineira */}
          <Reveal direction="right" delayMs={100} className="lg:col-span-6">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#c59b27]">
              A Experiência na Loja
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
              Um refúgio contra a pressa no centro de Muzambinho.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#65554a] sm:text-base">
              {storeConfig.mission} Na nossa casa, cada mesa foi pensada para você desacelerar:
              sentir o aroma do café passado na hora, dividir um doce recém-saído da cozinha e
              esticar a conversa sem olhar no relógio.
            </p>

            {/* Pilares da experiência */}
            <div className="mt-8 space-y-4">
              <div className="group flex items-start gap-4 rounded-2xl bg-[#faf8f5] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0a5f6c]/10 text-[#0a5f6c] transition-transform duration-300 group-hover:scale-110">
                  <Coffee className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2c1e16]">
                    Café passado na hora &amp; receitas de afeto
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#65554a] sm:text-sm">
                    Grãos selecionados do Sul de Minas harmonizados com pão de queijo quentinho e
                    nossa confeitaria diária.
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-4 rounded-2xl bg-[#faf8f5] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c59b27]/15 text-[#9b7612] transition-transform duration-300 group-hover:scale-110">
                  <Dice5 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2c1e16]">
                    Jogos de mesa enquanto o pedido fica pronto
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#65554a] sm:text-sm">
                    Temos jogos à disposição nas mesas para deixar a espera mais leve e transformar
                    uma tarde comum em boa lembrança.
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-4 rounded-2xl bg-[#faf8f5] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0a5f6c]/10 text-[#0a5f6c] transition-transform duration-300 group-hover:scale-110">
                  <HeartHandshake className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-bold text-[#2c1e16]">
                    Hospitalidade de casa mineira
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#65554a] sm:text-sm">
                    Atendimento próximo, ambiente acolhedor e cuidado técnico em cada detalhe do
                    balcão à entrega.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Parte 2: Prova Social & Nota no Google */}
        <div className="mt-16 border-t border-[#2c1e16]/8 pt-14 sm:mt-20 sm:pt-16">
          <Reveal direction="up">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0a5f6c]">
                  Quem visita, recomenda
                </span>
                <h3 className="mt-1.5 text-2xl font-semibold text-[#2c1e16] sm:text-3xl">
                  Carinho que volta em cada avaliação
                </h3>
              </div>

              {/* Selo discreto da nota no Google */}
              <div className="inline-flex items-center gap-3 rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] px-4 py-2.5">
                <div className="flex items-center gap-0.5 text-[#c59b27]" aria-label="5 de 5 estrelas">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <div className="text-xs">
                  <span className="font-bold text-[#2c1e16]">{storeConfig.googleRating} no Google</span>
                  <span className="text-[#65554a]"> • +{storeConfig.googleReviewsCount} avaliações</span>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review, index) => (
              <Reveal key={review.id} direction="up" delayMs={index * 110}>
                <figure className="flex h-full flex-col justify-between rounded-3xl border border-[#2c1e16]/8 bg-[#faf8f5] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial">
                  <div>
                    <div className="flex items-center gap-0.5 text-[#c59b27]">
                      {Array.from({ length: review.rating }).map((_, starIdx) => (
                        <Star key={starIdx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <blockquote className="mt-4 text-sm leading-relaxed text-[#2c1e16]/90">
                      “{review.text}”
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 border-t border-[#2c1e16]/8 pt-4">
                    <p className="text-sm font-bold text-[#2c1e16]">{review.author}</p>
                    <p className="text-xs text-[#65554a]">{review.context}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
