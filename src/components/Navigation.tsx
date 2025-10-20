import { Menu, Search, ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-2xl font-bold tracking-tight text-primary">DOĞTAŞ</h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-foreground hover:text-accent transition-colors">
              Living Room
            </a>
            <a href="#" className="text-foreground hover:text-accent transition-colors">
              Bedroom
            </a>
            <a href="#" className="text-foreground hover:text-accent transition-colors">
              Dining Room
            </a>
            <a href="#" className="text-foreground hover:text-accent transition-colors">
              Deals
            </a>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-2 border-t border-border">
            <a href="#" className="block py-2 text-foreground hover:text-accent transition-colors">
              Living Room
            </a>
            <a href="#" className="block py-2 text-foreground hover:text-accent transition-colors">
              Bedroom
            </a>
            <a href="#" className="block py-2 text-foreground hover:text-accent transition-colors">
              Dining Room
            </a>
            <a href="#" className="block py-2 text-foreground hover:text-accent transition-colors">
              Deals
            </a>
          </div>
        )}
      </div>
    </nav>
  );
};
