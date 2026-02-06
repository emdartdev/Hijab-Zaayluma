import { XCircle, Loader2 } from 'lucide-react';
import { useContentSection, getMetadata, ProblemMetadata, Problem } from '@/hooks/useContent';

const defaultProblems: Problem[] = [
  {
    icon: '📏',
    text: 'সাইজ ঠিকমতো হয় না',
  },
  {
    icon: '🎨',
    text: 'কালার পছন্দমতো পাওয়া যায় না',
  },
  {
    icon: '🥵',
    text: 'অনেক হিজাব গরম ও অস্বস্তিকর',
  },
  {
    icon: '📸',
    text: 'ছবি আর বাস্তবের মধ্যে পার্থক্য',
  },
];

const ProblemSection = () => {
  const { data: section, isLoading } = useContentSection('problem');
  const metadata = getMetadata<ProblemMetadata>(section);
  
  const title = section?.title || 'হিজাব কিনতে গিয়ে যেসব সমস্যায় পড়েন—';
  const subtitle = section?.content_text || 'আমরা জানি এই সমস্যাগুলো কতটা হতাশাজনক';
  const problems = metadata?.problems || defaultProblems;

  if (isLoading) {
    return (
      <section id="problem" className="py-16 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  return (
    <section id="problem" className="py-16 md:py-24 bg-muted/50">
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
          {problems.map((problem, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-6 shadow-card border border-border/50 hover:border-destructive/30 transition-all duration-300 group"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-2xl">{problem.icon}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <XCircle className="w-4 h-4 text-destructive" />
                  </div>
                  <p className="text-foreground font-medium">{problem.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
