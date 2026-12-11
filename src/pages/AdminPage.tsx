import { type FormEvent, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowDown,
  ArrowUp,
  Cake,
  CheckCircle2,
  ExternalLink,
  Gift,
  Home,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { AdminOrdersTabs } from '../components/admin/AdminOrdersTabs';
import { ImageUploadField } from '../components/admin/ImageUploadField';
import { useSiteContent } from '../context/SiteContentContext';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { supabase } from '../lib/supabaseClient';
import type { SiteContent } from '../types/siteContent';
import { WEEKDAY_NAMES_SHORT } from '../utils/formatters';

type AdminTab =
  | 'hero'
  | 'classicos'
  | 'bolos'
  | 'docinhos'
  | 'categorias'
  | 'regras'
  | 'experiencia';

const inputClass =
  'w-full rounded-xl border border-[#2c1e16]/15 bg-white px-3.5 py-2.5 text-sm text-[#2c1e16] focus:border-[#0a5f6c] focus:outline-none focus:ring-2 focus:ring-[#0a5f6c]/15';
const labelClass = 'block text-xs font-bold uppercase tracking-wider text-[#2c1e16]/75 mb-1';

export function AdminPage() {
  const { content, saveContent, updatedAt } = useSiteContent();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [draft, setDraft] = useState<SiteContent>(content);
  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [syncingGoogle, setSyncingGoogle] = useState(false);
  const [googleSyncInfo, setGoogleSyncInfo] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  // Sincroniza rascunho quando conteúdo remoto carrega (se usuário ainda não editou)
  useEffect(() => {
    if (!dirty) {
      setDraft(content);
    }
  }, [content, dirty]);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  function updateDraft(updater: (prev: SiteContent) => SiteContent) {
    setDraft((prev) => updater(prev));
    setDirty(true);
    setToast(null);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) {
        setAuthError('E-mail ou senha inválidos. Use o mesmo acesso da Intranet / Cardápio.');
      }
    } catch {
      setAuthError('Erro de conexão ao fazer login.');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setToast(null);
    try {
      await saveContent(draft);
      setDirty(false);
      setToast({
        type: 'success',
        text: 'Alterações publicadas! O site boladegrude.com.br já exibe o novo conteúdo.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Erro ao salvar. Confirme se seu usuário possui permissão de equipe.',
      });
    } finally {
      setSaving(false);
    }
  }

  function handleRestoreDefaults() {
    const confirmed = window.confirm(
      'Deseja restaurar todos os textos, fotos e tabela do Menu Festa para o padrão inicial? Você ainda precisará clicar em "Salvar alterações" para publicar.'
    );
    if (!confirmed) return;
    setDraft(DEFAULT_SITE_CONTENT);
    setDirty(true);
    setToast({ type: 'success', text: 'Padrão restaurado no rascunho. Clique em Salvar para publicar.' });
  }

  function moveClassic(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= draft.classicsSection.products.length) return;
    updateDraft((prev) => {
      const next = [...prev.classicsSection.products];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, classicsSection: { ...prev.classicsSection, products: next } };
    });
  }

  async function handleSyncGoogleReviews() {
    setSyncingGoogle(true);
    setGoogleSyncInfo(null);
    try {
      const { data, error } = await supabase.functions.invoke<{
        ok: boolean;
        missingSecret?: boolean;
        error?: string;
        placeId?: string;
        placeName?: string;
        googleRating?: string;
        googleReviewsCount?: number;
        googleMapsUrl?: string | null;
        syncedAt?: string;
        reviews?: SiteContent['experienceSection']['reviews'];
      }>('sync-google-reviews', {
        body: {
          placeId: draft.store.googlePlaceId?.trim() || undefined,
          query: `${draft.store.storeName}, ${draft.store.storeAddress}`,
        },
      });

      if (error) {
        setGoogleSyncInfo({
          type: 'error',
          text:
            error.message ||
            'Não foi possível conectar à função de sincronização do Google. Tente novamente.',
        });
        return;
      }

      if (!data?.ok) {
        setGoogleSyncInfo({
          type: data?.missingSecret ? 'warning' : 'error',
          text:
            data?.error ||
            'Não foi possível sincronizar as avaliações reais do Google no momento.',
        });
        return;
      }

      const importedReviews = Array.isArray(data.reviews) ? data.reviews : [];

      updateDraft((prev) => ({
        ...prev,
        store: {
          ...prev.store,
          googlePlaceId: data.placeId || prev.store.googlePlaceId,
          googleRating: data.googleRating || prev.store.googleRating,
          googleReviewsCount:
            typeof data.googleReviewsCount === 'number' && data.googleReviewsCount > 0
              ? data.googleReviewsCount
              : prev.store.googleReviewsCount,
          googleMapsUrl: data.googleMapsUrl || prev.store.googleMapsUrl,
          googleReviewsLastSync: data.syncedAt || new Date().toISOString(),
        },
        experienceSection: {
          ...prev.experienceSection,
          reviews: importedReviews.length > 0 ? importedReviews : prev.experienceSection.reviews,
        },
      }));

      setGoogleSyncInfo({
        type: 'success',
        text:
          importedReviews.length > 0
            ? `Sincronizado com "${data.placeName}"! Nota ${data.googleRating} (${data.googleReviewsCount} avaliações) e ${importedReviews.length} depoimentos reais importados. Clique em "Salvar alterações" para publicar.`
            : `Sincronizado com "${data.placeName}" (nota ${data.googleRating}, ${data.googleReviewsCount} avaliações), mas o Google não retornou textos de avaliação para essa ficha.`,
      });
    } catch (err) {
      setGoogleSyncInfo({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Erro inesperado ao buscar avaliações do Google.',
      });
    } finally {
      setSyncingGoogle(false);
    }
  }

  /* =================================================
     TELA DE CARREGAMENTO / LOGIN
     ================================================= */
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
        <Loader2 className="h-8 w-8 animate-spin text-[#0a5f6c]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a5f6c] px-4 py-12">
        <div className="w-full max-w-md rounded-[32px] bg-[#faf8f5] p-7 shadow-2xl sm:p-9">
          <div className="text-center">
            <img
              src="/images/brand/logo-marrom.png"
              alt="Bola de Grude"
              className="mx-auto h-12 w-auto object-contain"
            />
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0a5f6c]">
              <Lock className="h-3 w-3" />
              Painel Administrativo do Site
            </span>
            <h1 className="mt-3 text-2xl font-semibold text-[#2c1e16]">Entrar no Gestor</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#65554a]">
              Use o mesmo e-mail e senha cadastrados na Intranet ou no Cardápio Diário da Bola de
              Grude.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelClass}>
                E-mail
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rafael@boladegrude.com.br"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className={labelClass}>
                Senha
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="btn-dynamic btn-sheen inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0a5f6c] px-6 py-3.5 text-sm font-bold text-white shadow-teal-glow hover:bg-[#074953] disabled:opacity-60"
            >
              {signingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Entrando...</span>
                </>
              ) : (
                <span>Acessar Painel</span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="text-xs font-semibold text-[#65554a] underline underline-offset-4 hover:text-[#0a5f6c]"
            >
              ← Voltar para o site público
            </a>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof Home }[] = [
    { id: 'hero', label: 'Abertura & Loja', icon: Home },
    { id: 'classicos', label: 'Os Clássicos', icon: Sparkles },
    { id: 'bolos', label: 'Menu Festa: Bolos', icon: Cake },
    { id: 'docinhos', label: 'Docinhos & Pipoca', icon: Gift },
    { id: 'categorias', label: 'Outras Categorias', icon: LayoutGrid },
    { id: 'regras', label: 'Regras Encomenda', icon: Settings },
    { id: 'experiencia', label: 'Clube, Loja & Reviews', icon: Store },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#2c1e16] pb-20">
      {/* Barra superior fixa do Admin */}
      <header className="sticky top-0 z-40 border-b border-[#2c1e16]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/brand/logo-marrom.png"
              alt="Bola de Grude"
              className="h-9 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#2c1e16]">Gestor de Conteúdo do Site</p>
              <p className="text-[11px] text-[#65554a]">
                {session.user.email}
                {updatedAt
                  ? ` • Última publicação: ${new Date(updatedAt).toLocaleString('pt-BR')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/encomendas"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0a5f6c]/25 bg-[#0a5f6c]/6 px-3.5 py-2 text-xs font-bold text-[#0a5f6c] hover:bg-[#0a5f6c]/12"
            >
              <span>Ver encomendas</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2c1e16]/15 bg-[#faf8f5] px-3.5 py-2 text-xs font-bold text-[#2c1e16] hover:bg-[#f4efe8]"
            >
              <span>Ver site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2c1e16]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#65554a] hover:bg-[#faf8f5]"
              title="Restaurar padrão inicial"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Restaurar padrão</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className={`btn-dynamic inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white shadow-sm ${
                dirty ? 'bg-[#0a5f6c] hover:bg-[#074953]' : 'bg-[#2c1e16] hover:bg-[#0a5f6c]'
              }`}
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>{dirty ? 'Salvar alterações *' : 'Salvar alterações'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void supabase.auth.signOut()}
              className="inline-flex items-center gap-1 rounded-full p-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Menu de abas */}
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6">
          <nav className="flex gap-1.5 pb-2.5">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-[#0a5f6c] text-white'
                      : 'bg-[#faf8f5] text-[#2c1e16]/80 hover:bg-[#f4efe8]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {toast && (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <ShieldCheck className="h-4 w-4 shrink-0 text-red-700" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* ==================== ABA 1: ABERTURA (HERO) & LOJA ==================== */}
        {activeTab === 'hero' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#2c1e16]">
                  Abertura em Tela Cheia (Hero)
                </h2>
                <p className="text-xs text-[#65554a]">
                  Altere a fotografia de fundo, o título principal e os botões da primeira dobra.
                </p>
              </div>

              <ImageUploadField
                label="Imagem de Fundo em Tela Cheia"
                value={draft.hero.backgroundImage}
                folder="hero"
                aspectHint="Recomendado: horizontal 16:9 (ex.: 1600×900)"
                onChange={(url) =>
                  updateDraft((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, backgroundImage: url },
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Início do Título</label>
                  <input
                    type="text"
                    value={draft.hero.headlinePrefix}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, headlinePrefix: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Palavra em destaque (itálico dourado)</label>
                  <input
                    type="text"
                    value={draft.hero.headlineHighlight}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, headlineHighlight: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Subtítulo</label>
                <textarea
                  rows={2}
                  value={draft.hero.subheadline}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, subheadline: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Botão Primário (Cardápio)</label>
                  <input
                    type="text"
                    value={draft.hero.primaryCtaLabel}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, primaryCtaLabel: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Botão Secundário (Encomendas)</label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCtaLabel}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, secondaryCtaLabel: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Detalhe inferior (ex.: Produção diária)</label>
                  <input
                    type="text"
                    value={draft.hero.badgeNote}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, badgeNote: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Dados gerais da loja, links e horário */}
            <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#2c1e16]">
                  Dados da Loja, Links &amp; Horário de Funcionamento
                </h2>
                <p className="text-xs text-[#65554a]">
                  Essas informações atualizam o topo, Hero, formulário, WhatsApp e rodapé.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Link do Cardápio do Dia</label>
                  <input
                    type="url"
                    value={draft.store.menuDoDiaUrl}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, menuDoDiaUrl: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tagline oficial</label>
                  <input
                    type="text"
                    value={draft.store.tagline}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, tagline: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp (somente dígitos com 55)</label>
                  <input
                    type="text"
                    value={draft.store.whatsappNumber}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, whatsappNumber: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>WhatsApp formatado (exibição)</label>
                  <input
                    type="text"
                    value={draft.store.whatsappDisplay}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, whatsappDisplay: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Instagram (@handle)</label>
                  <input
                    type="text"
                    value={draft.store.instagramHandle}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, instagramHandle: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Link do Instagram</label>
                  <input
                    type="url"
                    value={draft.store.instagramUrl}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, instagramUrl: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Endereço curto (Hero e alertas)</label>
                  <input
                    type="text"
                    value={draft.store.storeAddressShort}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, storeAddressShort: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Endereço completo (Rodapé)</label>
                  <input
                    type="text"
                    value={draft.store.storeAddress}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, storeAddress: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Link Google Maps</label>
                  <input
                    type="url"
                    value={draft.store.googleMapsUrl}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, googleMapsUrl: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Link Waze</label>
                  <input
                    type="url"
                    value={draft.store.wazeUrl}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, wazeUrl: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-[#2c1e16]/8 pt-4 space-y-4">
                <h3 className="font-sans text-sm font-bold text-[#0a5f6c]">
                  Horário de Funcionamento da Loja Física
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Resumo do horário</label>
                    <input
                      type="text"
                      value={draft.store.openingSummary}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, openingSummary: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Texto dias abertos (Rodapé)</label>
                    <input
                      type="text"
                      value={draft.store.weekdaysLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, weekdaysLabel: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Texto dias fechados (Rodapé)</label>
                    <input
                      type="text"
                      value={draft.store.closedLabel}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, closedLabel: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className={labelClass}>Hora abertura</label>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={draft.store.openHour}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, openHour: Number(e.target.value) || 0 },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Minuto abertura</label>
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={draft.store.openMinute}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, openMinute: Number(e.target.value) || 0 },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Hora fechamento</label>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={draft.store.closeHour}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, closeHour: Number(e.target.value) || 0 },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Minuto fechamento</label>
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={draft.store.closeMinute}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          store: { ...prev.store, closeMinute: Number(e.target.value) || 0 },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Dias abertos (para o selo “Aberto agora”)</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {WEEKDAY_NAMES_SHORT.map((day, idx) => {
                      const isOpen = draft.store.openWeekdays.includes(idx);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              store: {
                                ...prev.store,
                                openWeekdays: isOpen
                                  ? prev.store.openWeekdays.filter((d) => d !== idx)
                                  : [...prev.store.openWeekdays, idx].sort((a, b) => a - b),
                              },
                            }))
                          }
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                            isOpen
                              ? 'bg-[#0a5f6c] text-white'
                              : 'border border-[#2c1e16]/15 bg-[#faf8f5] text-[#65554a]'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#2c1e16]/8 pt-4">
                <label className={labelClass}>Descrição institucional do Rodapé</label>
                <textarea
                  rows={2}
                  value={draft.footer.description}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, description: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* ==================== ABA 2: OS CLÁSSICOS (VITRINE) ==================== */}
        {activeTab === 'classicos' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-[#2c1e16]">
                    Vitrine de Desejo (“Os Clássicos da Casa”)
                  </h2>
                  <p className="text-xs text-[#65554a]">
                    Substitua fotos, edite textos, reordene ou adicione novos destaques.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      classicsSection: {
                        ...prev.classicsSection,
                        products: [
                          ...prev.classicsSection.products,
                          {
                            id: `prod-${Date.now()}`,
                            name: 'Novo Destaque da Casa',
                            tag: 'Novidade',
                            description: 'Descrição sensorial curta de 2 linhas.',
                            image: '/images/produtos/brigadeiros.jpg',
                            imageAlt: 'Produto artesanal Bola de Grude',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0a5f6c] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#074953]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar produto</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Etiqueta</label>
                  <input
                    type="text"
                    value={draft.classicsSection.kicker}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        classicsSection: { ...prev.classicsSection, kicker: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Título</label>
                  <input
                    type="text"
                    value={draft.classicsSection.title}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        classicsSection: { ...prev.classicsSection, title: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Subtítulo</label>
                <textarea
                  rows={2}
                  value={draft.classicsSection.subtitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      classicsSection: { ...prev.classicsSection, subtitle: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {draft.classicsSection.products.map((prod, idx) => (
                <div
                  key={prod.id}
                  className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2c1e16]/8 pb-3">
                    <span className="text-sm font-extrabold text-[#0a5f6c]">
                      #{idx + 1} • {prod.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => moveClassic(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg border border-[#2c1e16]/12 p-1.5 disabled:opacity-30"
                        title="Mover para cima"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveClassic(idx, 1)}
                        disabled={idx === draft.classicsSection.products.length - 1}
                        className="rounded-lg border border-[#2c1e16]/12 p-1.5 disabled:opacity-30"
                        title="Mover para baixo"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            classicsSection: {
                              ...prev.classicsSection,
                              products: prev.classicsSection.products.filter(
                                (p) => p.id !== prod.id
                              ),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Excluir</span>
                      </button>
                    </div>
                  </div>

                  <ImageUploadField
                    label="Foto do produto (1:1)"
                    value={prod.image}
                    folder="produtos"
                    aspectHint="Quadrada 1:1 (ex.: 800×800)"
                    onChange={(url) =>
                      updateDraft((prev) => {
                        const next = [...prev.classicsSection.products];
                        next[idx] = { ...prod, image: url };
                        return { ...prev, classicsSection: { ...prev.classicsSection, products: next } };
                      })
                    }
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Nome do produto</label>
                      <input
                        type="text"
                        value={prod.name}
                        onChange={(e) =>
                          updateDraft((prev) => {
                            const next = [...prev.classicsSection.products];
                            next[idx] = { ...prod, name: e.target.value };
                            return {
                              ...prev,
                              classicsSection: { ...prev.classicsSection, products: next },
                            };
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Selo / Tag (opcional)</label>
                      <input
                        type="text"
                        value={prod.tag}
                        onChange={(e) =>
                          updateDraft((prev) => {
                            const next = [...prev.classicsSection.products];
                            next[idx] = { ...prod, tag: e.target.value };
                            return {
                              ...prev,
                              classicsSection: { ...prev.classicsSection, products: next },
                            };
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Descrição sensorial (2 linhas)</label>
                    <textarea
                      rows={2}
                      value={prod.description}
                      onChange={(e) =>
                        updateDraft((prev) => {
                          const next = [...prev.classicsSection.products];
                          next[idx] = { ...prod, description: e.target.value };
                          return {
                            ...prev,
                            classicsSection: { ...prev.classicsSection, products: next },
                          };
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== ABAS 3, 4, 5, 6: ENCOMENDAS ==================== */}
        {(activeTab === 'bolos' ||
          activeTab === 'docinhos' ||
          activeTab === 'categorias' ||
          activeTab === 'regras') && (
          <AdminOrdersTabs
            activeSubTab={activeTab}
            orders={draft.ordersSection}
            onChange={(nextOrders) =>
              updateDraft((prev) => ({ ...prev, ordersSection: nextOrders }))
            }
          />
        )}

        {/* ==================== ABA 7: CLUBE DOCE, EXPERIÊNCIA & AVALIAÇÕES ==================== */}
        {activeTab === 'experiencia' && (
          <div className="space-y-6">
            {/* Clube Doce */}
            <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-4">
              <h2 className="text-xl font-semibold text-[#2c1e16]">Clube Doce (Aniversariantes)</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Selo</label>
                  <input
                    type="text"
                    value={draft.clubeDoceSection.badge}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        clubeDoceSection: { ...prev.clubeDoceSection, badge: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Texto do botão</label>
                  <input
                    type="text"
                    value={draft.clubeDoceSection.ctaLabel}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        clubeDoceSection: { ...prev.clubeDoceSection, ctaLabel: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Título</label>
                <input
                  type="text"
                  value={draft.clubeDoceSection.title}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      clubeDoceSection: { ...prev.clubeDoceSection, title: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Texto convidativo</label>
                <textarea
                  rows={2}
                  value={draft.clubeDoceSection.subtitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      clubeDoceSection: { ...prev.clubeDoceSection, subtitle: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* A Experiência na Loja */}
            <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-5">
              <h2 className="text-xl font-semibold text-[#2c1e16]">A Experiência na Loja</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Etiqueta</label>
                  <input
                    type="text"
                    value={draft.experienceSection.kicker}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        experienceSection: { ...prev.experienceSection, kicker: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Título</label>
                  <input
                    type="text"
                    value={draft.experienceSection.title}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        experienceSection: { ...prev.experienceSection, title: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Descrição da experiência</label>
                <textarea
                  rows={3}
                  value={draft.experienceSection.description}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      experienceSection: { ...prev.experienceSection, description: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-4">
                <ImageUploadField
                  label="Foto principal do salão (vertical)"
                  value={draft.experienceSection.mainPhoto}
                  folder="espaco"
                  onChange={(url) =>
                    updateDraft((prev) => ({
                      ...prev,
                      experienceSection: { ...prev.experienceSection, mainPhoto: url },
                    }))
                  }
                />
                <ImageUploadField
                  label="Foto lateral superior (ex.: Fachada)"
                  value={draft.experienceSection.topSidePhoto}
                  folder="espaco"
                  onChange={(url) =>
                    updateDraft((prev) => ({
                      ...prev,
                      experienceSection: { ...prev.experienceSection, topSidePhoto: url },
                    }))
                  }
                />
                <ImageUploadField
                  label="Foto lateral inferior (ex.: Café Especial)"
                  value={draft.experienceSection.bottomSidePhoto}
                  folder="espaco"
                  onChange={(url) =>
                    updateDraft((prev) => ({
                      ...prev,
                      experienceSection: { ...prev.experienceSection, bottomSidePhoto: url },
                    }))
                  }
                />
              </div>
            </div>

            {/* Avaliações */}
            <div className="rounded-3xl border border-[#2c1e16]/10 bg-white p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold text-[#2c1e16]">
                    Prova Social &amp; Avaliações no Google
                  </h2>
                  <p className="text-xs text-[#65554a]">
                    Sincronize automaticamente a nota, quantidade e depoimentos reais direto da sua
                    ficha do Google Maps.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      experienceSection: {
                        ...prev.experienceSection,
                        reviews: [
                          ...prev.experienceSection.reviews,
                          {
                            id: `rev-${Date.now()}`,
                            author: 'Nome do Cliente',
                            context: 'Avaliação no Google • Muzambinho',
                            rating: 5,
                            text: 'Depoimento real do cliente...',
                            source: 'manual',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#2c1e16]/15 bg-[#faf8f5] px-4 py-2 text-xs font-bold text-[#2c1e16] hover:bg-[#f4efe8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Adicionar manual</span>
                </button>
              </div>

              {/* Bloco de Sincronização Real com Google Places API */}
              <div className="rounded-2xl border border-[#0a5f6c]/20 bg-[#0a5f6c]/5 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0a5f6c]">
                      Sincronização Real (Google Maps / Places API)
                    </p>
                    <p className="mt-0.5 text-xs text-[#65554a]">
                      {draft.store.googleReviewsLastSync
                        ? `Última sincronização real: ${new Date(
                            draft.store.googleReviewsLastSync
                          ).toLocaleString('pt-BR')}`
                        : 'Clique no botão para importar a nota e as avaliações reais da Bola de Grude no Google.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={syncingGoogle}
                    onClick={() => void handleSyncGoogleReviews()}
                    className="btn-dynamic inline-flex items-center gap-2 rounded-full bg-[#0a5f6c] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#074953] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${syncingGoogle ? 'animate-spin' : ''}`} />
                    <span>
                      {syncingGoogle
                        ? 'Buscando no Google...'
                        : 'Sincronizar avaliações reais do Google'}
                    </span>
                  </button>
                </div>

                <div>
                  <label className={labelClass}>
                    Google Place ID (opcional — se vazio, busca automaticamente pelo endereço)
                  </label>
                  <input
                    type="text"
                    value={draft.store.googlePlaceId ?? ''}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, googlePlaceId: e.target.value },
                      }))
                    }
                    placeholder="Ex.: ChIJ... (preenchido automaticamente após a 1ª sincronização)"
                    className={inputClass}
                  />
                </div>

                {googleSyncInfo && (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed font-medium ${
                      googleSyncInfo.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : googleSyncInfo.type === 'warning'
                          ? 'border-amber-200 bg-amber-50 text-amber-950'
                          : 'border-red-200 bg-red-50 text-red-900'
                    }`}
                  >
                    {googleSyncInfo.text}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Nota no Google (ex.: 4,9)</label>
                  <input
                    type="text"
                    value={draft.store.googleRating}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: { ...prev.store, googleRating: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Quantidade de avaliações</label>
                  <input
                    type="number"
                    value={draft.store.googleReviewsCount}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        store: {
                          ...prev.store,
                          googleReviewsCount: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-4">
                {draft.experienceSection.reviews.map((rev, idx) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#2c1e16]/10 bg-[#faf8f5] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#0a5f6c]">
                          Avaliação #{idx + 1}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            rev.source === 'google'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-[#2c1e16]/10 text-[#65554a]'
                          }`}
                        >
                          {rev.source === 'google' ? 'Google Real' : 'Manual'}
                        </span>
                        <div className="inline-flex items-center gap-0.5 text-[#c59b27]">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                updateDraft((prev) => {
                                  const next = [...prev.experienceSection.reviews];
                                  next[idx] = { ...rev, rating: star };
                                  return {
                                    ...prev,
                                    experienceSection: {
                                      ...prev.experienceSection,
                                      reviews: next,
                                    },
                                  };
                                })
                              }
                              title={`${star} estrela${star > 1 ? 's' : ''}`}
                              className="p-0.5"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  star <= rev.rating
                                    ? 'fill-current text-[#c59b27]'
                                    : 'text-[#2c1e16]/20'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            experienceSection: {
                              ...prev.experienceSection,
                              reviews: prev.experienceSection.reviews.filter(
                                (r) => r.id !== rev.id
                              ),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Excluir</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={rev.author}
                        onChange={(e) =>
                          updateDraft((prev) => {
                            const next = [...prev.experienceSection.reviews];
                            next[idx] = { ...rev, author: e.target.value };
                            return {
                              ...prev,
                              experienceSection: { ...prev.experienceSection, reviews: next },
                            };
                          })
                        }
                        placeholder="Nome do cliente"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={rev.context}
                        onChange={(e) =>
                          updateDraft((prev) => {
                            const next = [...prev.experienceSection.reviews];
                            next[idx] = { ...rev, context: e.target.value };
                            return {
                              ...prev,
                              experienceSection: { ...prev.experienceSection, reviews: next },
                            };
                          })
                        }
                        placeholder="Ex.: Avaliação no Google • há 2 meses"
                        className={inputClass}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={rev.text}
                      onChange={(e) =>
                        updateDraft((prev) => {
                          const next = [...prev.experienceSection.reviews];
                          next[idx] = { ...rev, text: e.target.value };
                          return {
                            ...prev,
                            experienceSection: { ...prev.experienceSection, reviews: next },
                          };
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
