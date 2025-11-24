import React, { useState, useEffect } from 'react';
import { Heart, ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { apiStore, Category, Product, Subcategory, getTranslatedName } from '@/lib/apiStore';
import { useSearch } from '@/contexts/SearchContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { LazyImage } from '@/components/LazyImage';

const CategoriesPage: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingSubcategories, setLoadingSubcategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
  const [displayedSubcategories, setDisplayedSubcategories] = useState<Subcategory[]>([]);
  const { searchTerm, setSearchTerm } = useSearch();
  const location = useLocation();
  
  // Get search term and subcategory from URL query parameters
  const urlParams = new URLSearchParams(location.search);
  const urlSearchTerm = urlParams.get('search') || '';
  const urlSubcategoryId = urlParams.get('subcategory') || '';
  
  // Use URL search term if available, otherwise use context search term
  const effectiveSearchTerm = urlSearchTerm || searchTerm;

  useEffect(() => {
    // Only sync URL search term to context on initial load or when URL changes
    // Don't override if user is currently typing
    if (urlSearchTerm && urlSearchTerm !== searchTerm) {
      setSearchTerm(urlSearchTerm);
    }
    
    // Load data from API with progressive loading
    const loadData = async () => {
      setLoading(true);
      setLoadingCategories(true);
      setLoadingSubcategories(true);
      setLoadingProducts(true);
      setDisplayedProducts([]);
      setDisplayedSubcategories([]);
      
      try {
        // Load categories first and show them immediately
        const categoriesData = await apiStore.getCategories();
        setCategories(categoriesData);
        setLoadingCategories(false);
        
        // Then load subcategories
        const subcategoriesData = await apiStore.getAllSubcategories();
        setSubcategories(subcategoriesData);
        setLoadingSubcategories(false);
        
        // Finally load products progressively (show as they load)
        const productsData = await apiStore.getAllProducts();
        setProducts(productsData);
        
        // Show products progressively (batch of 20 at a time)
        const batchSize = 20;
        for (let i = 0; i < productsData.length; i += batchSize) {
          const batch = productsData.slice(i, i + batchSize);
          setDisplayedProducts(prev => [...prev, ...batch]);
          // Small delay to allow UI to update
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        setLoadingProducts(false);
      } catch (error) {
        setLoadingCategories(false);
        setLoadingSubcategories(false);
        setLoadingProducts(false);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [urlSearchTerm, urlSubcategoryId]); // Removed searchTerm and setSearchTerm from dependencies

  const handleProductClick = (productId: string) => {
    // Navigate to product detail page
    window.location.href = `/product/${productId}`;
  };

  const toggleFavorite = (productId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
      } else {
        newFavorites.add(productId);
      }
      return newFavorites;
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) + ' TMT';
  };

  // Progressive loading effect for subcategories when searching
  useEffect(() => {
    if (!effectiveSearchTerm.trim() || !subcategories.length) {
      setDisplayedSubcategories([]);
      return;
    }
    
    const searchLower = effectiveSearchTerm.toLowerCase();
    const matching = subcategories.filter(subcategory => {
      const nameRu = (subcategory.nameRu || '').toLowerCase();
      const nameTk = (subcategory.nameTk || '').toLowerCase();
      return (subcategory.isActive && (nameRu.includes(searchLower) || nameTk.includes(searchLower)));
    });
    
    // Show subcategories progressively
    if (matching.length > 0 && displayedSubcategories.length < matching.length) {
      const batchSize = 10;
      const nextBatch = matching.slice(displayedSubcategories.length, displayedSubcategories.length + batchSize);
      if (nextBatch.length > 0) {
        const timer = setTimeout(() => {
          setDisplayedSubcategories(prev => [...prev, ...nextBatch]);
        }, 100);
        return () => clearTimeout(timer);
      }
    } else if (matching.length === 0) {
      setDisplayedSubcategories([]);
    }
  }, [effectiveSearchTerm, subcategories, displayedSubcategories.length]);

  // Filter products based on search term and subcategory
  // Use displayedProducts for progressive loading, fallback to all products for filtering
  const productsToFilter = displayedProducts.length > 0 && !effectiveSearchTerm.trim() && !urlSubcategoryId 
    ? displayedProducts 
    : products;
  let filteredProducts = productsToFilter.filter(product => product.isActive);
  
  // Filter by subcategory if specified
  if (urlSubcategoryId) {
    filteredProducts = filteredProducts.filter(product => 
      product.subcategoryId === urlSubcategoryId
    );
  }
  
  // Filter by search term if specified
  let filteredSubcategories: Subcategory[] = [];
  if (effectiveSearchTerm.trim()) {
    const searchLower = effectiveSearchTerm.toLowerCase();
    
    // Filter subcategories by search term
    filteredSubcategories = subcategories.filter(subcategory => {
      const nameRu = (subcategory.nameRu || '').toLowerCase();
      const nameTk = (subcategory.nameTk || '').toLowerCase();
      return (subcategory.isActive && (nameRu.includes(searchLower) || nameTk.includes(searchLower)));
    });
    
    // Filter products by search term
    filteredProducts = filteredProducts.filter(product => {
      const productName = getTranslatedName(product, language).toLowerCase();
      const productDesc = (product.descriptionRu || product.descriptionTk || product.description || '').toLowerCase();
      const categoryName = product.categoryId ? 
        (categories.find(c => c.id === product.categoryId) ? 
          getTranslatedName(categories.find(c => c.id === product.categoryId)!, language).toLowerCase() : '') : '';
      const subcategoryName = product.subcategoryId ?
        (subcategories.find(s => s.id === product.subcategoryId) ?
          getTranslatedName(subcategories.find(s => s.id === product.subcategoryId)!, language).toLowerCase() : '') : '';
      
      return (
        productName.includes(searchLower) ||
        productDesc.includes(searchLower) ||
        categoryName.includes(searchLower) ||
        subcategoryName.includes(searchLower)
      );
    });
  }

  // If filtering by subcategory, show products directly
  // Otherwise, show only categories
  const selectedSubcategory = urlSubcategoryId ? subcategories.find(s => s.id === urlSubcategoryId) : null;
  
  // Filter active categories
  const activeCategories = categories.filter(c => c.isActive);

  // If there's a search term (and not viewing a specific subcategory), show search results
  if (effectiveSearchTerm.trim() && !selectedSubcategory) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
            <Link to="/categories" className="hover:text-foreground">{t('Categories')}</Link>
            <span>/</span>
            <span className="text-foreground">{t('Search Results')}</span>
          </nav>

          {/* Search Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {t('Search Results')}: "{effectiveSearchTerm}"
            </h1>
            <p className="text-muted-foreground">
              {filteredSubcategories.length} {filteredSubcategories.length === 1 ? t('subcategory') : t('subcategories')}, {filteredProducts.length} {filteredProducts.length === 1 ? t('product') : t('products')} {t('found')}
            </p>
          </div>

          {/* Subcategories Section */}
          {loadingSubcategories ? (
            <div className="mb-12">
              <h2 className="text-2xl font-semibold text-foreground mb-4">{t('Subcategories')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="overflow-hidden animate-pulse">
                    <CardContent className="p-0">
                      <div className="aspect-square bg-gray-200"></div>
                      <div className="p-4 text-center">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (filteredSubcategories.length > 0 || displayedSubcategories.length > 0) && (
            <div className="mb-12">
              <h2 className="text-2xl font-semibold text-foreground mb-4">{t('Subcategories')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {(effectiveSearchTerm.trim() ? displayedSubcategories : filteredSubcategories).map((subcategory) => {
                  const category = categories.find(c => c.id === subcategory.categoryId);
                  const subcategoryProducts = filteredProducts.filter(p => p.subcategoryId === subcategory.id);
                  
                  return (
                    <Card
                      key={subcategory.id}
                      className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                      onClick={() => navigate(`/categories?subcategory=${subcategory.id}`)}
                    >
                      <CardContent className="p-0">
                        {subcategory.image ? (
                          <>
                            <div className="relative aspect-square overflow-hidden">
                              <LazyImage
                                src={subcategory.image}
                                alt={getTranslatedName(subcategory, language)}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                            <div className="p-4 text-center">
                              <h3 className="font-semibold text-lg text-foreground mb-1 line-clamp-2">
                                {getTranslatedName(subcategory, language)}
                              </h3>
                              {category && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  {getTranslatedName(category, language)}
                                </p>
                              )}
                              <p className="text-sm text-muted-foreground">
                                {subcategoryProducts.length} {subcategoryProducts.length === 1 ? t('product') : t('products')}
                              </p>
                            </div>
                          </>
                        ) : (
                          <div className="p-6 text-center">
                            <h3 className="font-semibold text-lg text-foreground mb-1 line-clamp-2">
                              {getTranslatedName(subcategory, language)}
                            </h3>
                            {category && (
                              <p className="text-xs text-muted-foreground mb-1">
                                {getTranslatedName(category, language)}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              {subcategoryProducts.length} {subcategoryProducts.length === 1 ? t('product') : t('products')}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              {loadingSubcategories && filteredSubcategories.length > displayedSubcategories.length && (
                <div className="text-center mt-4">
                  <div className="inline-flex items-center gap-2 text-muted-foreground">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[rgb(84,29,122)]"></div>
                    <span className="text-sm">{t('Loading...')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Products Section */}
          {loadingProducts && displayedProducts.length === 0 ? (
            <div>
              <h2 className="text-2xl font-semibold text-foreground mb-4">{t('Products')}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <Card key={i} className="overflow-hidden animate-pulse">
                    <CardContent className="p-0">
                      <div className="h-32 sm:h-40 lg:h-48 bg-gray-200"></div>
                      <div className="p-3 sm:p-4">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-5 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (filteredProducts.length > 0 || displayedProducts.length > 0) && (
            <div>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                {t('Products')}
                {loadingProducts && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    ({displayedProducts.length} {t('loaded')}...)
                  </span>
                )}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {filteredProducts.map((product) => (
                  <Card 
                    key={product.id} 
                    className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                    onClick={() => handleProductClick(product.id)}
                  >
                    <CardContent className="p-0">
                      <div className="relative h-32 sm:h-40 lg:h-48 overflow-hidden">
                        <LazyImage
                          src={product.image}
                          alt={getTranslatedName(product, language)}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        {product.hasDiscount && product.discountPercent && (
                          <Badge className="absolute bottom-2 right-2 bg-red-600 text-white z-10">
                            {product.discountPercent}% OFF
                          </Badge>
                        )}
                        <button
                          onClick={(e) => toggleFavorite(product.id, e)}
                          className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors duration-200 z-10"
                        >
                          <Heart 
                            className={`h-4 w-4 ${
                              favorites.has(product.id) 
                                ? 'text-red-500 fill-red-500' 
                                : 'text-gray-600'
                            }`} 
                          />
                        </button>
                      </div>
                      <div className="p-3 sm:p-4">
                        <h4 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm sm:text-base">
                          {getTranslatedName(product, language)}
                        </h4>
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-lg font-bold text-[rgb(84,29,122)]">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {loadingProducts && products.length > displayedProducts.length && (
                <div className="text-center mt-4">
                  <div className="inline-flex items-center gap-2 text-muted-foreground">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[rgb(84,29,122)]"></div>
                    <span className="text-sm">{t('Loading more products...')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* No Results */}
          {!loadingCategories && !loadingSubcategories && !loadingProducts && filteredSubcategories.length === 0 && filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-foreground mb-2">{t('No results found')}</h2>
              <p className="text-muted-foreground">
                {t('Try searching with different keywords')}
              </p>
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  // If viewing a subcategory, show products
  if (selectedSubcategory) {
    const productsByCategory = [{
      id: selectedSubcategory.categoryId,
      name: '',
      nameRu: '',
      nameTk: '',
      isActive: true,
      productCount: 0,
      products: filteredProducts
    }];

    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        
        {/* Back Button */}
        <div className="container mx-auto px-4 pt-4 pb-2">
          <Button
            variant="ghost"
            onClick={() => navigate(`/category/${selectedSubcategory.categoryId}`)}
            className="mb-2"
            data-react-component="true"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('Back to Categories')}
          </Button>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4 -mt-4">
            <Link to="/categories" className="hover:text-foreground">{t('Categories')}</Link>
            <span>/</span>
            {categories.find(c => c.id === selectedSubcategory.categoryId) && (
              <>
                <Link to={`/category/${selectedSubcategory.categoryId}`} className="hover:text-foreground">
                  {getTranslatedName(categories.find(c => c.id === selectedSubcategory.categoryId)!, language)}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-foreground">{getTranslatedName(selectedSubcategory, language)}</span>
          </nav>

          {/* Subcategory Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {getTranslatedName(selectedSubcategory, language)}
            </h1>
            <p className="text-muted-foreground">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} available
            </p>
          </div>

          {/* Products List - Grid View Only */}
          {loadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Card key={i} className="overflow-hidden animate-pulse">
                  <CardContent className="p-0">
                    <div className="h-32 sm:h-40 lg:h-48 bg-gray-200"></div>
                    <div className="p-3 sm:p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-5 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {filteredProducts.map((product) => (
              <Card 
                key={product.id} 
                className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                onClick={() => handleProductClick(product.id)}
              >
                <CardContent className="p-0">
                  <div className="relative h-32 sm:h-40 lg:h-48 overflow-hidden">
                    <LazyImage
                      src={product.image}
                      alt={getTranslatedName(product, language)}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {product.hasDiscount && product.discountPercent && (
                      <Badge className="absolute bottom-2 right-2 bg-red-600 text-white z-10">
                        {product.discountPercent}% OFF
                      </Badge>
                    )}
                    <button
                      onClick={(e) => toggleFavorite(product.id, e)}
                      className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors duration-200 z-10"
                    >
                      <Heart 
                        className={`h-4 w-4 ${
                          favorites.has(product.id) 
                            ? 'text-red-500 fill-red-500' 
                            : 'text-gray-600'
                        }`} 
                      />
                    </button>
                  </div>
                  <div className="p-3 sm:p-4">
                    <h4 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm sm:text-base">
                      {getTranslatedName(product, language)}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-lg font-bold text-[rgb(84,29,122)]">
                        {formatPrice(product.price)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            </div>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  // Otherwise, show only categories
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
          <span className="text-foreground">{t('Categories')}</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{t('Categories')}</h1>
          {loadingCategories ? (
            <p className="text-muted-foreground">{t('Loading...')}</p>
          ) : (
            <p className="text-muted-foreground">
              {activeCategories.length} {activeCategories.length === 1 ? t('category') : t('categories')} {t('available')}
            </p>
          )}
        </div>

        {/* Categories Grid */}
        {loadingCategories ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <CardContent className="p-0">
                  <div className="aspect-square bg-gray-200"></div>
                  <div className="p-4 text-center">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : activeCategories.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-foreground mb-2">{t('No categories found')}</h2>
            <p className="text-muted-foreground">
              {t('There are no active categories available.')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {activeCategories.map((category) => {
              // Get first subcategory image as fallback if category doesn't have image
              const categorySubcategories = subcategories.filter(s => s.categoryId === category.id && s.isActive);
              const categoryImage = category.image || (categorySubcategories.length > 0 ? categorySubcategories[0].image : '');
              
              return (
                <Card
                  key={category.id}
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  onClick={() => navigate(`/category/${category.id}`)}
                >
                  <CardContent className="p-0">
                    {categoryImage ? (
                      <>
                        <div className="relative aspect-square overflow-hidden">
                          <LazyImage
                            src={categoryImage}
                            alt={getTranslatedName(category, language)}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-4 text-center">
                          <h3 className="font-semibold text-lg text-foreground mb-2 whitespace-nowrap">
                            {getTranslatedName(category, language)}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {category.productCount || 0} {category.productCount === 1 ? 'product' : 'products'}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="p-6 text-center">
                        <h3 className="font-semibold text-xl text-foreground mb-2 whitespace-nowrap">
                          {getTranslatedName(category, language)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {category.productCount || 0} {category.productCount === 1 ? 'product' : 'products'}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CategoriesPage;