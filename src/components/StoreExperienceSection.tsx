import { Coffee, Dice5, ExternalLink, HeartHandshake, Star } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import type { ExperiencePillar } from '../types/siteContent';
import { Reveal } from './Reveal';

function renderPillarIcon(icon: ExperiencePillar['icon']) {
  switch (icon) {
    case 'dice':
      return <Dice5 className="h-5 w-5" />;
    case 'heart':
      return <HeartHandshake className="h-5 w-5" />;
    default:
      return <Coffee className="h-5 w-5" />;
  }
}

export function StoreExperienceSection() {
  const { content } = useSiteContent();
  const { experienceSection, store } = content;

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
                  src={experienceSection.mainPhoto}
                  alt="Salão aconchegante da Bola de Grude Doceria e Café em Muzambinho"
                  loading="lazy"
                  className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                <div className="group overflow-hidden rounded-3xl bg-[#f4efe8] shadow-md">
                  <img
                    src={experienceSection.topSidePhoto}
                    alt="Fachada da Bola de Grude Doceria e Café em Muzambinho"
                    loading="lazy"
                    className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="group overflow-hidden rounded-3xl bg-[#f4efe8] shadow-md">
                  <img
                    src={experienceSection.bottomSidePhoto}
                    alt="Café especial passado na hora servido na Bola de Grude"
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
              {experienceSection.kicker}
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1e16] sm:text-4xl">
              {experienceSection.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#65554a] sm:text-base">
              {experienceSection.description}
            </p>

            {/* Pilares da experiência */}
            <div className="mt-8 space-y-4">
              {experienceSection.pillars.map((pillar) => (
                <div
                  key={pillar.id}
                  className="group flex items-start gap-4 rounded-2xl bg-[#faf8f5] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${
                      pillar.icon === 'dice'
                        ? 'bg-[#c59b27]/15 text-[#9b7612]'
                        : 'bg-[#0a5f6c]/10 text-[#0a5f6c]'
                    }`}
                  >
                    {renderPillarIcon(pillar.icon)}
                  </div>
                  <div>
                    <h3 className="font-sans text-sm font-bold text-[#2c1e16]">{pillar.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#65554a] sm:text-sm">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Parte 2: Prova Social & Nota no Google */}
        <div className="mt-16 border-t border-[#2c1e16]/8 pt-14 sm:mt-20 sm:pt-16">
          <Reveal direction="up">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0a5f6c]">
                  {experienceSection.reviewsKicker}
                </span>
                <h3 className="mt-1.5 text-2xl font-semibold text-[#2c1e16] sm:text-3xl">
                  {experienceSection.reviewsTitle}
                </h3>
              </div>

              <a
                href={store.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] px-4 py-2.5 transition-all hover:border-[#0a5f6c]/35 hover:bg-white hover:shadow-sm"
                title="Ver todas as avaliações no Google Maps"
              >
                <div
                  className="flex items-center gap-0.5 text-[#c59b27]"
                  aria-label={`${store.googleRating} de 5 estrelas no Google`}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <div className="text-xs">
                  <span className="font-bold text-[#2c1e16]">{store.googleRating} no Google</span>
                  <span className="text-[#65554a]">
                    {' '}
                    • {store.googleReviewsLastSync ? '' : '+'}
                    {store.googleReviewsCount} avaliações
                  </span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[#0a5f6c] opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {experienceSection.reviews.map((review, index) => {
              const safeRating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));
              const initial = (review.author || 'C').trim().charAt(0).toUpperCase();
              return (
                <Reveal key={review.id} direction="up" delayMs={index * 110}>
                  <figure className="flex h-full flex-col justify-between rounded-3xl border border-[#2c1e16]/8 bg-[#faf8f5] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5 text-[#c59b27]"
                          aria-label={`${safeRating} de 5 estrelas`}
                        >
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`h-3.5 w-3.5 ${
                                starIdx < safeRating
                                  ? 'fill-current text-[#c59b27]'
                                  : 'text-[#2c1e16]/20'
                              }`}
                            />
                          ))}
                        </div>
                        {review.reviewUrl && (
                          <a
                            href={review.reviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0a5f6c] hover:underline"
                          >
                            <span>Google</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <blockquote className="mt-4 text-sm leading-relaxed text-[#2c1e16]/90">
                        {review.text?.trim()
                          ? `“${review.text}”`
                          : `Avaliação com ${safeRating} estrelas no Google.`}
                      </blockquote>
                    </div>

                    <figcaption className="mt-6 flex items-center gap-3 border-t border-[#2c1e16]/8 pt-4">
                      {review.authorPhotoUrl ? (
                        <img
                          src={review.authorPhotoUrl}
                          alt={review.author}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#2c1e16]/10"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0a5f6c]/12 text-xs font-bold text-[#0a5f6c]">
                          {initial}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#2c1e16]">{review.author}</p>
                        <p className="truncate text-xs text-[#65554a]">{review.context}</p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
