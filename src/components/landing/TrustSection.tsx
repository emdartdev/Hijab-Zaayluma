import { Star, Loader2 } from 'lucide-react';
import { useContentSection, getMetadata, TrustMetadata, Testimonial, Stat } from '@/hooks/useContent';

const defaultTestimonials: Testimonial[] = [
  {
    name: 'ফাতিমা আক্তার',
    review: 'সাইজ একদম পারফেক্ট! আগে অনলাইন থেকে কিনতে ভয় পেতাম, কিন্তু এখন এই শপ থেকেই কিনি।',
    rating: 5,
    avatar: '👩',
  },
  {
    name: 'মারিয়াম খান',
    review: 'কালার আর ফেব্রিক খুব ভালো। গরমেও কোনো সমস্যা হয় না। অনেক কমফোর্টেবল।',
    rating: 5,
    avatar: '👩‍🦱',
  },
  {
    name: 'সাদিয়া রহমান',
    review: 'ডেলিভারি অনেক দ্রুত হয়েছে। প্যাকেজিংও সুন্দর ছিল। আবার অর্ডার করব ইনশাআল্লাহ।',
    rating: 5,
    avatar: '👩‍🦳',
  },
];

const defaultStats: Stat[] = [
  { value: '৫০০০+', label: 'সন্তুষ্ট কাস্টমার' },
  { value: '১২+', label: 'কালার অপশন' },
  { value: '৪.৯', label: 'গড় রেটিং' },
  { value: '৬৪', label: 'জেলায় ডেলিভারি' },
];

const TrustSection = () => {
  const { data: section, isLoading } = useContentSection('trust');
  const metadata = getMetadata<TrustMetadata>(section);
  
  const title = section?.title || 'নারীদের বিশ্বস্ত পছন্দ 💚';
  const subtitle = section?.content_text || 'হাজারো সন্তুষ্ট কাস্টমারদের মতামত';
  const testimonials = metadata?.testimonials || defaultTestimonials;
  const stats = metadata?.stats || defaultStats;

  if (isLoading) {
    return (
      <section id="trust" className="py-16 md:py-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  return (
    <section id="trust" className="py-16 md:py-24 bg-gradient-to-b from-muted/30 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            {title}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-6 shadow-card border border-border/50 hover:shadow-soft transition-all duration-300"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              
              <p className="text-foreground mb-6 leading-relaxed">
                "{testimonial.review}"
              </p>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">
                  {testimonial.avatar}
                </div>
                <span className="font-medium text-foreground">{testimonial.name}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-muted-foreground text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
