import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { SITE_CONTENT_ROW_ID, supabase } from '../lib/supabaseClient';
import type { CustomOrderCategory, CustomOrderItem, SiteContent } from '../types/siteContent';

const LOCAL_CACHE_KEY = 'bdg_site_cms_cache_v1';

/**
 * Infere uma foto real da Bola de Grude quando um item antigo salvo no banco ainda não possui imagem
 */
export function inferEncomendaImage(name: string, fallback = '/images/encomendas/bolo-festa.webp'): string {
  const n = (name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (n.includes('banoffee')) return '/images/encomendas/torta-banoffee.webp';
  if (n.includes('tres mousses') || n.includes('mousse')) return '/images/encomendas/torta-tres-mousses.webp';
  if (n.includes('limao')) return '/images/encomendas/torta-limao.webp';
  if (n.includes('cafe') || n.includes('doce de leite')) return '/images/encomendas/torta-cafe-doce-leite.webp';
  if (n.includes('prestigio') || n.includes('floresta')) return '/images/encomendas/torta-prestigio.webp';
  if (n.includes('ovomaltine') || n.includes('alpino') || n.includes('brownie')) return '/images/encomendas/torta-brownie.webp';
  if (n.includes('bombom')) return '/images/produtos/bombom-morango.jpg';
  if (n.includes('morango') && n.includes('torta')) return '/images/encomendas/torta-morango.webp';
  if (n.includes('merengue') || n.includes('travessa')) return '/images/produtos/taca-merengue.jpg';
  if (n.includes('bandeja')) return '/images/encomendas/bandeja-felicidade.webp';
  if (n.includes('palha') || n.includes('mix')) return '/images/produtos/palha-italiana.jpg';
  if (n.includes('chocotone')) return '/images/encomendas/chocotone-trufado.webp';
  if (n.includes('guirlanda')) return '/images/encomendas/guirlanda-brownie.webp';
  if (n.includes('brigadeiro') && n.includes('especial')) return '/images/encomendas/doces-especiais.webp';
  if (n.includes('brigadeiro')) return '/images/encomendas/caixa-brigadeiros.webp';
  if (n.includes('coffee') || n.includes('corporativo') || n.includes('pao de queijo')) return '/images/produtos/pao-de-queijo.jpg';
  if (n.includes('torta')) return '/images/encomendas/torta-morango.webp';
  if (n.includes('caixa') || n.includes('presente')) return '/images/encomendas/caixa-brigadeiros.webp';
  if (n.includes('bolo')) return '/images/encomendas/bolo-festa.webp';
  return fallback;
}

function normalizeCustomCategory(cat: CustomOrderCategory): CustomOrderCategory {
  const defaultMatch = DEFAULT_SITE_CONTENT.ordersSection.customCategories.find(
    (d) => d.id === cat.id
  );
  const coverImage =
    cat.coverImage?.trim() ||
    defaultMatch?.coverImage ||
    inferEncomendaImage(cat.name, '/images/encomendas/torta-morango.webp');

  let visualItems: CustomOrderItem[];
  if (Array.isArray(cat.visualItems) && cat.visualItems.length > 0) {
    visualItems = cat.visualItems.map((item, idx) => ({
      ...item,
      id: item.id || `${cat.id}-item-${idx}`,
      image: item.image?.trim() || inferEncomendaImage(item.name, coverImage),
    }));
  } else {
    const rawItems = Array.isArray(cat.items) ? cat.items : [];
    visualItems = rawItems.map((itemName, idx) => {
      const defItem = defaultMatch?.visualItems?.find(
        (di) => di.name.toLowerCase() === itemName.toLowerCase()
      );
      return {
        id: defItem?.id || `${cat.id}-item-${idx}`,
        name: itemName,
        description: defItem?.description || '',
        image: defItem?.image || inferEncomendaImage(itemName, coverImage),
      };
    });
  }

  return {
    ...cat,
    enabled: cat.enabled !== false,
    coverImage,
    visualItems,
    items: visualItems.map((i) => i.name),
  };
}

/**
 * Faz merge profundo seguro garantindo que novos campos padrão nunca fiquem undefined
 */
export function mergeSiteContent(remote: Partial<SiteContent> | null | undefined): SiteContent {
  if (!remote || typeof remote !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }

  return {
    store: {
      ...DEFAULT_SITE_CONTENT.store,
      ...(remote.store ?? {}),
    },
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      ...(remote.hero ?? {}),
    },
    classicsSection: {
      ...DEFAULT_SITE_CONTENT.classicsSection,
      ...(remote.classicsSection ?? {}),
      products: Array.isArray(remote.classicsSection?.products)
        ? remote.classicsSection.products
        : DEFAULT_SITE_CONTENT.classicsSection.products,
    },
    ordersSection: {
      ...DEFAULT_SITE_CONTENT.ordersSection,
      ...(remote.ordersSection ?? {}),
      cakeCoverImage:
        remote.ordersSection?.cakeCoverImage?.trim() ||
        DEFAULT_SITE_CONTENT.ordersSection.cakeCoverImage,
      sweetsCoverImage:
        remote.ordersSection?.sweetsCoverImage?.trim() ||
        DEFAULT_SITE_CONTENT.ordersSection.sweetsCoverImage,
      cakeSizes: Array.isArray(remote.ordersSection?.cakeSizes)
        ? remote.ordersSection.cakeSizes
        : DEFAULT_SITE_CONTENT.ordersSection.cakeSizes,
      cakeBatters: Array.isArray(remote.ordersSection?.cakeBatters)
        ? remote.ordersSection.cakeBatters
        : DEFAULT_SITE_CONTENT.ordersSection.cakeBatters,
      cakeFillings: Array.isArray(remote.ordersSection?.cakeFillings)
        ? remote.ordersSection.cakeFillings
        : DEFAULT_SITE_CONTENT.ordersSection.cakeFillings,
      cakeFrostings: Array.isArray(remote.ordersSection?.cakeFrostings)
        ? remote.ordersSection.cakeFrostings
        : DEFAULT_SITE_CONTENT.ordersSection.cakeFrostings,
      partySweetTiers: Array.isArray(remote.ordersSection?.partySweetTiers)
        ? remote.ordersSection.partySweetTiers.map((tier, idx) => ({
            ...tier,
            image:
              tier.image?.trim() ||
              DEFAULT_SITE_CONTENT.ordersSection.partySweetTiers[idx]?.image ||
              inferEncomendaImage(tier.name, '/images/produtos/brigadeiros.jpg'),
          }))
        : DEFAULT_SITE_CONTENT.ordersSection.partySweetTiers,
      miniPopcorn: {
        ...DEFAULT_SITE_CONTENT.ordersSection.miniPopcorn,
        ...(remote.ordersSection?.miniPopcorn ?? {}),
        image:
          remote.ordersSection?.miniPopcorn?.image?.trim() ||
          DEFAULT_SITE_CONTENT.ordersSection.miniPopcorn.image,
      },
      customCategories: Array.isArray(remote.ordersSection?.customCategories)
        ? remote.ordersSection.customCategories.map(normalizeCustomCategory)
        : DEFAULT_SITE_CONTENT.ordersSection.customCategories,
      rules: {
        ...DEFAULT_SITE_CONTENT.ordersSection.rules,
        ...(remote.ordersSection?.rules ?? {}),
        blockedWeekdays: Array.isArray(remote.ordersSection?.rules?.blockedWeekdays)
          ? remote.ordersSection.rules.blockedWeekdays
          : DEFAULT_SITE_CONTENT.ordersSection.rules.blockedWeekdays,
        importantNotes: Array.isArray(remote.ordersSection?.rules?.importantNotes)
          ? remote.ordersSection.rules.importantNotes
          : DEFAULT_SITE_CONTENT.ordersSection.rules.importantNotes,
      },
    },
    clubeDoceSection: {
      ...DEFAULT_SITE_CONTENT.clubeDoceSection,
      ...(remote.clubeDoceSection ?? {}),
    },
    experienceSection: {
      ...DEFAULT_SITE_CONTENT.experienceSection,
      ...(remote.experienceSection ?? {}),
      pillars: Array.isArray(remote.experienceSection?.pillars)
        ? remote.experienceSection.pillars
        : DEFAULT_SITE_CONTENT.experienceSection.pillars,
      reviews: Array.isArray(remote.experienceSection?.reviews)
        ? remote.experienceSection.reviews
        : DEFAULT_SITE_CONTENT.experienceSection.reviews,
    },
    footer: {
      ...DEFAULT_SITE_CONTENT.footer,
      ...(remote.footer ?? {}),
    },
  };
}

