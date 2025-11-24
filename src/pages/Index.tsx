import { Navigation } from "@/components/Navigation";
import { ProductCarousel } from "@/components/ProductCarousel";
import { Hero2 } from "@/components/Hero2";
import { CategoryCard } from "@/components/CategoryCard";
import { ProductCard } from "@/components/ProductCard";
import { Footer } from "@/components/Footer";
import bedroomImage from "@/assets/bedroom-collection.jpg";
import diningImage from "@/assets/dining-collection.jpg";
import sofaImage from "@/assets/sofa-product.jpg";
import { NewArrivalsCarousel } from "@/components/NewArrivalsCarousel";
import { SalesCarousel } from "@/components/SalesCarousel";
import { PopularSection } from "@/components/PopularSection";
import { Hero3 } from "@/components/Hero3";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <SalesCarousel />
      <ProductCarousel />
      <Hero2 />
      <NewArrivalsCarousel />
      <PopularSection />
      <Hero3 />
      {/* Categories Section */}
      {/* <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Explore Our Collections
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover furniture that perfectly combines style, comfort, and functionality
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <CategoryCard
            title="Bedroom"
            description="Create your dream bedroom with our elegant furniture sets"
            image={bedroomImage}
          />
          <CategoryCard
            title="Dining Room"
            description="Gather around beautiful dining tables designed for memorable moments"
            image={diningImage}
          />
          <CategoryCard
            title="Living Room"
            description="Sophisticated sofas and seating for ultimate relaxation"
            image={sofaImage}
          />
        </div>
      </section> */}

      {/* Deals Section */}
      {/* <section className="bg-secondary/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-block px-4 py-2 bg-accent text-accent-foreground rounded-full text-sm font-semibold mb-4">
              LIMITED TIME OFFER
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Deal of the Month
            </h2>
            <p className="text-lg text-muted-foreground">
              Exclusive discounts on selected items
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <ProductCard
              name="Luxe Leather Sofa"
              price="32,999 TMT"
              originalPrice="42,999 TMT"
              image={sofaImage}
              badge="25% OFF"
            />
            <ProductCard
              name="Modern Bedroom Set"
              price="45,999 TMT"
              originalPrice="59,999 TMT"
              image={bedroomImage}
              badge="BESTSELLER"
            />
            <ProductCard
              name="Elegant Dining Set"
              price="28,999 TMT"
              originalPrice="36,999 TMT"
              image={diningImage}
              badge="NEW"
            />
            <ProductCard
              name="Premium Sofa Set"
              price="38,999 TMT"
              originalPrice="48,999 TMT"
              image={sofaImage}
              badge="20% OFF"
            />
          </div>
        </div>
      </section> */}

      {/* Features Section */}
      {/* <section className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground">Premium Quality</h3>
            <p className="text-muted-foreground">Handcrafted with the finest materials</p>
          </div>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground">Flexible Payment</h3>
            <p className="text-muted-foreground">Interest-free installment options available</p>
          </div>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground">Free Delivery</h3>
            <p className="text-muted-foreground">Professional assembly and setup included</p>
          </div>
        </div>
      </section> */}

      <Footer />
    </div>
  );
};

export default Index;
