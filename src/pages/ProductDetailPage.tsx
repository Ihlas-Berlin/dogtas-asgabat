import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Truck, 
  Shield, 
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { apiStore, Product, Subcategory, getTranslatedName, getTranslatedDescription } from '@/lib/apiStore';
import { useLanguage } from '@/contexts/LanguageContext';
import { LazyImage } from '@/components/LazyImage';

// Types
interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

interface ProductSpecification {
  label: string;
  value: string;
}



// Sub-components
const ImageGallery: React.FC<{
  images: ProductImage[];
  currentImage: number;
  onImageChange: (index: number) => void;
}> = ({ images, currentImage, onImageChange }) => {
  const [isZoomed, setIsZoomed] = useState(false);

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
        <LazyImage
          src={images[currentImage].url}
          alt={images[currentImage].alt}
          className={`w-full h-full object-cover transition-transform duration-300 ${
            isZoomed ? 'scale-110' : 'scale-100'
          }`}
          loading="eager"
        />
        <div 
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
          className="absolute inset-0"
        />
        
        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => onImageChange((currentImage - 1 + images.length) % images.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 transition-colors duration-200"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => onImageChange((currentImage + 1) % images.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 transition-colors duration-200"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Carousel */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {images.map((image, index) => (
          <button
            key={image.id}
            onClick={() => onImageChange(index)}
            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors duration-200 ${
              currentImage === index
                ? 'border-[rgb(84,29,122)]'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <LazyImage
              src={image.url}
              alt={image.alt}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

const ProductInfo: React.FC<{
  product: Product;
  categories: any[];
  subcategories: Subcategory[];
  selectedVariant: string;
  quantity: number;
  isFavorite: boolean;
  onVariantChange: (variantId: string) => void;
  onQuantityChange: (quantity: number) => void;
  onToggleFavorite: () => void;
}> = ({ 
  product, 
  categories,
  subcategories,
  selectedVariant, 
  quantity, 
  isFavorite, 
  onVariantChange, 
  onQuantityChange, 
  onToggleFavorite 
}) => {
  const { t, language } = useLanguage();
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) + ' TMT';
  };


  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <Link to="/categories" className="hover:text-foreground">{t('Categories')}</Link>
        <span>/</span>
        {product.categoryId && categories.find(c => c.id === product.categoryId) && (
          <>
            <Link to={`/category/${product.categoryId}`} className="hover:text-foreground">
              {getTranslatedName(categories.find(c => c.id === product.categoryId)!, language)}
            </Link>
            <span>/</span>
          </>
        )}
        {product.subcategoryId && subcategories.find(s => s.id === product.subcategoryId) && (
          <>
            <Link to={`/categories?subcategory=${product.subcategoryId}`} className="hover:text-foreground">
              {getTranslatedName(subcategories.find(s => s.id === product.subcategoryId)!, language)}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-foreground">{getTranslatedName(product, language)}</span>
      </nav>

      {/* Product Name */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">{getTranslatedName(product, language)}</h1>
        <p className="text-lg text-muted-foreground">by Dogtas</p>
      </div>


      {/* Price */}
      <div className="flex items-center gap-3">
        {product.hasDiscount && product.discountPercent ? (
          <>
            <span className="text-3xl font-bold text-[rgb(84,29,122)]">
              {formatPrice(product.price)}
            </span>
            <span className="text-xl text-gray-400 line-through">
              {formatPrice(Math.round(product.price / (1 - product.discountPercent / 100)))}
            </span>
            <Badge className="bg-red-600 text-white">
              {product.discountPercent}% OFF
            </Badge>
          </>
        ) : (
          <span className="text-3xl font-bold text-[rgb(84,29,122)]">
            {formatPrice(product.price)}
          </span>
        )}
      </div>

      {/* Description */}
      <div>
        <h3 className="text-lg font-semibold mb-2">{t('Description')}</h3>
        <p className="text-muted-foreground leading-relaxed">{getTranslatedDescription(product, language)}</p>
      </div>

      {/* Category Info */}
      {product.categoryId && categories.find(c => c.id === product.categoryId) && (
        <div>
          <h3 className="text-lg font-semibold mb-3">{t('Category')}</h3>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
              {getTranslatedName(categories.find(c => c.id === product.categoryId)!, language)}
            </span>
          </div>
        </div>
      )}


      {/* Stock Status */}
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${
          product.inStock ? 'bg-green-500' : 'bg-red-500'
        }`}></div>
        <span className="text-sm">
          {product.inStock ? t('In Stock') : t('Out of Stock')}
        </span>
      </div>

      {/* Warranty Info */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-[rgb(84,29,122)]" />
          <span className="font-medium">{t('2 Year Warranty')}</span>
        </div>
      </div>
    </div>
  );
};

const ProductSpecifications: React.FC<{ specifications: ProductSpecification[] }> = ({ 
  specifications 
}) => {
  const { t } = useLanguage();
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">{t('Specifications')}</h3>
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="space-y-3">
          {specifications.map((spec, index) => (
            <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
              <span className="font-medium text-gray-700">{t(spec.label)}</span>
              <span className="text-gray-900">{typeof spec.value === 'string' ? t(spec.value) : String(spec.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


const RelatedProducts: React.FC<{ categoryId: string }> = ({ categoryId }) => {
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const { t, language } = useLanguage();

  useEffect(() => {
    const loadRelatedProducts = async () => {
      try {
        const products = await apiStore.getProductsByCategory(categoryId);
        setRelatedProducts(products.slice(0, 3));
      } catch (error) {
      }
    };
    
    if (categoryId) {
      loadRelatedProducts();
    }
  }, [categoryId]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) + ' TMT';
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold">{t('Related Products')}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatedProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer" onClick={() => window.location.href = `/product/${product.id}`}>
            <CardContent className="p-0">
              <div className="aspect-square overflow-hidden">
                <LazyImage
                  src={product.image}
                  alt={getTranslatedName(product, language)}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h4 className="font-semibold mb-2">{getTranslatedName(product, language)}</h4>
                <p className="text-lg font-bold text-[rgb(84,29,122)]">
                  {formatPrice(product.price)}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Main Component
const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [currentImage, setCurrentImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const { t, language } = useLanguage();

  // Use product for display (no dynamic translation needed)
  const displayProduct = product;

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const [cats, subs] = await Promise.all([
          apiStore.getCategories(),
          apiStore.getAllSubcategories()
        ]);
        setCategories(cats);
        setSubcategories(subs);
      } catch (error) {
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (productId) {
      const loadProduct = async () => {
        try {
          const foundProduct = await apiStore.getProductById(productId);
          if (foundProduct) {
            setProduct(foundProduct);
            setSelectedVariant(foundProduct.categoryId || '');
          }
        } catch (error) {
        } finally {
          setLoading(false);
        }
      };
      
      loadProduct();
    }
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(84,29,122)] mx-auto mb-4"></div>
              <p className="text-muted-foreground">{t('Loading product...')}</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!displayProduct) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">{t('Product Not Found')}</h1>
            <p className="text-muted-foreground mb-6">{t("The product you're looking for doesn't exist.")}</p>
            <Button 
              variant="ghost"
              onClick={() => navigate('/categories')} 
              className="mb-6"
              data-react-component="true"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('Go Back')}
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleVariantChange = (variantId: string) => {
    setSelectedVariant(variantId);
  };

  const handleQuantityChange = (newQuantity: number) => {
    setQuantity(newQuantity);
  };

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  // Create image array from product images (multiple images if available, fallback to single image)
  const productImages = (displayProduct.images && displayProduct.images.length > 0) 
    ? displayProduct.images.map((image, index) => ({
        id: (index + 1).toString(),
        url: image,
        alt: getTranslatedName(displayProduct, language)
      }))
    : [{
        id: '1',
        url: displayProduct.image,
        alt: getTranslatedName(displayProduct, language)
      }];

  // Create specifications from product data and scraped attributes
  // Extract translated specs from attributes (stored as spec_0_nameRu, spec_0_nameTk, spec_0_valueRu, spec_0_valueTk, etc.)
  const attrs = displayProduct.attributes || {};
  const specIndices = new Set<number>();
  const translatedSpecs: Array<{ label: string; value: string }> = [];
  const otherAttrs: Array<{ label: string; value: string }> = [];
  
  // Find all spec indices
  Object.keys(attrs).forEach(key => {
    const match = key.match(/^spec_(\d+)_/);
    if (match) {
      specIndices.add(parseInt(match[1]));
    } else {
      // Non-spec attributes
      otherAttrs.push({
        label: key,
        value: String(attrs[key])
      });
    }
  });
  
  // Build translated specs array
  specIndices.forEach(index => {
    const nameKey = language === 'ru' ? `spec_${index}_nameRu` : `spec_${index}_nameTk`;
    const valueKey = language === 'ru' ? `spec_${index}_valueRu` : `spec_${index}_valueTk`;
    const name = attrs[nameKey] || attrs[`spec_${index}_nameRu`] || attrs[`spec_${index}_nameTk`] || '';
    const value = attrs[valueKey] || attrs[`spec_${index}_valueRu`] || attrs[`spec_${index}_valueTk`] || '';
    
    if (name && value) {
      translatedSpecs.push({ label: name, value: value });
    }
  });

  const productSpecifications = [
    ...(displayProduct.categoryId && categories.find(c => c.id === displayProduct.categoryId) ? 
      [{ label: 'Category', value: getTranslatedName(categories.find(c => c.id === displayProduct.categoryId)!, language) }] : []),
    { label: 'Stock Status', value: displayProduct.inStock ? 'In Stock' : 'Out of Stock' },
    { label: 'Product ID', value: displayProduct.id },
    // Add key specs if available
    ...(displayProduct.width ? [{ label: 'Width', value: `${displayProduct.width}mm` }] : []),
    ...(displayProduct.depth ? [{ label: 'Depth', value: `${displayProduct.depth}mm` }] : []),
    ...(displayProduct.height ? [{ label: 'Height', value: `${displayProduct.height}mm` }] : []),
    ...(displayProduct.weight ? [{ label: 'Weight', value: `${displayProduct.weight}g` }] : []),
    ...(displayProduct.material ? [{ label: 'Material', value: displayProduct.material }] : []),
    // Add translated custom specs
    ...translatedSpecs,
    // Add other non-spec attributes
    ...otherAttrs
  ];


  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-4 pb-4">
        <Button
          variant="ghost"
          onClick={() => {
            if (displayProduct?.subcategoryId) {
              navigate(`/categories?subcategory=${displayProduct.subcategoryId}`);
            } else if (displayProduct?.categoryId) {
              navigate(`/category/${displayProduct.categoryId}`);
            } else {
              navigate('/categories');
            }
          }}
          className="mb-0"
          data-react-component="true"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('Back to Categories')}
        </Button>
      </div>

      {/* Main Product Section */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Image Gallery */}
          <div>
            <ImageGallery
              images={productImages}
              currentImage={currentImage}
              onImageChange={setCurrentImage}
            />
          </div>

          {/* Product Info */}
          <div>
            <ProductInfo
              product={displayProduct}
              categories={categories}
              subcategories={subcategories}
              selectedVariant={selectedVariant}
              quantity={quantity}
              isFavorite={isFavorite}
              onVariantChange={handleVariantChange}
              onQuantityChange={handleQuantityChange}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        </div>

        {/* Specifications */}
        <div className="mb-16">
          <ProductSpecifications specifications={productSpecifications} />
        </div>

        {/* Related Products */}
        {displayProduct.categoryId && (
          <RelatedProducts categoryId={displayProduct.categoryId} />
        )}
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetailPage;