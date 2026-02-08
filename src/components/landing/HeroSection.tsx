import { useContentSection, getMetadata, HeroMetadata } from '@/hooks/useContent';
import { Button } from '@/components/ui/button';
import { ShoppingBag, MessageCircle, Sparkles, Loader2 } from 'lucide-react';
import defaultHeroImage from '@/assets/hijab-dusty-rose.jpg';

const HeroSection = () => {
  const { data: section, isLoading } = useContentSection('hero');
  const metadata = getMetadata<HeroMetadata>(section);

  const scrollToProduct = () => {
    const element = document.querySelector('#product');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openWhatsApp = () => {
    const whatsappNumber = metadata?.whatsapp_number || '8801570220335';
    window.open(`https://wa.me/${whatsappNumber}?text=হ্যালো! হিজাব সম্পর্কে জানতে চাই।`, '_blank');
  };

  // Default values
  const title = section?.title || '✨ পর্দা, আরাম ও স্টাইল—';
  const subtitle = section?.subtitle || 'সব একসাথে';
  const description = section?.content_text || 'সফট ফেব্রিক, নিখুঁত ফিট আর পছন্দের কালারে এমন হিজাব যা আপনার দৈনন্দিন জীবনের সাথে মানানসই।';
  const heroImage = section?.image_url || defaultHeroImage;
  const badgeText = metadata?.badge_text || 'নতুন কালেকশন এসে গেছে!';
  const trustBadges = metadata?.trust_badges || [
    { icon: '🚚', text: 'সারাদেশে ডেলিভারি' },
    { icon: '💯', text: 'মানের গ্যারান্টি' },
  ];
  const floatingTags = metadata?.floating_tags || [
    { text: '💚 ১০০% কটন', position: 'top-right' },
    { text: '৳৮৫০ থেকে শুরু', position: 'bottom-left' },
  ];

  if (isLoading) {
    return (
      <section id="hero" className="min-h-screen bg-hero-gradient flex items-center justify-center pt-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </section>
    );
  }

  return (
    <section id="hero" className="min-h-screen bg-hero-gradient flex items-center pt-16">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          {/* Content */}
          <div className="text-center md:text-left order-2 md:order-1 animate-fade-up">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">{badgeText}</span>
            </div>
            
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.15] mb-6">
              {title}
              <span className="text-gradient block mt-2">{subtitle}</span>
            </h1>
            
            <p className="text-base md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-lg mx-auto md:mx-0">
              {description}
            </p>

            {metadata?.youtube_url && (
              <div className="mb-8 w-full max-w-lg mx-auto md:mx-0 aspect-video rounded-2xl overflow-hidden shadow-2xl ring-1 ring-primary/10">
                <iframe
                  width="100%"
                  height="100%"
                  src={metadata.youtube_url.includes('youtube.com/embed/') 
                    ? metadata.youtube_url 
                    : `https://www.youtube.com/embed/${metadata.youtube_url.split('v=')[1]?.split('&')[0] || metadata.youtube_url.split('youtu.be/')[1]?.split('?')[0] || metadata.youtube_url}`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Button 
                variant="hero" 
                size="xl" 
                className="gap-2 w-full sm:w-auto"
                onClick={scrollToProduct}
              >
                <ShoppingBag className="w-5 h-5" />
                এখনই অর্ডার করুন
              </Button>
              
              <Button 
                variant="whatsapp" 
                size="xl" 
                className="gap-2 w-full sm:w-auto"
                onClick={openWhatsApp}
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp-এ কথা বলুন
              </Button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-4 md:gap-6 mt-8 justify-center md:justify-start text-xs md:text-sm text-muted-foreground font-medium">
              {trustBadges.map((badge, index) => (
                <div key={index} className="flex items-center gap-2 bg-secondary/20 px-3 py-1.5 rounded-full">
                  <span className="text-xl md:text-2xl">{badge.icon}</span>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div className="order-1 md:order-2 flex justify-center mt-4 md:mt-0">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-[2rem] blur-3xl transform scale-110"></div>
              <div className="relative bg-card rounded-[2rem] p-2.5 md:p-3 shadow-card transition-transform duration-500 hover:scale-[1.02]">
                <div className="w-[240px] h-[300px] sm:w-64 sm:h-80 md:w-80 md:h-[420px] rounded-2xl overflow-hidden">
                  <img 
                    src={heroImage} 
                    alt="প্রিমিয়াম হিজাব" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              
              {/* Floating elements - Hidden on very small screens to avoid clutter */}
              {floatingTags.map((tag, index) => (
                <div 
                  key={index}
                  className={`absolute ${
                    tag.position === 'top-right' 
                      ? '-top-4 -right-2 sm:-right-4 bg-secondary text-secondary-foreground animate-bounce-subtle' 
                      : '-bottom-4 -left-2 sm:-left-4 bg-primary text-primary-foreground'
                  } px-3 py-1.5 rounded-full text-[10px] sm:text-xs md:text-sm font-semibold shadow-soft whitespace-nowrap z-10`}
                >
                  {tag.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
