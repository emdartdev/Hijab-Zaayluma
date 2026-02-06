import { CheckCircle2, Loader2 } from 'lucide-react';
import { useContentSection, getMetadata, SolutionMetadata, Solution } from '@/hooks/useContent';

const defaultSolutions: Solution[] = [
  {
    icon: '🎨',
    title: 'একাধিক কালার অপশন',
    description: 'আপনার পছন্দের রঙে পাবেন',
  },
  {
    icon: '📏',
    title: 'ছোট, মাঝারি ও লম্বা—পছন্দের সাইজ',
    description: 'সঠিক ফিট নিশ্চিত',
  },
  {
    icon: '🌿',
    title: 'হালকা ও ব্রিদেবল ফেব্রিক',
    description: 'সারাদিন কমফোর্ট',
  },
  {
    icon: '🧕',
    title: 'সহজে সেট হয়, সারাদিন কমফোর্ট',
    description: 'ঝামেলামুক্ত পরিধান',
  },
];

const SolutionSection = () => {
  const { data: section, isLoading } = useContentSection('solution');
  const metadata = getMetadata<SolutionMetadata>(section);
  
  const title = section?.title || 'আমাদের হিজাব কেন আলাদা?';
  const subtitle = section?.content_text || 'আমরা প্রতিটি সমস্যার সমাধান নিয়ে এসেছি';
  const solutions = metadata?.solutions || defaultSolutions;

  if (isLoading) {
    return (
      <section id="solution" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  return (
    <section id="solution" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            {title}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {solutions.map((solution, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-card to-muted/30 rounded-2xl p-6 shadow-card border border-border/50 hover:border-primary/30 hover:shadow-soft transition-all duration-300 group"
            >
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                  <span className="text-3xl">{solution.icon}</span>
                </div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-trust" />
                  <h3 className="text-foreground font-semibold">{solution.title}</h3>
                </div>
                <p className="text-muted-foreground text-sm">{solution.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
