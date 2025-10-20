import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import heroImage from "@/assets/hero-living-room.jpg";

export const Hero = () => {
  return (
    <section className="relative h-[600px] md:h-[700px] w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0" style={{ background: 'var(--gradient-hero)' }} />
      </div>

      <div className="relative h-full container mx-auto px-4 flex items-center">
        <div className="max-w-2xl space-y-6 animate-fade-in">
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-tight">
            Modern Living Spaces
          </h2>
          <p className="text-xl md:text-2xl text-primary-foreground/90">
            Transform your home with our exclusive collection of contemporary furniture
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button size="lg" variant="secondary" className="group">
              Shop Collection
              <ChevronRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
              View Deals
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
