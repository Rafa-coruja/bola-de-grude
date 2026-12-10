import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ClassicsShowcase } from './components/ClassicsShowcase';
import { OrderHubSection } from './components/OrderHubSection';
import { ClubeDoceSection } from './components/ClubeDoceSection';
import { StoreExperienceSection } from './components/StoreExperienceSection';
import { Footer } from './components/Footer';
import { MobileActionBar } from './components/MobileActionBar';

export function App() {
  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#2c1e16]">
      <ScrollProgressBar />
      <Navbar />

      <main>
        {/* Bloco 1: Hero Section em tela cheia */}
        <HeroSection />

        {/* Bloco 2: Vitrine de Desejo ("Os Clássicos da Casa") */}
        <ClassicsShowcase />

        {/* Bloco 3: Central de Encomendas & Presentes (Intranet + WhatsApp) */}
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
  );
}

export default App;
