import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselDots } from "@/components/ui/carousel";
import { useProducts } from "@/hooks/useProducts";
import { Loader2 } from "lucide-react";
import * as React from "react";

const ColorSlider = () => {
  const { data: products, isLoading } = useProducts();

  // Extract all unique color-image pairs from active products
  const collections = React.useMemo(() => {
    if (!products) return [];
    
    const colorsMap = new Map();
    
    products.forEach(product => {
      product.colors.forEach(color => {
        if (color.image_url) {
          // Use color name as key to show unique variations
          const key = `${color.color_name}-${color.image_url}`;
          if (!colorsMap.has(key)) {
            colorsMap.set(key, {
              name: color.color_name,
              image: color.image_url,
              productName: product.name
            });
          }
        }
      });
    });
    
    return Array.from(colorsMap.values());
  }, [products]);

  if (isLoading) {
    return (
      <div className="py-16 flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (collections.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-background overflow-hidden font-bengali">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-up">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            আমাদের কালার কালেকশন
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            আপনার পছন্দের কালারে বেছে নিন সেরা মানের হিজাব
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: collections.length > 4,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {collections.map((item, index) => (
                <CarouselItem key={index} className="pl-2 md:pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4">
                  <div className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-muted shadow-lg transition-all duration-500 hover:shadow-2xl hover:-translate-y-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <p className="text-white text-center font-bold text-lg">
                        {item.name}
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            
            <div className="flex flex-col items-center mt-8 gap-4">
              <CarouselDots />
              <div className="flex gap-4">
                <CarouselPrevious className="static translate-y-0 bg-background border-primary/20 text-primary hover:bg-primary hover:text-white h-10 w-10 shadow-md" />
                <CarouselNext className="static translate-y-0 bg-background border-primary/20 text-primary hover:bg-primary hover:text-white h-10 w-10 shadow-md" />
              </div>
            </div>
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default ColorSlider;
