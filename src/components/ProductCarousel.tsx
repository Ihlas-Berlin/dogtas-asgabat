import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { LazyImage } from "./LazyImage";
import { apiStore, Product, Category, getTranslatedName } from "@/lib/apiStore";
import { useNavigate } from "react-router-dom";

export const ProductCarousel = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState<{ [key: string]: number }>({});
  const [autoSlideDisabled, setAutoSlideDisabled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const itemsPerSlide = 3;
  const totalSlides = Math.ceil(products.length / itemsPerSlide);

  // Load one product from each category
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const [categoriesData, allProducts] = await Promise.all([
          apiStore.getCategories(),
          apiStore.getAllProducts()
        ]);
        
        const activeCategories = categoriesData.filter(c => c.isActive);
        const featuredProducts: Product[] = [];
        
        // Get one product from each category
        for (const category of activeCategories) {
          const categoryProducts = allProducts.filter(
            p => p.categoryId === category.id && p.isActive && p.images && p.images.length > 0
          );
          
          if (categoryProducts.length > 0) {
            // Take the first product from this category
            featuredProducts.push(categoryProducts[0]);
          }
        }
        
        setProducts(featuredProducts);
        
        // Initialize image indices
        const initialImageIndex: { [key: string]: number } = {};
        featuredProducts.forEach(product => {
          initialImageIndex[product.id] = 0;
        });
        setCurrentImageIndex(initialImageIndex);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    
    loadProducts();
  }, []);

  // Auto-sliding functionality
  useEffect(() => {
    if (products.length === 0) return;

    // Auto-slide main carousel every 5 seconds (paused on hover)
    const mainCarouselInterval = setInterval(() => {
      if (!autoSlideDisabled && !isHovered && totalSlides > 0) {
        setCurrentSlide((prev) => (prev + 1) % totalSlides);
      }
    }, 5000);

    // Auto-slide individual product images every 3 seconds (paused on hover)
    const productImageIntervals: NodeJS.Timeout[] = [];
    products.forEach(product => {
      if (product.images && product.images.length > 1) {
        const interval = setInterval(() => {
          if (!autoSlideDisabled && !isHovered) {
            setCurrentImageIndex(prev => ({
              ...prev,
              [product.id]: ((prev[product.id] || 0) + 1) % product.images.length
            }));
          }
        }, 3000);
        productImageIntervals.push(interval);
      }
    });

    // Cleanup function to clear all intervals
    return () => {
      clearInterval(mainCarouselInterval);
      productImageIntervals.forEach(interval => clearInterval(interval));
    };
  }, [autoSlideDisabled, isHovered, totalSlides, products]);

  const nextSlide = () => {
    // Manual slide navigation only - no auto-sliding
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    // Manual slide navigation only - no auto-sliding
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const nextImage = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    const product = products.find(p => p.id === productId);
    if (product && product.images && product.images.length > 1) {
      setCurrentImageIndex(prev => ({
        ...prev,
        [productId]: ((prev[productId] || 0) + 1) % product.images.length
      }));
    }
  };

  const prevImage = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    const product = products.find(p => p.id === productId);
    if (product && product.images && product.images.length > 1) {
      setCurrentImageIndex(prev => ({
        ...prev,
        [productId]: ((prev[productId] || 0) - 1 + product.images.length) % product.images.length
      }));
    }
  };

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  const getCurrentSlideProducts = () => {
    const startIndex = currentSlide * itemsPerSlide;
    return products.slice(startIndex, startIndex + itemsPerSlide);
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('Featured Products')}
            </h2>
            <p className="text-lg text-muted-foreground">
              {t('Discover our latest furniture collections')}
            </p>
          </div>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(84,29,122)] mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('Loading...')}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t('Featured Products')}
          </h2>
          <p className="text-lg text-muted-foreground">
            {t('Discover our latest furniture collections')}
          </p>
        </div>

        <div 
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Carousel Container */}
          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {Array.from({ length: totalSlides }).map((_, slideIndex) => (
                <div key={slideIndex} className="w-full flex-shrink-0">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {getCurrentSlideProducts().map((product) => {
                      const productImages = product.images || [];
                      const currentImgIndex = currentImageIndex[product.id] || 0;
                      const currentImage = productImages[currentImgIndex] || productImages[0] || '';
                      
                      return (
                        <Card 
                          key={product.id} 
                          className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer" 
                          onClick={() => handleProductClick(product.id)}
                        >
                          <CardContent className="p-0">
                            {/* Image Container */}
                            <div className="relative h-64 overflow-hidden">
                              {currentImage && (
                                <LazyImage
                                  src={currentImage}
                                  alt={getTranslatedName(product, language)}
                                  className="w-full h-full object-cover"
                                />
                              )}
                              
                              {/* Image Navigation - only show if multiple images */}
                              {productImages.length > 1 && (
                                <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-300 flex items-center justify-between px-2">
                                  <button
                                    className="opacity-0 hover:opacity-100 transition-opacity duration-300 bg-transparent border-none p-2 rounded-full hover:bg-white/20"
                                    onClick={(e) => prevImage(product.id, e)}
                                  >
                                    <ChevronLeft className="h-6 w-6 text-white drop-shadow-lg" />
                                  </button>
                                  <button
                                    className="opacity-0 hover:opacity-100 transition-opacity duration-300 bg-transparent border-none p-2 rounded-full hover:bg-white/20"
                                    onClick={(e) => nextImage(product.id, e)}
                                  >
                                    <ChevronRight className="h-6 w-6 text-white drop-shadow-lg" />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Product Info */}
                            <div className="p-4">
                              <h3 className="text-lg font-semibold text-foreground mb-2">
                                {getTranslatedName(product, language)}
                              </h3>
                              
                              {/* Image Indicators - only show if multiple images */}
                              {productImages.length > 1 && (
                                <div className="flex justify-center space-x-1">
                                  {productImages.map((_, imageIndex) => (
                                    <button
                                      key={imageIndex}
                                      className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                                        currentImgIndex === imageIndex
                                          ? 'bg-[rgb(84,29,122)]'
                                          : 'bg-gray-300'
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCurrentImageIndex(prev => ({
                                          ...prev,
                                          [product.id]: imageIndex
                                        }));
                                      }}
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons - Hidden on mobile */}
          <Button
            variant="outline"
            size="icon"
            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 bg-white shadow-lg hover:shadow-xl"
            onClick={prevSlide}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 bg-white shadow-lg hover:shadow-xl"
            onClick={nextSlide}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Slide Indicators */}
        <div className="flex justify-center mt-8 space-x-2">
          {Array.from({ length: totalSlides }).map((_, index) => (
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
      </div>
    </section>
  );
};