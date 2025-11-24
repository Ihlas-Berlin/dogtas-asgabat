import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { apiStore, Category, Subcategory, Set, getTranslatedName } from '@/lib/apiStore';
import { useLanguage } from '@/contexts/LanguageContext';
import { LazyImage } from '@/components/LazyImage';
import { Card, CardContent } from '@/components/ui/card';

const SubcategoriesPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { language, t } = useLanguage();
  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [sets, setSets] = useState<Set[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Check if we're viewing sets
  const urlParams = new URLSearchParams(location.search);
  const viewSets = urlParams.get('view') === 'sets';

  useEffect(() => {
    const loadData = async () => {
      if (!categoryId) return;
      
      try {
        const [categoriesData, subcategoriesData, setsData] = await Promise.all([
          apiStore.getCategories(),
          apiStore.getSubcategoriesByCategory(categoryId),
          apiStore.getSetsByCategory(categoryId)
        ]);
        
        const foundCategory = categoriesData.find(c => c.id === categoryId);
        setCategory(foundCategory || null);
        setSubcategories(subcategoriesData.filter(sub => sub.isActive));
        setSets(setsData);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [categoryId]);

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

  if (!category) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-foreground mb-2">Category not found</h2>
            <Link to="/categories" className="text-[rgb(84,29,122)] hover:underline">
              Back to Categories
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleSubcategoryClick = (subcategoryId: string) => {
    window.location.href = `/categories?subcategory=${subcategoryId}`;
  };

  const handleSetsClick = () => {
    navigate(`/category/${categoryId}?view=sets`);
  };

  const handleSetClick = (setId: string) => {
    window.location.href = `/set/${setId}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-4 pb-2">
        <Button
          variant="ghost"
          onClick={() => navigate('/categories')}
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
          <Link to={`/category/${categoryId}`} className="hover:text-foreground">{getTranslatedName(category, language)}</Link>
          {viewSets && (
            <>
              <span>/</span>
              <span className="text-foreground">{t('Sets')}</span>
            </>
          )}
        </nav>
        
        {/* Category Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-3xl font-bold text-foreground">
              {viewSets ? t('Sets') : getTranslatedName(category, language)}
            </h1>
          </div>
          <p className="text-muted-foreground">
            {viewSets 
              ? `${sets.length} ${sets.length === 1 ? 'set' : 'sets'} available`
              : `${subcategories.length + (sets.length > 0 ? 1 : 0)} ${subcategories.length + (sets.length > 0 ? 1 : 0) === 1 ? 'item' : 'items'} available`
            }
          </p>
        </div>

        {/* Show Sets View */}
        {viewSets ? (
          sets.length === 0 ? (
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-foreground mb-2">No sets found</h2>
              <p className="text-muted-foreground">
                This category doesn't have any sets yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {sets.map((set) => (
                <Card
                  key={set.id}
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  onClick={() => handleSetClick(set.id)}
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-square overflow-hidden">
                      <LazyImage
                        src={set.image}
                        alt={getTranslatedName(set, language)}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-foreground text-center">
                        {getTranslatedName(set, language)}
                      </h3>
                      {set.productIds && set.productIds.length > 0 && (
                        <p className="text-sm text-muted-foreground text-center mt-2">
                          {set.productIds.length} {set.productIds.length === 1 ? 'item' : 'items'}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : (
          /* Show Subcategories and Sets Card */
          subcategories.length === 0 && sets.length === 0 ? (
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold text-foreground mb-2">No items found</h2>
              <p className="text-muted-foreground">
                This category doesn't have any subcategories or sets yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {/* Sets Card - shown first as a subcategory */}
              {sets.length > 0 && (
                <Card
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  onClick={handleSetsClick}
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-square overflow-hidden">
                      <LazyImage
                        src={sets[0].image}
                        alt={t('Sets')}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-foreground text-center">
                        {t('Sets')}
                      </h3>
                      <p className="text-sm text-muted-foreground text-center mt-2">
                        {sets.length} {sets.length === 1 ? 'set' : 'sets'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
              {/* Subcategories */}
              {subcategories.map((subcategory) => (
                <Card
                  key={subcategory.id}
                  className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
                  onClick={() => handleSubcategoryClick(subcategory.id)}
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-square overflow-hidden">
                      <LazyImage
                        src={subcategory.image}
                        alt={getTranslatedName(subcategory, language)}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-foreground text-center">
                        {getTranslatedName(subcategory, language)}
                      </h3>
                      <p className="text-sm text-muted-foreground text-center mt-2">
                        {subcategory.productCount ?? 0} {subcategory.productCount === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        )}
      </div>
      <Footer />
    </div>
  );
};

export default SubcategoriesPage;

