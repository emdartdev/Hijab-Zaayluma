import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import ColorSlider from '@/components/landing/ColorSlider';
import ProblemSection from '@/components/landing/ProblemSection';
import SolutionSection from '@/components/landing/SolutionSection';
import TrustSection from '@/components/landing/TrustSection';
import ProductSection from '@/components/landing/ProductSection';
import Footer from '@/components/landing/Footer';
import WhatsAppButton from '@/components/landing/WhatsAppButton';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <ColorSlider />
      <ProblemSection />
      <SolutionSection />
      <TrustSection />
      <ProductSection />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
