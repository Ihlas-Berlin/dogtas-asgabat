import { MapPin, Search, X, Menu, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import logo from "@/assets/logo.webp";
import { useSearch } from "@/contexts/SearchContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { apiStore, Category, Subcategory, Product, Set, getTranslatedName } from "@/lib/apiStore";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCallButtonVisible, setIsCallButtonVisible] = useState(false);
  const [isStoresDialogOpen, setIsStoresDialogOpen] = useState(false);
  const [isCallDialogOpen, setIsCallDialogOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategoriesByCategory, setSubcategoriesByCategory] = useState<Record<string, Subcategory[]>>({});
  const [setsByCategory, setSetsByCategory] = useState<Record<string, Set[]>>({});
  const [productsBySubcategory, setProductsBySubcategory] = useState<Record<string, Product[]>>({});
  const [allSubcategories, setAllSubcategories] = useState<Subcategory[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [searchResults, setSearchResults] = useState<{
    categories: Category[];
    subcategories: Subcategory[];
    products: Product[];
  }>({ categories: [], subcategories: [], products: [] });
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { searchTerm, setSearchTerm, clearSearch } = useSearch();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  // Sync URL search parameter to search input when location changes (navigation)
  // This allows the search input to reflect the current URL, but doesn't interfere with user typing
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const urlSearchTerm = urlParams.get('search') || '';
    // Sync from URL to context when URL changes (navigation)
    // This won't interfere with user typing because location.search only changes on navigation, not on typing
    setSearchTerm(urlSearchTerm);
  }, [location.search, setSearchTerm]); // Only depend on location.search, which changes on navigation

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 4);
      setIsCallButtonVisible(window.scrollY > 300);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const [categoriesData, productsData, allSubcategoriesData] = await Promise.all([
          apiStore.getCategories(),
          apiStore.getAllProducts(),
          apiStore.getSubcategories()
        ]);
        const activeCategories = categoriesData.filter(c => c.isActive);
        const activeSubcategories = allSubcategoriesData.filter(s => s.isActive);
        const activeProducts = productsData.filter(p => p.isActive);
        
        setCategories(activeCategories);
        setAllSubcategories(activeSubcategories);
        setAllProducts(activeProducts);
        
        // Load subcategories and sets for each category
        const subcategoriesMap: Record<string, Subcategory[]> = {};
        const setsMap: Record<string, Set[]> = {};
        const productsMap: Record<string, Product[]> = {};
        
        for (const category of activeCategories) {
          try {
            const [subcategories, sets] = await Promise.all([
              apiStore.getSubcategoriesByCategory(category.id),
              apiStore.getSetsByCategory(category.id)
            ]);
            const activeSubcategories = subcategories.filter(sub => sub.isActive);
            const activeSets = sets.filter(s => s.isActive);
            subcategoriesMap[category.id] = activeSubcategories;
            setsMap[category.id] = activeSets;
            
            // Get products for each subcategory
            for (const subcategory of activeSubcategories) {
              const subcategoryProducts = activeProducts.filter(
                p => p.subcategoryId === subcategory.id
              );
              productsMap[subcategory.id] = subcategoryProducts;
            }
          } catch (error) {
            subcategoriesMap[category.id] = [];
            setsMap[category.id] = [];
          }
        }
        setSubcategoriesByCategory(subcategoriesMap);
        setSetsByCategory(setsMap);
        setProductsBySubcategory(productsMap);
      } catch (error) {
      }
    };
    
    loadCategories();
  }, []);

  // Search functionality
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults({ categories: [], subcategories: [], products: [] });
      setShowSearchResults(false);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    
    // Filter categories
    const matchedCategories = categories.filter(category => {
      const nameRu = (category.nameRu || '').toLowerCase();
      const nameTk = (category.nameTk || '').toLowerCase();
      return nameRu.includes(searchLower) || nameTk.includes(searchLower);
    });

    // Filter subcategories
    const matchedSubcategories = allSubcategories.filter(subcategory => {
      const nameRu = (subcategory.nameRu || '').toLowerCase();
      const nameTk = (subcategory.nameTk || '').toLowerCase();
      return nameRu.includes(searchLower) || nameTk.includes(searchLower);
    });

    // Filter products
    const matchedProducts = allProducts.filter(product => {
      const nameRu = (product.nameRu || '').toLowerCase();
      const nameTk = (product.nameTk || '').toLowerCase();
      const descRu = (product.descriptionRu || '').toLowerCase();
      const descTk = (product.descriptionTk || '').toLowerCase();
      return nameRu.includes(searchLower) || nameTk.includes(searchLower) ||
             descRu.includes(searchLower) || descTk.includes(searchLower);
    });

    setSearchResults({
      categories: matchedCategories.slice(0, 5),
      subcategories: matchedSubcategories.slice(0, 5),
      products: matchedProducts.slice(0, 5)
    });
    // Only show results if search input is focused
    if (isSearchFocused) {
      setShowSearchResults(true);
    }
  }, [searchTerm, categories, allSubcategories, allProducts, isSearchFocused]);

  const handleSearchToggle = () => {
    setIsSearchExpanded(!isSearchExpanded);
    if (isSearchExpanded) {
      clearSearch();
      setIsSearchFocused(false);
      setShowSearchResults(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Hide suggestions when submitting
      setShowSearchResults(false);
      setIsSearchFocused(false);
      // Navigate to categories page with search term as query parameter
      navigate(`/categories?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
    if (searchTerm.trim()) {
      setShowSearchResults(true);
    }
  };

  const handleSearchBlur = () => {
    // Delay hiding to allow click events on results to fire
    setTimeout(() => {
      setIsSearchFocused(false);
      setShowSearchResults(false);
    }, 200);
  };

  const handleSearchResultClick = (type: 'category' | 'subcategory' | 'product', id: string, categoryId?: string) => {
    setSearchTerm('');
    setShowSearchResults(false);
    setIsSearchFocused(false);
    if (type === 'category') {
      navigate(`/category/${id}`);
    } else if (type === 'subcategory') {
      navigate(`/categories?subcategory=${id}`);
    } else if (type === 'product') {
      navigate(`/product/${id}`);
    }
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const barHeightClass = isScrolled ? "h-20" : "h-24";

  return (
    <>
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        {/* Mobile Search Overlay */}
        {isSearchExpanded && (
          <div className="md:hidden fixed inset-0 bg-white z-50 flex items-center px-4">
            <form onSubmit={handleSearchSubmit} className="w-full flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder={t("Search products...")}
                  className="pl-10 pr-4"
                  autoFocus
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleSearchToggle}
                className="flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}

        <div className={`grid grid-cols-3 items-center ${barHeightClass} transition-all duration-300`}>
          {/* Left: Search only */}
          <div className="flex items-center">
            {/* Desktop Search */}
            <div className="hidden md:block relative w-full max-w-sm">
              <form onSubmit={handleSearchSubmit}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                <Input
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder={t("Search products...")}
                  className="pl-10"
                />
              </form>
              
              {/* Search Results Dropdown */}
              {showSearchResults && (searchResults.categories.length > 0 || searchResults.subcategories.length > 0 || searchResults.products.length > 0) && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-96 overflow-y-auto">
                  {/* Categories */}
                  {searchResults.categories.length > 0 && (
                    <div className="p-2">
                      <div className="text-xs font-semibold text-muted-foreground uppercase px-2 py-1">
                        {t('Categories')}
                      </div>
                      {searchResults.categories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => handleSearchResultClick('category', category.id)}
                          className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2"
                        >
                          <span className="text-sm text-foreground whitespace-nowrap">
                            {getTranslatedName(category, language)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Subcategories */}
                  {searchResults.subcategories.length > 0 && (
                    <div className="p-2 border-t border-gray-100">
                      <div className="text-xs font-semibold text-muted-foreground uppercase px-2 py-1">
                        {t('Subcategories')}
                      </div>
                      {searchResults.subcategories.map((subcategory) => (
                        <button
                          key={subcategory.id}
                          onClick={() => handleSearchResultClick('subcategory', subcategory.id)}
                          className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2"
                        >
                          <span className="text-sm text-foreground">
                            {getTranslatedName(subcategory, language)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Products */}
                  {searchResults.products.length > 0 && (
                    <div className="p-2 border-t border-gray-100">
                      <div className="text-xs font-semibold text-muted-foreground uppercase px-2 py-1">
                        {t('Products')}
                      </div>
                      {searchResults.products.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => handleSearchResultClick('product', product.id)}
                          className="w-full text-left px-2 py-2 hover:bg-gray-100 rounded flex items-center gap-2"
                        >
                          <span className="text-sm text-foreground">
                            {getTranslatedName(product, language)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Mobile Search Icon */}
            <div className="md:hidden">
              <Button
                variant="outline"
                size="icon"
                onClick={handleSearchToggle}
                className="h-12 w-12 border-2 border-gray-300 hover:border-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)] hover:text-white transition-all duration-200"
              >
                <Search className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Center: Logo */}
          <div className="flex items-center justify-center">
            <a href="/" className="flex items-center">
              <img
                src={logo}
                alt="Logo"
                className="h-20 w-auto object-contain rounded-md"
              />
            </a>
          </div>

          {/* Right: Language, Stores, Call, Mobile menu */}
          <div className="flex items-center justify-end gap-2">
            {/* Language selector */}
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>

            {/* Stores button */}
            <Button 
              variant="default" 
              size="sm"
              className="gap-1 px-2 py-1"
              onClick={() => setIsStoresDialogOpen(true)}
            >
              <MapPin className="h-3 w-3" />
              <span className="hidden md:inline text-xs">{t("Stores")}</span>
            </Button>

            {/* Call button - hidden on mobile (shown as sticky button) */}
            <Button 
              variant="default" 
              size="sm"
              className="gap-1 px-2 py-1 hidden md:flex"
              onClick={() => setIsCallDialogOpen(true)}
            >

              <Phone className="h-3 w-3" />
              <span className="text-xs">{t("Call")}</span>
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleMobileMenuToggle}
              className="lg:hidden px-2 py-1"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Separator line */}
        <div className="border-t border-gray-200"></div>
        
        {/* Subnavbar */}
        <div className="hidden lg:block">
          <NavigationMenu className="w-full">
            <NavigationMenuList className="flex justify-start space-x-0">
              {categories.map((category) => {
                const subcategories = subcategoriesByCategory[category.id] || [];
                const sets = setsByCategory[category.id] || [];
                const hasItems = subcategories.length > 0 || sets.length > 0;
                
                // Prepare items: sets grouped as a single "Sets" item, then subcategories
                const allItems: Array<{ type: 'sets-group' | 'subcategory'; sets?: Set[]; item?: Subcategory }> = [];
                
                // Add "Sets" as a single grouped item if there are sets
                if (sets.length > 0) {
                  allItems.push({ type: 'sets-group', sets: sets });
                }
                
                // Add subcategories
                subcategories.forEach(sub => allItems.push({ type: 'subcategory', item: sub }));
                
                // Group items into columns (max 3 columns)
                const columns: Array<Array<{ type: 'sets-group' | 'subcategory'; sets?: Set[]; item?: Subcategory }>> = [[], [], []];
                allItems.forEach((item, index) => {
                  columns[index % 3].push(item);
                });

                return (
                  <NavigationMenuItem key={category.id}>
                    <NavigationMenuTrigger 
                      className="bg-transparent hover:bg-transparent hover:text-[rgb(84,29,122)] border-none shadow-none data-[state=open]:bg-transparent data-[state=open]:text-[rgb(84,29,122)] min-w-fit text-left text-base font-medium px-6 py-3 [&>svg]:ml-0 [&>svg]:w-4 [&>svg]:h-4 [&>svg]:mr-0"
                    >
                      <Link 
                        to={`/category/${category.id}`} 
                        className="block whitespace-nowrap mr-1"
                        onClick={(e) => {
                          // If there are items, allow hover menu to work
                          // But still navigate on click
                          if (hasItems) {
                            // Small delay to allow menu to close
                            setTimeout(() => {
                              navigate(`/category/${category.id}`);
                            }, 100);
                          }
                        }}
                      >
                        {getTranslatedName(category, language).toUpperCase()}
                      </Link>
                </NavigationMenuTrigger>
                    {hasItems && (
                <NavigationMenuContent>
                  <div className="grid gap-6 p-6 md:w-[700px] lg:w-[900px] lg:grid-cols-3">
                          {columns.map((column, colIndex) => (
                            column.length > 0 && (
                              <div key={colIndex} className="space-y-4">
                                {column.map((item) => {
                                  if (item.type === 'sets-group' && item.sets) {
                                    return (
                                      <div key="sets-group">
                                        <h4 className="text-sm font-bold text-foreground mb-2">
                                          {t('Sets')}
                                        </h4>
                                        <div className="ml-0 space-y-1">
                                          {item.sets.slice(0, 5).map((set) => (
                                            <Link
                                              key={set.id}
                                              to={`/set/${set.id}`}
                                              className="block text-xs text-muted-foreground hover:text-[rgb(84,29,122)] transition-colors"
                                            >
                                              {getTranslatedName(set, language)}
                                            </Link>
                                          ))}
                                          {item.sets.length > 5 && (
                                            <p className="text-xs text-muted-foreground">
                                              +{item.sets.length - 5} more
                                            </p>
                                          )}
                    </div>
                  </div>
                                    );
                                  } else if (item.type === 'subcategory') {
                                    const subcategory = item.item as Subcategory;
                                    const subcategoryProducts = productsBySubcategory[subcategory.id] || [];
                                    return (
                                      <div key={subcategory.id}>
                                        <Link
                                          to={`/categories?subcategory=${subcategory.id}`}
                                          className="block hover:text-[rgb(84,29,122)] transition-colors"
                                        >
                                          <h4 className="text-sm font-bold text-foreground mb-2">
                                            {getTranslatedName(subcategory, language)}
                                          </h4>
                                        </Link>
                                        {subcategoryProducts.length > 0 && (
                                          <div className="ml-0 space-y-1">
                                            {subcategoryProducts.slice(0, 5).map((product) => (
                                              <Link
                                                key={product.id}
                                                to={`/product/${product.id}`}
                                                className="block text-xs text-muted-foreground hover:text-[rgb(84,29,122)] transition-colors"
                                              >
                                                {getTranslatedName(product, language)}
                                              </Link>
                                            ))}
                                            {subcategoryProducts.length > 5 && (
                                              <p className="text-xs text-muted-foreground">
                                                +{subcategoryProducts.length - 5} more
                                              </p>
                                            )}
                    </div>
                                        )}
                    </div>
                                    );
                                  }
                                  return null;
                                })}
                    </div>
                            )
                          ))}
                  </div>
                </NavigationMenuContent>
                    )}
              </NavigationMenuItem>
                );
              })}
            </NavigationMenuList>
          </NavigationMenu>
          </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-4 space-y-4">
              {/* Language Selector for Mobile */}
              <div className="md:hidden">
                <LanguageSelector />
              </div>
              
              {/* Mobile Navigation Links */}
              <div className="space-y-3">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${category.id}`}
                  className="block py-2 text-lg font-medium text-gray-900 hover:text-[rgb(84,29,122)] transition-colors whitespace-nowrap"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                    {getTranslatedName(category, language).toUpperCase()}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>

    {/* Sticky Call Button - Fixed bottom left, appears when scrolled */}
    {isCallButtonVisible && (
      <Button
        variant="default"
        size="lg"
        className="fixed bottom-8 left-8 z-50 rounded-full h-12 w-12 p-0 shadow-lg hover:shadow-xl bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90 transition-all duration-300"
        onClick={() => setIsCallDialogOpen(true)}
        aria-label={t("Call")}
      >
        <Phone className="h-5 w-5 text-white animate-bounce" />
      </Button>
    )}

    {/* Stores Dialog */}
    <Dialog open={isStoresDialogOpen} onOpenChange={setIsStoresDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Stores")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-4">
          <Button
            variant="outline"
            className="group w-full justify-start gap-3 h-auto py-4 hover:bg-gray-50 transition-colors"
            onClick={() => {
              window.open('https://maps.app.goo.gl/B6QJhXNP2DF4zPtc9', '_blank');
              setIsStoresDialogOpen(false);
            }}
          >
            <MapPin className="h-5 w-5 text-[rgb(84,29,122)] flex-shrink-0" />
            <div className="text-left">
              <div className="font-semibold group-hover:text-[rgb(84,29,122)] transition-colors">Döwlet gurluşyk</div>
            </div>
          </Button>
          <Button
            variant="outline"
            className="group w-full justify-start gap-3 h-auto py-4 hover:bg-gray-50 transition-colors"
            onClick={() => {
              window.open('https://maps.app.goo.gl/z6ii8VjeUBJv76997', '_blank');
              setIsStoresDialogOpen(false);
            }}
          >
            <MapPin className="h-5 w-5 text-[rgb(84,29,122)] flex-shrink-0" />
            <div className="text-left">
              <div className="font-semibold group-hover:text-[rgb(84,29,122)] transition-colors">BMW Merkez</div>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>

    {/* Call Dialog */}
    <Dialog open={isCallDialogOpen} onOpenChange={setIsCallDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Call")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-4">
          <Button
            variant="outline"
            className="group w-full justify-start gap-3 h-auto py-4 hover:bg-gray-50 transition-colors"
            onClick={() => {
              window.location.href = 'tel:754113';
              setIsCallDialogOpen(false);
            }}
          >
            <Phone className="h-5 w-5 text-[rgb(84,29,122)] flex-shrink-0" />
            <div className="text-left">
              <div className="font-semibold group-hover:text-[rgb(84,29,122)] transition-colors">75-41-13</div>
            </div>
          </Button>
          <Button
            variant="outline"
            className="group w-full justify-start gap-3 h-auto py-4 hover:bg-gray-50 transition-colors"
            onClick={() => {
              window.location.href = 'tel:754277';
              setIsCallDialogOpen(false);
            }}
          >
            <Phone className="h-5 w-5 text-[rgb(84,29,122)] flex-shrink-0" />
            <div className="text-left">
              <div className="font-semibold group-hover:text-[rgb(84,29,122)] transition-colors">75-42-77</div>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
};
