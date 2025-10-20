import { Card } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

interface CategoryCardProps {
  title: string;
  image: string;
  description: string;
}

export const CategoryCard = ({ title, image, description }: CategoryCardProps) => {
  return (
    <Card className="group relative overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-[var(--shadow-hover)] border-0">
      <div className="aspect-square overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: 'var(--gradient-card)' }}
        />
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-primary/90 to-transparent text-primary-foreground transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
        <h3 className="text-2xl font-bold mb-2">{title}</h3>
        <p className="text-sm text-primary-foreground/80 mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
          {description}
        </p>
        <div className="flex items-center text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-150">
          Explore Collection
          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </Card>
  );
};
