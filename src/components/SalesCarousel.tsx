import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { LazyImage } from "./LazyImage";
import { apiStore, Product, Sale, getTranslatedName, getTranslatedDescription } from "@/lib/apiStore";
import { Link } from "react-router-dom";

export const SalesCarousel = () => {
  const { t, language } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sales, setSales] = useState<Sale[]>([]);
  const [saleProducts, setSaleProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSales = async () => {
      try {
        const salesData = await apiStore.getSales();
        const activeSales = salesData.filter(s => s.isActive);
        setSales(activeSales);
        
        if (activeSales.length > 0) {
          // Get all products from the first active sale (or combine all active sales)
          const allProductIds = activeSales.flatMap(sale => sale.productIds || []);
          const productsData = await apiStore.getAllProducts();
          const products = productsData.filter(p => 
            allProductIds.includes(p.id) && 
            p.isActive && 
            p.hasDiscount && 
            p.discountPercent
          );
          setSaleProducts(products);
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    
    loadSales();
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    if (saleProducts.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % saleProducts.length);
    }, 3000);
    
    return () => clearInterval(interval);
  }, [saleProducts.length]);

  if (loading) {
    return null;
  }

  if (saleProducts.length === 0) {
    return null;
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % saleProducts.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + saleProducts.length) % saleProducts.length);
  };

  const currentProduct = saleProducts[currentSlide];
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) + ' TMT';
  };

  const discountedPrice = currentProduct.discountPercent 
    ? Math.round(currentProduct.price * (1 - currentProduct.discountPercent / 100))
    : currentProduct.price;

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="relative">
          {/* Carousel Container */}
          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {saleProducts.map((product) => {
                const productOriginalPrice = product.discountPercent 
                  ? Math.round(product.price / (1 - product.discountPercent / 100))
                  : product.price;
                
                return (
                  <div key={product.id} className="w-full flex-shrink-0">
                    <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-8">
                      {/* Image - 70% width on desktop */}
                      <div className="w-full lg:w-[70%] relative">
                        <LazyImage
                          src={product.image}
                          alt={getTranslatedName(product, language)}
                          className="w-full h-[300px] sm:h-[400px] lg:h-[500px] object-cover rounded-lg lg:rounded-l-lg"
                          loading="eager"
                        />
                        {product.discountPercent && (
                          <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-lg">
                            {product.discountPercent}% OFF
                          </div>
                        )}
                      </div>
                      
                      {/* Text Content - 30% width on desktop */}
                      <div className="w-full lg:w-[30%] flex flex-col justify-center space-y-4 lg:space-y-6 px-4 lg:px-0">
                        <div className="text-xs sm:text-sm font-medium text-[rgb(84,29,122)] uppercase tracking-wide">
                          {t('Sale Items')}
                        </div>
                        <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
                          Dogtas
                        </div>
                        <div className="text-lg sm:text-xl lg:text-2xl font-semibold text-foreground">
                          {getTranslatedName(product, language)}
                        </div>
                        <div className="text-sm sm:text-base text-muted-foreground line-clamp-3">
                          {getTranslatedDescription(product, language)}
                        </div>
                        
                        {/* Price */}
                        <div className="flex items-center gap-3">
                          {product.discountPercent ? (
                            <>
                              <span className="text-2xl sm:text-3xl font-bold text-[rgb(84,29,122)]">
                                {formatPrice(product.price)}
                              </span>
                              <span className="text-lg sm:text-xl text-gray-400 line-through">
                                {formatPrice(productOriginalPrice)}
                              </span>
                            </>
                          ) : (
                            <span className="text-2xl sm:text-3xl font-bold text-[rgb(84,29,122)]">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>
                        
                        {/* Bordered div with arrow */}
                        <Link 
                          to={`/product/${product.id}`} 
                          className="border border-[rgb(84,29,122)] rounded-lg p-3 sm:p-4 hover:bg-[rgb(84,29,122)] hover:text-white transition-colors duration-300 cursor-pointer group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm sm:text-base">{t("View Details")}</span>
                            <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 group-hover:translate-x-1 transition-transform duration-300" />
                          </div>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons */}
          {saleProducts.length > 1 && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-transparent border-transparent shadow-none hover:bg-transparent hover:shadow-none opacity-50 hover:opacity-100 transition-opacity duration-300"
                onClick={prevSlide}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-transparent border-transparent shadow-none hover:bg-transparent hover:shadow-none opacity-50 hover:opacity-100 transition-opacity duration-300"
                onClick={nextSlide}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        {/* Slide Indicators */}
        {saleProducts.length > 1 && (
          <div className="flex justify-center mt-8 space-x-2">
            {saleProducts.map((_, index) => (
              <button
                key={index}
                className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                  currentSlide === index
                    ? 'bg-[rgb(84,29,122)]'
                    : 'bg-gray-300'
                }`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