function loadCachedContent(): SiteContent {
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    return mergeSiteContent(JSON.parse(raw) as Partial<SiteContent>);
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

interface SiteContentContextValue {
  content: SiteContent;
  loading: boolean;
  updatedAt: string | null;
  refreshContent: () => Promise<void>;
  saveContent: (nextContent: SiteContent) => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  loading: false,
  updatedAt: null,
  refreshContent: async () => {},
  saveContent: async () => {},
});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => loadCachedContent());
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const refreshContent = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('site_conteudo')
        .select('conteudo, updated_at')
        .eq('id', SITE_CONTENT_ROW_ID)
        .maybeSingle();

      if (!error && data?.conteudo) {
        const merged = mergeSiteContent(data.conteudo as Partial<SiteContent>);
        setContent(merged);
        setUpdatedAt(data.updated_at ?? null);
        try {
          window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(merged));
        } catch {
          // ignore quota error
        }
      }
    } catch {
      // mantém cache/padrão silenciosamente
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  const saveContent = useCallback(async (nextContent: SiteContent) => {
    const { data: userData } = await supabase.auth.getUser();
    const nowIso = new Date().toISOString();

    const { error } = await supabase.from('site_conteudo').upsert(
      {
        id: SITE_CONTENT_ROW_ID,
        conteudo: nextContent,
        updated_at: nowIso,
        updated_by: userData.user?.id ?? null,
      },
      { onConflict: 'id' }
    );

    if (error) {
      throw new Error(
        error.message || 'Sem permissão ou erro ao salvar no banco de dados. Verifique seu login.'
      );
    }

    setContent(nextContent);
    setUpdatedAt(nowIso);
    try {
      window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(nextContent));
    } catch {
      // ignore
    }
  }, []);

  return (
    <SiteContentContext.Provider
      value={{ content, loading, updatedAt, refreshContent, saveContent }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
