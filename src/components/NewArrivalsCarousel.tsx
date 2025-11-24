import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { LazyImage } from "./LazyImage";

// Import carousel images
import carousel1 from "@/assets/carousel2/1.webp";
import carousel2 from "@/assets/carousel2/2.webp";
import carousel3 from "@/assets/carousel2/3.webp";
import carousel4 from "@/assets/carousel2/4.webp";

// Sample data for the carousel items
const carouselItems = [
  {
    id: 1,
    image: carousel1,
    title: "Modern Living Collection",
    description: "Contemporary furniture pieces for your living space"
  },
  {
    id: 2,
    image: carousel2,
    title: "Elegant Dining Sets",
    description: "Sophisticated dining solutions for every home"
  },
  {
    id: 3,
    image: carousel3,
    title: "Luxury Bedroom Suite",
    description: "Premium bedroom furniture for ultimate comfort"
  },
  {
    id: 4,
    image: carousel4,
    title: "Office Workspace",
    description: "Professional office furniture for productivity"
  }
];

export const NewArrivalsCarousel = () => {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance carousel every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselItems.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
  };

  const currentItem = carouselItems[currentSlide];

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
              {carouselItems.map((item) => (
                <div key={item.id} className="w-full flex-shrink-0">
                  <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-8">
                    {/* Image - 70% width on desktop */}
                    <div className="w-full lg:w-[70%]">
                      <LazyImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-[300px] sm:h-[400px] lg:h-[500px] object-cover rounded-lg lg:rounded-l-lg"
                        loading="eager"
                      />
                    </div>
                    
                    {/* Text Content - 30% width on desktop */}
                    <div className="w-full lg:w-[30%] flex flex-col justify-center space-y-4 lg:space-y-6 px-4 lg:px-0">
                      <div className="text-xs sm:text-sm font-medium text-[rgb(84,29,122)] uppercase tracking-wide">
                        2025 New Arrivals
                      </div>
                      <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
                        Dogtas
                      </div>
                      <div className="text-lg sm:text-xl lg:text-2xl font-semibold text-foreground">
                        {t(item.title)}
                      </div>
                      <div className="text-sm sm:text-base text-muted-foreground">
                        {t(item.description)}
                      </div>
                      
                      {/* Bordered div with arrow */}
                      <a href="/categories" className="border border-[rgb(84,29,122)] rounded-lg p-3 sm:p-4 hover:bg-[rgb(84,29,122)] hover:text-white transition-colors duration-300 cursor-pointer group">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm sm:text-base">{t("See Categories")}</span>
                          <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 group-hover:translate-x-1 transition-transform duration-300" />
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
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
        </div>

        {/* Slide Indicators */}
        <div className="flex justify-center mt-8 space-x-2">
          {carouselItems.map((_, index) => (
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