import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ClassicsShowcase } from './components/ClassicsShowcase';
import { OrderHubSection } from './components/OrderHubSection';
import { ClubeDoceSection } from './components/ClubeDoceSection';
import { StoreExperienceSection } from './components/StoreExperienceSection';
import { Footer } from './components/Footer';
import { MobileActionBar } from './components/MobileActionBar';
import { SiteContentProvider } from './context/SiteContentContext';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((module) => ({ default: module.AdminPage }))
);

const EncomendasPage = lazy(() =>
  import('./pages/EncomendasPage').then((module) => ({ default: module.EncomendasPage }))
);

type AppRoute = 'home' | 'encomendas' | 'admin';

function resolveRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/admin' || path === '/admin.html' || hash === '#/admin') return 'admin';
  if (path === '/encomendas' || path === '/encomendas.html' || hash.startsWith('#/encomendas')) {
    return 'encomendas';
  }
  return 'home';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute());

  useEffect(() => {
    const sync = () => setRoute(resolveRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const navigateTo = useCallback((url: string) => {
    window.history.pushState({}, '', url);
    setRoute(resolveRoute());
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openEncomendas = useCallback(
    (categoryId?: string) => {
      const target = categoryId
        ? `/encomendas?categoria=${encodeURIComponent(categoryId)}`
        : '/encomendas';
      navigateTo(target);
    },
    [navigateTo]
  );

  const openHome = useCallback(() => {
    navigateTo('/');
  }, [navigateTo]);

  return (
    <SiteContentProvider>
      {route === 'admin' ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
              <Loader2 className="h-8 w-8 animate-spin text-[#0a5f6c]" />
            </div>
          }
        >
          <AdminPage />
        </Suspense>
      ) : route === 'encomendas' ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#0a5f6c]">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          }
        >
          <EncomendasPage onNavigateHome={openHome} />
        </Suspense>
      ) : (
        <div className="min-h-screen bg-[#faf8f5] text-[#2c1e16]">
          <ScrollProgressBar />
          <Navbar onOpenEncomendas={() => openEncomendas()} />

          <main>
            {/* Bloco 1: Hero Section em tela cheia */}
            <HeroSection onOpenEncomendas={() => openEncomendas()} />

            {/* Bloco 2: Vitrine de Desejo ("Os Clássicos da Casa") */}
            <ClassicsShowcase />

            {/* Bloco 3: Vitrine Visual de Encomendas -> abre /encomendas */}
            <OrderHubSection onOpenEncomendas={openEncomendas} />

            {/* Bloco 4: Clube Doce — Mimo de Aniversário */}
            <ClubeDoceSection />

            {/* Bloco 5: A Experiência na Loja & Prova Social */}
            <StoreExperienceSection />
          </main>

          {/* Bloco 6: Rodapé de Ação & SEO Local */}
          <Footer />

          {/* Barra Flutuante Mobile (< 768px) */}
          <MobileActionBar onOpenEncomendas={() => openEncomendas()} />
        </div>
      )}
    </SiteContentProvider>
  );
}

export default App;
