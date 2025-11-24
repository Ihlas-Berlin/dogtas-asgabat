import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LazyImage } from "./LazyImage";

interface ProductCardProps {
  name: string;
  price: string;
  originalPrice?: string;
  image: string;
  badge?: string;
}

export const ProductCard = ({ name, price, originalPrice, image, badge }: ProductCardProps) => {
  return (
    <Card className="group overflow-hidden transition-all duration-500 hover:shadow-[var(--shadow-elegant)] border-0">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <LazyImage
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {badge && (
          <Badge className="absolute top-4 left-4 bg-accent text-accent-foreground">
            {badge}
          </Badge>
        )}
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button size="icon" variant="secondary" className="rounded-full shadow-lg">
            <Heart className="h-4 w-4" />
          </Button>
        </div>
        <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
          <Button className="w-full bg-primary/90 hover:bg-primary backdrop-blur-sm">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-lg text-foreground group-hover:text-accent transition-colors">
          {name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-primary">{price}</span>
          {originalPrice && (
            <span className="text-sm text-muted-foreground line-through">{originalPrice}</span>
          )}
        </div>
      </div>
    </Card>
  );
};
