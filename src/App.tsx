import { lazy, Suspense } from 'react';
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

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return path === '/admin' || path === '/admin.html' || window.location.hash === '#/admin';
}

export function App() {
  const showAdmin = isAdminPath();

  return (
    <SiteContentProvider>
      {showAdmin ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#faf8f5]">
              <Loader2 className="h-8 w-8 animate-spin text-[#0a5f6c]" />
            </div>
          }
        >
          <AdminPage />
        </Suspense>
      ) : (
        <div className="min-h-screen bg-[#faf8f5] text-[#2c1e16]">
          <ScrollProgressBar />
          <Navbar />

          <main>
            {/* Bloco 1: Hero Section em tela cheia */}
            <HeroSection />

            {/* Bloco 2: Vitrine de Desejo ("Os Clássicos da Casa") */}
            <ClassicsShowcase />

            {/* Bloco 3: Central de Encomendas & Menu Festa (Intranet + WhatsApp) */}
            <OrderHubSection />

            {/* Bloco 4: Clube Doce — Mimo de Aniversário */}
            <ClubeDoceSection />

            {/* Bloco 5: A Experiência na Loja & Prova Social */}
            <StoreExperienceSection />
          </main>

          {/* Bloco 6: Rodapé de Ação & SEO Local */}
          <Footer />

          {/* Barra Flutuante Mobile (< 768px) */}
          <MobileActionBar />
        </div>
      )}
    </SiteContentProvider>
  );
}

export default App;
