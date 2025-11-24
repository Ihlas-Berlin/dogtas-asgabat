import { Instagram, Phone, Mail, Plus, Minus } from "lucide-react";
import catalogueImage from "@/assets/footer-catalogue.jpg";
import doganlarLogo from "@/assets/doganlar-holding.png";
import logo from "@/assets/logo.webp";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiStore, Category, Subcategory, getTranslatedName } from "@/lib/apiStore";

export const Footer = () => {
  const { t, language } = useLanguage();
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategoriesByCategory, setSubcategoriesByCategory] = useState<Record<string, Subcategory[]>>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const [categoriesData, subcategoriesData] = await Promise.all([
          apiStore.getCategories(),
          apiStore.getSubcategories()
        ]);
        const activeCategories = categoriesData.filter(c => c.isActive);
        setCategories(activeCategories);
        
        // Group subcategories by category
        const subcategoriesMap: Record<string, Subcategory[]> = {};
        for (const category of activeCategories) {
          try {
            const subcategories = await apiStore.getSubcategoriesByCategory(category.id);
            const activeSubcategories = subcategories.filter(sub => sub.isActive);
            subcategoriesMap[category.id] = activeSubcategories;
          } catch (error) {
            subcategoriesMap[category.id] = [];
          }
        }
        setSubcategoriesByCategory(subcategoriesMap);
      } catch (error) {
      }
    };
    
    loadData();
  }, []);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  return (
    <footer className="bg-[#fbfbfb] text-foreground mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:order-1">
          {/* Right Part - 2 columns (shown first on mobile) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:order-2">
            {/* Left Column */}
            <div className="space-y-8">
              {/* 2025 Catalogs */}
              {/* <div className="space-y-3">
                <h4 className="font-semibold text-lg text-foreground">{t('2025 Catalogs')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('Discover our latest furniture collections and design inspirations.')}
                </p>
                <a href="/categories">
                  <img 
                    src={catalogueImage} 
                    alt="2025 Catalog" 
                    className="w-full h-32 object-cover rounded-md hover:opacity-90 transition-opacity duration-200 cursor-pointer"
                  />
                </a>
              </div> */}

              {/* Contact Center */}
          <div className="space-y-4">
                <h4 className="font-semibold text-lg text-foreground">{t('Contact Center')}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('Get in touch with our customer service team for any questions.')}
                </p>
                <div className="space-y-3">
                  <a href="tel:754113" className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-[rgb(84,29,122)] hover:shadow-md transition-all duration-200">
                    <Phone className="h-5 w-5 text-[rgb(84,29,122)]" />
                    <span className="text-base font-medium text-foreground">75-41-13</span>
                  </a>
                  <a href="tel:754277" className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-[rgb(84,29,122)] hover:shadow-md transition-all duration-200">
                    <Phone className="h-5 w-5 text-[rgb(84,29,122)]" />
                    <span className="text-base font-medium text-foreground">75-42-77</span>
                  </a>
                  <a href="mailto:info@dogtas.com" className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-[rgb(84,29,122)] hover:shadow-md transition-all duration-200">
                    <Mail className="h-5 w-5 text-[rgb(84,29,122)]" />
                    <span className="text-base font-medium text-foreground">info@dogtas.com</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column - Social Media Box */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h4 className="font-semibold text-lg text-foreground mb-3">{t('Social Media')}</h4>
              <p className="text-sm text-muted-foreground mb-4">
                {t('Follow us for the latest updates, design tips, and exclusive offers.')}
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="https://www.tiktok.com/@dogtasasgabat" className="flex items-center justify-center w-10 h-10 bg-pink-600 text-white rounded-full hover:bg-pink-700 transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="https://www.instagram.com/dogtasasgabat" className="flex items-center justify-center w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 transition-colors">
                  {/* TikTok icon - using a simple SVG since lucide-react doesn't have it */}
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Left Part - Dynamic Categories (shown second on mobile) */}
          <div className="lg:order-1">
            {/* Dynamic Categories Grid - Flexible layout for future categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((category) => {
                const categorySubcategories = subcategoriesByCategory[category.id] || [];
                const sectionId = `category-${category.id}`;
                return (
                  <div key={category.id} className="space-y-3">
                    <button 
                      onClick={() => toggleSection(sectionId)}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <a href={`/category/${category.id}`} className="font-semibold text-lg text-foreground hover:text-[rgb(84,29,122)] transition-colors whitespace-nowrap">
                        {getTranslatedName(category, language)}
                      </a>
                      <span className="md:hidden">
                        {expandedSections[sectionId] ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                    <ul className={`space-y-2 text-sm text-muted-foreground ${expandedSections[sectionId] ? 'block' : 'hidden md:block'}`}>
                      {categorySubcategories.slice(0, 4).map((subcategory) => (
                        <li key={subcategory.id}>
                          <a href={`/categories?subcategory=${subcategory.id}`} className="hover:text-[rgb(84,29,122)] transition-colors">
                            {getTranslatedName(subcategory, language)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Mobile: Logos Row */}
            <div className="flex items-center justify-center gap-8 md:hidden">
              {/* Left Logo */}
              <div className="flex-shrink-0">
                <a 
                  href="https://pikir.biz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <img 
                    src={doganlarLogo} 
                    alt="Doganlar Holding" 
                    className="h-8 w-auto object-contain hover:opacity-80 transition-opacity"
                  />
                </a>
              </div>

              {/* Right Logo */}
              <div className="flex-shrink-0">
                <img 
                  src={logo} 
                  alt="Doğtaş Logo" 
                  className="h-8 w-auto object-contain"
                />
              </div>
            </div>

            {/* Desktop: Left side - Doganlar Logo */}
            <div className="hidden md:flex items-center">
              <div className="flex-shrink-0">
                <a 
                  href="https://pikir.biz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <img 
                    src={doganlarLogo} 
                    alt="Doganlar Holding" 
                    className="h-8 w-auto object-contain hover:opacity-80 transition-opacity"
                  />
                </a>
              </div>
            </div>

            {/* Copyright Text - Center on mobile, left on desktop */}
            <div className="text-center md:text-left text-sm text-muted-foreground">
              <p>&copy; 2025 Doğtaş. {t('All rights reserved')}.</p>
            </div>

            {/* Desktop: Right side - Doğtaş Logo */}
            <div className="hidden md:flex items-center">
              <div className="flex-shrink-0">
                <img 
                  src={logo} 
                  alt="Doğtaş Logo" 
                  className="h-8 w-auto object-contain"
                />
              </div>
            </div>

            {/* Mobile: Copyright Text Row */}
            {/* <div className="text-center md:hidden text-sm text-muted-foreground">
              <p>&copy; 2025 Doğtaş. All rights reserved.</p>
            </div> */}
          </div>
        </div>
      </div>
    </footer>
  );
};
