import { type FormEvent, useState } from 'react';
import { Cake, CheckCircle2, Gift, Loader2, Sparkles } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import {
  enqueueOfflineFallback,
  formatDayMonthMask,
  formatPhoneMask,
  isValidBrazilianPhone,
  isValidDayMonth,
} from '../utils/formatters';
import { Reveal } from './Reveal';

interface ClubeFormState {
  nome: string;
  whatsapp: string;
  aniversario: string;
}

export function ClubeDoceSection() {
  const [form, setForm] = useState<ClubeFormState>({
    nome: '',
    whatsapp: '',
    aniversario: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ClubeFormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [joinedName, setJoinedName] = useState<string | null>(null);

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof ClubeFormState, string>> = {};
    if (form.nome.trim().length < 2) {
      nextErrors.nome = 'Conte para a gente o seu nome.';
    }
    if (!isValidBrazilianPhone(form.whatsapp)) {
      nextErrors.whatsapp = 'Informe seu WhatsApp com DDD, ex.: (35) 99999-9999.';
    }
    if (!isValidDayMonth(form.aniversario)) {
      nextErrors.aniversario = 'Use o formato DD/MM (ex.: 14/08).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);

    const [diaStr, mesStr] = form.aniversario.split('/');
    const payload = {
      origem: 'SITE_BOLA_DE_GRUDE',
      timestamp: new Date().toISOString(),
      nome: form.nome.trim(),
      whatsapp: form.whatsapp.trim(),
      aniversario: form.aniversario.trim(),
      diaNascimento: Number(diaStr),
      mesNascimento: Number(mesStr),
    };

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 6500);

      const isSupabaseRest = storeConfig.intranetLeadsEndpoint.includes('/rest/v1/');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (
        storeConfig.intranetLeadsEndpoint.includes('.supabase.co') &&
        storeConfig.supabasePublishableKey
      ) {
        headers.apikey = storeConfig.supabasePublishableKey;
        headers.Authorization = `Bearer ${storeConfig.supabasePublishableKey}`;
      }
      if (isSupabaseRest) {
        headers.Prefer = 'return=minimal';
      }

      const requestBody = isSupabaseRest
        ? {
            nome: payload.nome,
            whatsapp: payload.whatsapp,
            whatsapp_digits: payload.whatsapp.replace(/\D/g, ''),
            aniversario: payload.aniversario,
            dia_nascimento: payload.diaNascimento,
            mes_nascimento: payload.mesNascimento,
            origem: payload.origem,
          }
        : payload;

      const response = await fetch(storeConfig.intranetLeadsEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      if (!response.ok) {
        enqueueOfflineFallback('bdg_offline_leads_queue_v1', payload);
      }
    } catch {
      enqueueOfflineFallback('bdg_offline_leads_queue_v1', payload);
    }

    setJoinedName(form.nome.trim().split(' ')[0]);
    setForm({ nome: '', whatsapp: '', aniversario: '' });
    setIsSubmitting(false);
  }

  return (
    <section id="clube-doce" className="bg-[#faf8f5] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal direction="scale">
          <div className="relative overflow-hidden rounded-[32px] border border-[#c59b27]/25 bg-gradient-to-br from-[#ffffff] via-[#faf8f5] to-[#f6eed6]/60 p-6 shadow-editorial sm:p-10 lg:p-12">
            {/* Detalhe decorativo suave */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#c59b27]/12 blur-3xl"
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Texto convidativo */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#f6eed6] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#8f6c10]">
                  <Gift className="h-3.5 w-3.5" />
                  <span>Clube Doce</span>
                </div>

                <h2 className="mt-4 text-3xl font-semibold leading-tight text-[#2c1e16] sm:text-4xl">
                  Ganhe um mimo da Bola de Grude no mês do seu aniversário.
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#65554a] sm:text-base">
                  Aqui em Muzambinho, aniversário bom se comemora com doce de verdade. Cadastre seu
                  contato em 15 segundos e receba um carinho nosso no WhatsApp quando o seu mês
                  chegar.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-[#65554a]">
                  <span className="inline-flex items-center gap-1.5">
                    <Cake className="h-4 w-4 text-[#c59b27]" />
                    Mimo especial no mês do aniversário
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#0a5f6c]" />
                    Sem spam — só novidades gostosas
                  </span>
                </div>
              </div>

              {/* Formulário enxuto (3 campos) */}
              <div className="lg:col-span-6">
                {joinedName ? (
                  <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold text-[#2c1e16]">
                      Bem-vindo(a) ao Clube Doce, {joinedName}!
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#65554a]">
                      Anotamos o seu aniversário com muito carinho. Quando o seu mês chegar, vamos te
                      chamar no WhatsApp com o seu mimo especial da Bola de Grude.
                    </p>
                    <button
                      type="button"
                      onClick={() => setJoinedName(null)}
                      className="mt-5 text-xs font-semibold text-[#0a5f6c] underline underline-offset-4 hover:text-[#074953]"
                    >
                      Cadastrar outro aniversariante
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-4 rounded-3xl border border-[#2c1e16]/8 bg-white p-5 shadow-sm sm:p-7"
                  >
                    <div>
                      <label
                        htmlFor="clube-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                      >
                        Seu nome *
                      </label>
                      <input
                        id="clube-name"
                        type="text"
                        autoComplete="name"
                        value={form.nome}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, nome: e.target.value }));
                          setErrors((prev) => ({ ...prev, nome: undefined }));
                        }}
                        placeholder="Ex.: Ana Paula"
                        className="mt-1.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                      />
                      {errors.nome && <p className="mt-1 text-xs text-red-700">{errors.nome}</p>}
                    </div>

                    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="clube-whatsapp"
                          className="block whitespace-nowrap text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                        >
                          WhatsApp *
                        </label>
                        <input
                          id="clube-whatsapp"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          value={form.whatsapp}
                          onChange={(e) => {
                            setForm((prev) => ({
                              ...prev,
                              whatsapp: formatPhoneMask(e.target.value),
                            }));
                            setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                          }}
                          placeholder="(35) 99999-9999"
                          className="mt-1.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                        />
                        {errors.whatsapp && (
                          <p className="mt-1 text-xs text-red-700">{errors.whatsapp}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="clube-birthday"
                          className="block whitespace-nowrap text-xs font-bold uppercase tracking-wider text-[#2c1e16]/80"
                        >
                          Aniversário (Dia/Mês) *
                        </label>
                        <input
                          id="clube-birthday"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          value={form.aniversario}
                          onChange={(e) => {
                            setForm((prev) => ({
                              ...prev,
                              aniversario: formatDayMonthMask(e.target.value),
                            }));
                            setErrors((prev) => ({ ...prev, aniversario: undefined }));
                          }}
                          placeholder="DD/MM"
                          className="mt-1.5 w-full rounded-2xl border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-3 text-sm text-[#2c1e16] placeholder:text-[#65554a]/60 transition focus:border-[#0a5f6c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/20"
                        />
                        {errors.aniversario && (
                          <p className="mt-1 text-xs text-red-700">{errors.aniversario}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-dynamic btn-sheen group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2c1e16] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#0a5f6c] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Salvando seu cadastro...</span>
                        </>
                      ) : (
                        <>
                          <Gift className="h-4 w-4 text-[#f6eed6] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
                          <span>Quero meu mimo de aniversário</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
