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
import type { SiteContent } from '../types/siteContent';

const LOCAL_CACHE_KEY = 'bdg_site_cms_cache_v1';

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
        ? remote.ordersSection.partySweetTiers
        : DEFAULT_SITE_CONTENT.ordersSection.partySweetTiers,
      miniPopcorn: {
        ...DEFAULT_SITE_CONTENT.ordersSection.miniPopcorn,
        ...(remote.ordersSection?.miniPopcorn ?? {}),
      },
      customCategories: Array.isArray(remote.ordersSection?.customCategories)
        ? remote.ordersSection.customCategories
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
