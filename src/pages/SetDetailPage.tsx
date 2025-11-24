import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { apiStore, Set, Product, Category, getTranslatedName, getTranslatedDescription } from '@/lib/apiStore';
import { useLanguage } from '@/contexts/LanguageContext';
import { LazyImage } from '@/components/LazyImage';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const SetDetailPage: React.FC = () => {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const [set, setSet] = useState<Set | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!setId) return;
      
      try {
        const [setData, categoriesData] = await Promise.all([
          apiStore.getSetById(setId),
          apiStore.getCategories()
        ]);
        
        if (setData) {
          setSet(setData);
          
          // Load category
          if (setData.categoryId) {
            const foundCategory = categoriesData.find(c => c.id === setData.categoryId);
            if (foundCategory) {
              setCategory(foundCategory);
            }
          }
          
          // Load products included in the set
          if (setData.productIds && setData.productIds.length > 0) {
            const allProducts = await apiStore.getAllProducts();
            const filteredProducts = allProducts.filter(p => 
              setData.productIds.includes(p.id) && p.isActive
            );
            setProducts(filteredProducts);
          }
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [setId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(84,29,122)] mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!set) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-foreground mb-2">Set not found</h2>
            <Button onClick={() => navigate('/categories')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('Back to Categories')}
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) + ' TMT';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Back Button */}
      {set?.categoryId && (
        <div className="container mx-auto px-4 pt-4 pb-4">
          <Button
            variant="ghost"
            onClick={() => {
              navigate(`/category/${set.categoryId}`);
            }}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {category ? getTranslatedName(category, language) : '...'}
          </Button>
        </div>
      )}

      {/* Main Set Section */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Main Image and Product Images */}
          <div>
            {/* Main Set Image */}
            <div className="mb-6">
              <LazyImage
                src={set.image}
                alt={getTranslatedName(set, language)}
                className="w-full h-auto rounded-lg object-cover"
              />
            </div>
            
            {/* First Images of Included Products */}
            {products.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">{t('Included Items Preview')}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <div key={product.id} className="relative aspect-square overflow-hidden rounded-lg">
                      <LazyImage
                        src={product.image}
                        alt={getTranslatedName(product, language)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Set Info */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {getTranslatedName(set, language)}
            </h1>
            
            {getTranslatedDescription(set, language) && (
              <p className="text-lg text-muted-foreground mb-6">
                {getTranslatedDescription(set, language)}
              </p>
            )}

            {set.price && (
              <div className="mb-6">
                <div className="text-2xl font-bold text-[rgb(84,29,122)] mb-2">
                  {formatPrice(set.price)}
                </div>
                <p className="text-sm text-muted-foreground">
                  {t('Set price for')} {products.length} {products.length === 1 ? t('item') : t('items')}
                </p>
              </div>
            )}

            <div className="mb-6">
              <Badge variant="outline" className="text-lg px-4 py-2">
                {products.length} {products.length === 1 ? t('Item Included') : t('Items Included')}
              </Badge>
            </div>
          </div>
        </div>

        {/* Included Items List */}
        {products.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-foreground mb-6">{t('Included Items')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => {
                const originalPrice = product.hasDiscount && product.discountPercent
                  ? Math.round(product.price / (1 - product.discountPercent / 100))
                  : product.price;

                return (
                  <Card
                    key={product.id}
                    className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <CardContent className="p-0">
                      <div className="relative aspect-square overflow-hidden">
                        <LazyImage
                          src={product.image}
                          alt={getTranslatedName(product, language)}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        {product.hasDiscount && product.discountPercent && (
                          <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">
                            {product.discountPercent}% OFF
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-lg text-foreground mb-2 line-clamp-2">
                          {getTranslatedName(product, language)}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-[rgb(84,29,122)]">
                            {formatPrice(product.price)}
                          </span>
                          {product.hasDiscount && product.discountPercent && (
                            <span className="text-sm text-gray-400 line-through">
                              {formatPrice(originalPrice)}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/product/${product.id}`}
                          className="block mt-3 text-sm text-[rgb(84,29,122)] hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View Details →
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SetDetailPage;

