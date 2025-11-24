import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { apiStore, Category, Product, Sale, Subcategory, getTranslatedName, getTranslatedDescription } from '@/lib/apiStore';
import type { Set } from '@/lib/apiStore';
import { useLanguage } from '@/contexts/LanguageContext';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2, Eye, EyeOff, Save, Loader2, CheckCircle2, XCircle, X } from 'lucide-react';
import { MultipleImageUpload } from '@/components/MultipleImageUpload';
import { SimpleImageUpload } from '@/components/SimpleImageUpload';

const AdminPage: React.FC = () => {
  const { language, t } = useLanguage();
  const [isAuthed, setIsAuthed] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [sets, setSets] = useState<Set[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isSubcategoryDialogOpen, setIsSubcategoryDialogOpen] = useState(false);
  const [isSetDialogOpen, setIsSetDialogOpen] = useState(false);
  const [isSaleDialogOpen, setIsSaleDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
  const [editingSet, setEditingSet] = useState<Set | null>(null);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState('categories');

  useEffect(() => {
    const stored = localStorage.getItem('admin_auth');
    setIsAuthed(stored === '1');
  }, []);

  useEffect(() => {
    // Load data from API
    const loadData = async () => {
      try {
        const [categoriesData, subcategoriesData, setsData, productsData, salesData] = await Promise.all([
          apiStore.getAllCategories(),
          apiStore.getAllSubcategories(),
          apiStore.getAllSets(),
          apiStore.getAllProducts(),
          apiStore.getSales()
        ]);
        setCategories(categoriesData);
        setSubcategories(subcategoriesData);
        setSets(setsData);
        setProducts(productsData);
        setSales(salesData);
      } catch (error) {
        // Failed to load data
      }
    };
    
    if (isAuthed) {
      loadData();
    }
  }, [isAuthed]);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loginUsername === 'admin' && loginPassword === 'dogtasadmin') {
      localStorage.setItem('admin_auth', '1');
      setIsAuthed(true);
    } else {
      alert('Invalid credentials');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_auth');
    setIsAuthed(false);
  };

  // Render is below; hooks above stay unconditional to obey Rules of Hooks

  // Product form state
  const [productForm, setProductForm] = useState({
    nameRu: '',
    nameTk: '',
    price: 0,
    images: [] as string[],
    descriptionRu: '',
    descriptionTk: '',
    inStock: true,
    categoryId: '',
    subcategoryId: '',
    isActive: true,
    width: 0,
    depth: 0,
    height: 0,
    weight: 0,
    attributes: {} as Record<string, string>,
    hasDiscount: false,
    discountPercent: 0,
    customSpecs: [] as Array<{ id: string; nameRu: string; nameTk: string; valueRu: string; valueTk: string }>
  });


  // Category form state
  const [categoryForm, setCategoryForm] = useState({
    nameRu: '',
    nameTk: '',
    image: '',
    isActive: true
  });

  // Subcategory form state
  const [subcategoryForm, setSubcategoryForm] = useState({
    nameRu: '',
    nameTk: '',
    image: '',
    categoryId: '',
    isActive: true
  });

  // Set form state
  const [setForm, setSetForm] = useState({
    nameRu: '',
    nameTk: '',
    descriptionRu: '',
    descriptionTk: '',
    image: '',
    displayCategoryId: '',
    filterCategoryId: '', // For filtering products when selecting
    productIds: [] as string[],
    price: 0,
    isActive: true
  });

  const [saleForm, setSaleForm] = useState({
    productIds: [] as string[],
    isActive: true
  });

  // Helper function to add custom spec field
  const addCustomSpec = () => {
    setProductForm(prev => ({
      ...prev,
      customSpecs: [...prev.customSpecs, { id: Date.now().toString(), nameRu: '', nameTk: '', valueRu: '', valueTk: '' }]
    }));
  };

  // Helper function to remove custom spec field
  const removeCustomSpec = (id: string) => {
    setProductForm(prev => ({
      ...prev,
      customSpecs: prev.customSpecs.filter(spec => spec.id !== id)
    }));
  };

  // Helper function to update custom spec field
  const updateCustomSpec = (id: string, field: 'nameRu' | 'nameTk' | 'valueRu' | 'valueTk', value: string) => {
    setProductForm(prev => ({
      ...prev,
      customSpecs: prev.customSpecs.map(spec => 
        spec.id === id ? { ...spec, [field]: value } : spec
      )
    }));
  };

  // Product CRUD operations
  const handleAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      nameRu: '',
      nameTk: '',
      price: 0,
      images: [],
      descriptionRu: '',
      descriptionTk: '',
      inStock: true,
      categoryId: '',
      subcategoryId: '',
      isActive: true,
      width: 0,
      depth: 0,
      height: 0,
      weight: 0,
      attributes: {},
      hasDiscount: false,
      discountPercent: 0,
      customSpecs: []
    });
    setIsProductDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    // Put main image as first in images array
    const images = (product as any).images || [];
    if (product.image && !images.includes(product.image)) {
      images.unshift(product.image);
    } else if (product.image && images[0] !== product.image) {
      // Main image is not first, put it first
      images.unshift(product.image);
    }
    
    // Convert attributes object to customSpecs array
    // Attributes are stored as: spec_0_nameRu, spec_0_nameTk, spec_0_valueRu, spec_0_valueTk, etc.
    const attrs = (product as any).attributes || {};
    const customSpecs: Array<{ id: string; nameRu: string; nameTk: string; valueRu: string; valueTk: string }> = [];
    const specIndices = new Set<number>();
    
    // Find all spec indices
    Object.keys(attrs).forEach(key => {
      const match = key.match(/^spec_(\d+)_/);
      if (match) {
        specIndices.add(parseInt(match[1]));
      }
    });
    
    // Build specs array
    specIndices.forEach(index => {
      customSpecs.push({
        id: `spec-${index}-${Date.now()}`,
        nameRu: attrs[`spec_${index}_nameRu`] || '',
        nameTk: attrs[`spec_${index}_nameTk`] || '',
        valueRu: attrs[`spec_${index}_valueRu`] || '',
        valueTk: attrs[`spec_${index}_valueTk`] || ''
      });
    });
    
    // Fallback: if no structured specs found, try legacy format
    if (customSpecs.length === 0) {
      Object.entries(attrs).forEach(([name, value], index) => {
        // Skip if it looks like a structured spec
        if (!name.startsWith('spec_')) {
          customSpecs.push({
            id: `spec-${index}-${Date.now()}`,
            nameRu: name,
            nameTk: name,
            valueRu: String(value),
            valueTk: String(value)
          });
        }
      });
    }

    setProductForm({
      nameRu: product.nameRu || product.name || '',
      nameTk: product.nameTk || product.name || '',
      price: product.price,
      images: images.length > 0 ? images : (product.image ? [product.image] : []),
      descriptionRu: product.descriptionRu || product.description || '',
      descriptionTk: product.descriptionTk || product.description || '',
      inStock: product.inStock,
      categoryId: product.categoryId || '',
      subcategoryId: product.subcategoryId || '',
      isActive: product.isActive,
      width: (product as any).width || 0,
      depth: (product as any).depth || 0,
      height: (product as any).height || 0,
      weight: (product as any).weight || 0,
      attributes: attrs,
      hasDiscount: product.hasDiscount || false,
      discountPercent: product.discountPercent || 0,
      customSpecs
    });
    setIsProductDialogOpen(true);
  };

  const handleSaveProduct = async () => {
    if (!productForm.nameRu || !productForm.nameTk || !productForm.categoryId) {
      alert('Please fill in all required fields (Russian name, Turkmen name, and category)');
      return;
    }

    if (!productForm.descriptionRu || !productForm.descriptionTk) {
      alert('Please fill in both Russian and Turkmen descriptions');
      return;
    }

    if (productForm.hasDiscount && (!productForm.discountPercent || productForm.discountPercent <= 0)) {
      alert('Please enter a valid discount percentage');
      return;
    }

    setIsSavingProduct(true);

    try {
      // Use all images from form - first one is the main image
      const finalImages = productForm.images || [];
      const mainImage = finalImages[0] || '';

      // Merge custom specs into attributes with translations
      // Store as: spec_0_nameRu, spec_0_nameTk, spec_0_valueRu, spec_0_valueTk, etc.
      const customAttrs: Record<string, string> = {};
      
      // Remove old spec entries first
      Object.keys(productForm.attributes).forEach(key => {
        if (!key.startsWith('spec_')) {
          customAttrs[key] = productForm.attributes[key];
        }
      });
      
      // Add new spec entries
      productForm.customSpecs.forEach((spec, index) => {
        if (spec.nameRu.trim() || spec.nameTk.trim() || spec.valueRu.trim() || spec.valueTk.trim()) {
          customAttrs[`spec_${index}_nameRu`] = spec.nameRu.trim();
          customAttrs[`spec_${index}_nameTk`] = spec.nameTk.trim();
          customAttrs[`spec_${index}_valueRu`] = spec.valueRu.trim();
          customAttrs[`spec_${index}_valueTk`] = spec.valueTk.trim();
        }
      });
      
      const allAttributes = customAttrs;

      const productData: Omit<Product, 'id'> = {
        name: productForm.nameRu.trim(), // Legacy fallback
        nameRu: productForm.nameRu.trim(),
        nameTk: productForm.nameTk.trim(),
        price: productForm.price,
        image: mainImage || '',
        images: finalImages,
        description: productForm.descriptionRu.trim(), // Legacy fallback
        descriptionRu: productForm.descriptionRu.trim(),
        descriptionTk: productForm.descriptionTk.trim(),
        inStock: productForm.inStock,
        categoryId: productForm.categoryId,
        subcategoryId: productForm.subcategoryId || '',
        isActive: productForm.isActive,
        width: productForm.width || undefined,
        depth: productForm.depth || undefined,
        height: productForm.height || undefined,
        weight: productForm.weight || undefined,
        attributes: Object.keys(allAttributes).length > 0 ? allAttributes : undefined,
        hasDiscount: productForm.hasDiscount,
        discountPercent: productForm.hasDiscount ? productForm.discountPercent : undefined
      };

      if (editingProduct) {
        await apiStore.updateProduct(editingProduct.id, productData);
        // Clear cache for products and related category products
        apiStore.clearCache('products');
        if (productData.categoryId) {
          apiStore.clearCache(`products-${productData.categoryId}`);
        }
      } else {
        await apiStore.addProduct(productData);
        // Clear cache for products and related category products
        apiStore.clearCache('products');
        if (productData.categoryId) {
          apiStore.clearCache(`products-${productData.categoryId}`);
        }
      }
      
      // Refresh data
      const [categoriesData, productsData] = await Promise.all([
        apiStore.getAllCategories(),
        apiStore.getAllProducts()
      ]);
      setProducts(productsData);
      setCategories(categoriesData);

      // Reset form and close dialog
      setProductForm({
        nameRu: '',
        nameTk: '',
        price: 0,
        images: [],
        descriptionRu: '',
        descriptionTk: '',
        inStock: true,
        categoryId: '',
        subcategoryId: '',
        isActive: true,
        width: 0,
        depth: 0,
        height: 0,
        weight: 0,
        attributes: {},
        hasDiscount: false,
        discountPercent: 0,
        customSpecs: []
      });
      setEditingProduct(null);
      setIsProductDialogOpen(false);
      
      // Show success message
      setNotification({
        type: 'success',
        message: `Product ${editingProduct ? 'updated' : 'added'} successfully!`
      });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      setNotification({
        type: 'error',
        message: `Failed to save product: ${errorMessage}`
      });
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const productToDelete = products.find(p => p.id === productId);
        await apiStore.deleteProduct(productId);
        
        // Clear cache
        apiStore.clearCache('products');
        if (productToDelete?.categoryId) {
          apiStore.clearCache(`products-${productToDelete.categoryId}`);
        }
        
        // Refresh data
        const [categoriesData, productsData, salesData] = await Promise.all([
          apiStore.getAllCategories(),
          apiStore.getAllProducts(),
          apiStore.getSales()
        ]);
        setProducts(productsData);
        setCategories(categoriesData);
        setSales(salesData);
      } catch (error) {
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  // Category CRUD operations
  const handleAddCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      nameRu: '',
      nameTk: '',
      image: '',
      isActive: true
    });
    setIsCategoryDialogOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryForm({
      nameRu: category.nameRu || category.name || '',
      nameTk: category.nameTk || category.name || '',
      image: category.image || '',
      isActive: category.isActive
    });
    setIsCategoryDialogOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.nameRu || !categoryForm.nameTk) {
      alert('Please fill in both Russian and Turkmen category names');
      return;
    }

    const categoryData: Omit<Category, 'id' | 'productCount'> = {
      name: categoryForm.nameRu, // Legacy fallback
      nameRu: categoryForm.nameRu.trim(),
      nameTk: categoryForm.nameTk.trim(),
      color: 'bg-blue-500', // Default color (kept for backward compatibility)
      image: categoryForm.image || undefined,
      isActive: categoryForm.isActive
    };

    try {
      if (editingCategory) {
        // Update existing category
        await apiStore.updateCategory(editingCategory.id, categoryData);
        // Clear cache
        apiStore.clearCache('categories');
        apiStore.clearCache(`subcategories-${editingCategory.id}`);
      } else {
        // Add new category
        await apiStore.addCategory(categoryData);
        // Clear cache
        apiStore.clearCache('categories');
      }

      // Refresh data
      const [categoriesData, productsData] = await Promise.all([
        apiStore.getAllCategories(),
        apiStore.getAllProducts()
      ]);
      setCategories(categoriesData);
      setProducts(productsData);

      // Reset form and close dialog
      setCategoryForm({
        nameRu: '',
        nameTk: '',
        image: '',
        isActive: true
      });
      setEditingCategory(null);
      setIsCategoryDialogOpen(false);
    } catch (error) {
      alert('Failed to save category. Please try again.');
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    // Check if category has subcategories
    const categorySubcategories = subcategories.filter(sub => sub.categoryId === categoryId);
    if (categorySubcategories.length > 0) {
      alert(`Cannot delete category. It has ${categorySubcategories.length} subcategory(ies). Please delete all subcategories first.`);
      return;
    }

    if (confirm('Are you sure you want to delete this category?')) {
      try {
        await apiStore.deleteCategory(categoryId);
        
        // Clear cache
        apiStore.clearCache('categories');
        apiStore.clearCache(`subcategories-${categoryId}`);
        apiStore.clearCache(`products-${categoryId}`);
        
        // Refresh data
        const [categoriesData, productsData] = await Promise.all([
          apiStore.getAllCategories(),
          apiStore.getAllProducts()
        ]);
        setCategories(categoriesData);
        setProducts(productsData);
      } catch (error) {
        alert('Failed to delete category. Please try again.');
      }
    }
  };

  // Toggle product status
  const toggleProductStatus = async (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      try {
        await apiStore.updateProduct(productId, { isActive: !product.isActive });
        
        // Clear cache
        apiStore.clearCache('products');
        if (product.categoryId) {
          apiStore.clearCache(`products-${product.categoryId}`);
        }
        
        // Refresh data
        const [categoriesData, productsData, salesData] = await Promise.all([
          apiStore.getAllCategories(),
          apiStore.getAllProducts(),
          apiStore.getSales()
        ]);
        setProducts(productsData);
        setCategories(categoriesData);
        setSales(salesData);
      } catch (error) {
        alert('Failed to update product status. Please try again.');
      }
    }
  };

  // Toggle category status
  const toggleCategoryStatus = async (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      try {
        await apiStore.updateCategory(categoryId, { isActive: !category.isActive });
        
        // Clear cache
        apiStore.clearCache('categories');
        apiStore.clearCache(`subcategories-${categoryId}`);
        
        // Refresh data
        const [categoriesData, productsData] = await Promise.all([
          apiStore.getAllCategories(),
          apiStore.getAllProducts()
        ]);
        setCategories(categoriesData);
        setProducts(productsData);
      } catch (error) {
        alert('Failed to update category status. Please try again.');
      }
    }
  };

  // Subcategory CRUD operations
  const handleAddSubcategory = () => {
    setEditingSubcategory(null);
    setSubcategoryForm({
      nameRu: '',
      nameTk: '',
      image: '',
      categoryId: '',
      isActive: true
    });
    setIsSubcategoryDialogOpen(true);
  };

  const handleEditSubcategory = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory);
    setSubcategoryForm({
      nameRu: subcategory.nameRu || subcategory.name || '',
      nameTk: subcategory.nameTk || subcategory.name || '',
      image: subcategory.image || '',
      categoryId: subcategory.categoryId,
      isActive: subcategory.isActive
    });
    setIsSubcategoryDialogOpen(true);
  };

  const handleSaveSubcategory = async () => {
    if (!subcategoryForm.nameRu || !subcategoryForm.nameTk || !subcategoryForm.categoryId) {
      alert('Please fill in both Russian and Turkmen subcategory names and select a category');
      return;
    }

    if (!subcategoryForm.image) {
      alert('Please upload an image for the subcategory');
      return;
    }

    const subcategoryData: Omit<Subcategory, 'id' | 'productCount'> = {
      name: subcategoryForm.nameRu, // Legacy fallback
      nameRu: subcategoryForm.nameRu.trim(),
      nameTk: subcategoryForm.nameTk.trim(),
      image: subcategoryForm.image,
      categoryId: subcategoryForm.categoryId,
      isActive: subcategoryForm.isActive
    };

    try {
      if (editingSubcategory) {
        await apiStore.updateSubcategory(editingSubcategory.id, subcategoryData);
        // Clear cache
        apiStore.clearCache('subcategories');
        apiStore.clearCache(`subcategories-${subcategoryData.categoryId}`);
      } else {
        await apiStore.addSubcategory(subcategoryData);
        // Clear cache
        apiStore.clearCache('subcategories');
        apiStore.clearCache(`subcategories-${subcategoryData.categoryId}`);
      }

      // Refresh data
      const [subcategoriesData, productsData] = await Promise.all([
        apiStore.getAllSubcategories(),
        apiStore.getAllProducts()
      ]);
      setSubcategories(subcategoriesData);
      setProducts(productsData);

      // Reset form and close dialog
      setSubcategoryForm({
        nameRu: '',
        nameTk: '',
        image: '',
        categoryId: '',
        isActive: true
      });
      setEditingSubcategory(null);
      setIsSubcategoryDialogOpen(false);
    } catch (error) {
      alert('Failed to save subcategory. Please try again.');
    }
  };

  const handleDeleteSubcategory = async (subcategoryId: string) => {
    // Check if subcategory has products
    const subcategoryProducts = products.filter(p => p.subcategoryId === subcategoryId);
    if (subcategoryProducts.length > 0) {
      alert(`Cannot delete subcategory. It has ${subcategoryProducts.length} product(s). Please delete or move all products first.`);
      return;
    }

    if (confirm('Are you sure you want to delete this subcategory?')) {
      try {
        const subcategoryToDelete = subcategories.find(s => s.id === subcategoryId);
        await apiStore.deleteSubcategory(subcategoryId);
        
        // Clear cache
        apiStore.clearCache('subcategories');
        if (subcategoryToDelete?.categoryId) {
          apiStore.clearCache(`subcategories-${subcategoryToDelete.categoryId}`);
        }
        
        // Refresh data
        const [subcategoriesData, productsData] = await Promise.all([
          apiStore.getAllSubcategories(),
          apiStore.getAllProducts()
        ]);
        setSubcategories(subcategoriesData);
        setProducts(productsData);
      } catch (error) {
        alert('Failed to delete subcategory. Please try again.');
      }
    }
  };

  const toggleSubcategoryStatus = async (subcategoryId: string) => {
    const subcategory = subcategories.find(s => s.id === subcategoryId);
    if (subcategory) {
      try {
        await apiStore.updateSubcategory(subcategoryId, { isActive: !subcategory.isActive });
        
        // Clear cache
        apiStore.clearCache('subcategories');
        apiStore.clearCache(`subcategories-${subcategory.categoryId}`);
        
        // Refresh data
        const [subcategoriesData, productsData] = await Promise.all([
          apiStore.getAllSubcategories(),
          apiStore.getAllProducts()
        ]);
        setSubcategories(subcategoriesData);
        setProducts(productsData);
      } catch (error) {
        alert('Failed to update subcategory status. Please try again.');
      }
    }
  };

  // Set CRUD operations
  const handleAddSet = () => {
    setEditingSet(null);
    setSetForm({
      nameRu: '',
      nameTk: '',
      descriptionRu: '',
      descriptionTk: '',
      image: '',
      displayCategoryId: '',
      filterCategoryId: '',
      productIds: [],
      price: 0,
      isActive: true
    });
    setIsSetDialogOpen(true);
  };

  const handleEditSet = (set: Set) => {
    setEditingSet(set);
    setSetForm({
      nameRu: set.nameRu || set.name || '',
      nameTk: set.nameTk || set.name || '',
      descriptionRu: set.descriptionRu || set.description || '',
      descriptionTk: set.descriptionTk || set.description || '',
      image: set.image || '',
      displayCategoryId: (set as any).displayCategoryId || set.categoryId || '',
      filterCategoryId: '',
      productIds: set.productIds || [],
      price: set.price || 0,
      isActive: set.isActive
    });
    setIsSetDialogOpen(true);
  };

  const handleSaveSet = async () => {
    if (!setForm.nameRu || !setForm.nameTk) {
      alert('Please fill in both Russian and Turkmen set names');
      return;
    }
    if (!setForm.image) {
      alert('Please upload a set image');
      return;
    }
    if (!setForm.displayCategoryId) {
      alert('Please select a display category');
      return;
    }
    if (!setForm.productIds || setForm.productIds.length === 0) {
      alert('Please select at least one product for the set');
      return;
    }
    if (!setForm.price || setForm.price <= 0) {
      alert('Please enter a valid price for the set');
      return;
    }

    const setData: Omit<Set, 'id' | 'productCount'> = {
      name: setForm.nameRu, // Legacy fallback
      nameRu: setForm.nameRu.trim(),
      nameTk: setForm.nameTk.trim(),
      description: setForm.descriptionRu || undefined, // Legacy fallback
      descriptionRu: setForm.descriptionRu?.trim() || undefined,
      descriptionTk: setForm.descriptionTk?.trim() || undefined,
      image: setForm.image,
      categoryId: setForm.displayCategoryId, // Keep for backward compatibility
      displayCategoryId: setForm.displayCategoryId,
      productIds: setForm.productIds,
      price: Number(setForm.price),
      isActive: setForm.isActive
    };

    try {
      if (editingSet) {
        await apiStore.updateSet(editingSet.id, setData);
        // Clear cache
        apiStore.clearCache('sets');
        if (setData.categoryId) {
          apiStore.clearCache(`sets-${setData.categoryId}`);
        }
      } else {
        await apiStore.addSet(setData);
        // Clear cache
        apiStore.clearCache('sets');
        if (setData.categoryId) {
          apiStore.clearCache(`sets-${setData.categoryId}`);
        }
      }

      // Refresh data
      const setsData = await apiStore.getAllSets();
      setSets(setsData);

      // Reset form and close dialog
      setSetForm({
        nameRu: '',
        nameTk: '',
        descriptionRu: '',
        descriptionTk: '',
        image: '',
        displayCategoryId: '',
        filterCategoryId: '',
        productIds: [],
        price: 0,
        isActive: true
      });
      setEditingSet(null);
      setIsSetDialogOpen(false);
    } catch (error) {
      alert('Failed to save set. Please try again.');
    }
  };

  const handleDeleteSet = async (setId: string) => {
    if (confirm('Are you sure you want to delete this set?')) {
      try {
        const setToDelete = sets.find(s => s.id === setId);
        await apiStore.deleteSet(setId);
        
        // Clear cache
        apiStore.clearCache('sets');
        if (setToDelete?.categoryId) {
          apiStore.clearCache(`sets-${setToDelete.categoryId}`);
        }
        
        const setsData = await apiStore.getAllSets();
        setSets(setsData);
      } catch (error) {
        alert('Failed to delete set. Please try again.');
      }
    }
  };

  const toggleSetStatus = async (setId: string) => {
    const set = sets.find(s => s.id === setId);
    if (set) {
      try {
        await apiStore.updateSet(setId, { isActive: !set.isActive });
        
        // Clear cache
        apiStore.clearCache('sets');
        apiStore.clearCache(`sets-${set.categoryId}`);
        
        const setsData = await apiStore.getAllSets();
        setSets(setsData);
      } catch (error) {
        alert('Failed to update set status. Please try again.');
      }
    }
  };

  // Sale CRUD operations
  const handleAddSale = () => {
    setEditingSale(null);
    setSaleForm({
      productIds: [],
      isActive: true
    });
    setIsSaleDialogOpen(true);
  };

  const handleEditSale = (sale: Sale) => {
    setEditingSale(sale);
    setSaleForm({
      productIds: sale.productIds || [],
      isActive: sale.isActive
    });
    setIsSaleDialogOpen(true);
  };

  const handleSaveSale = async () => {
    if (!saleForm.productIds || saleForm.productIds.length === 0) {
      alert('Please select at least one product with discount');
      return;
    }

    const saleData: Omit<Sale, 'id'> = {
      productIds: saleForm.productIds,
      isActive: saleForm.isActive
    };

    try {
      if (editingSale) {
        await apiStore.updateSale(editingSale.id, saleData);
        // Clear cache
        apiStore.clearCache('sales');
      } else {
        await apiStore.addSale(saleData);
        // Clear cache
        apiStore.clearCache('sales');
      }

      // Refresh data
      const salesData = await apiStore.getSales();
      setSales(salesData);

      // Reset form and close dialog
      setSaleForm({
        productIds: [],
        isActive: true
      });
      setEditingSale(null);
      setIsSaleDialogOpen(false);
      
      setNotification({
        type: 'success',
        message: `Sale ${editingSale ? 'updated' : 'added'} successfully!`
      });
    } catch (error) {
      setNotification({
        type: 'error',
        message: 'Failed to save sale. Please try again.'
      });
    }
  };

  const handleDeleteSale = async (saleId: string) => {
    if (confirm('Are you sure you want to delete this sale?')) {
      try {
        await apiStore.deleteSale(saleId);
        
        // Clear cache
        apiStore.clearCache('sales');
        
        const salesData = await apiStore.getSales();
        setSales(salesData);
      } catch (error) {
        alert('Failed to delete sale. Please try again.');
      }
    }
  };

  const toggleSaleStatus = async (saleId: string) => {
    const sale = sales.find(s => s.id === saleId);
    if (sale) {
      try {
        await apiStore.updateSale(saleId, { isActive: !sale.isActive });
        
        // Clear cache
        apiStore.clearCache('sales');
        
        const salesData = await apiStore.getSales();
        setSales(salesData);
      } catch (error) {
        alert('Failed to update sale status. Please try again.');
      }
    }
  };

  // Reset data
  const handleResetData = async () => {
    if (confirm('Are you sure you want to reset all data to initial state? This cannot be undone.')) {
      try {
        await apiStore.resetToInitialData();
        
        // Clear all cache
        apiStore.clearCache();
        
        // Refresh data
        const [categoriesData, productsData] = await Promise.all([
          apiStore.getAllCategories(),
          apiStore.getAllProducts()
        ]);
        setCategories(categoriesData);
        setProducts(productsData);
        alert('Data has been reset to initial state.');
      } catch (error) {
        alert('Failed to reset data. Please try again.');
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) + ' TMT';
  };

  return (
    <div className="min-h-screen bg-background">
      {isAuthed ? (
        <>
          <Navigation />
          
          <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Manage your furniture store categories and products</p>
          </div>
          <div className="flex gap-4 mt-4 md:mt-0">
            <Button onClick={handleResetData} variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
              Reset Data
            </Button>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>

        {/* Tabs for different sections */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="subcategories">Subcategories</TabsTrigger>
            <TabsTrigger value="sets">Sets</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="sales">Sales</TabsTrigger>
          </TabsList>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                  <CardTitle>Manage Categories ({categories.length})</CardTitle>
              <Button onClick={handleAddCategory} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => {
                // Calculate actual product count from products array
                const actualProductCount = products.filter(p => 
                  p.categoryId === category.id && 
                  p.isActive !== false
                ).length;
                
                return (
                <div key={category.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {getTranslatedName(category, language)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        ({actualProductCount} products)
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleCategoryStatus(category.id)}
                        className="p-1"
                      >
                        {category.isActive ? (
                          <Eye className="h-4 w-4 text-green-600" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditCategory(category)}
                        className="p-1"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteCategory(category.id)}
                        className="p-1 text-red-600 hover:text-red-700"
                        disabled={subcategories.filter(sub => sub.categoryId === category.id).length > 0}
                        title={subcategories.filter(sub => sub.categoryId === category.id).length > 0 ? 'Cannot delete category with subcategories' : 'Delete category'}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
          </TabsContent>

          {/* Subcategories Tab */}
          <TabsContent value="subcategories">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                  <CardTitle>Manage Subcategories ({subcategories.length})</CardTitle>
                  <Button onClick={handleAddSubcategory} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Subcategory
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {subcategories.map((subcategory) => {
                    const parentCategory = categories.find(c => c.id === subcategory.categoryId);
                    return (
                      <div key={subcategory.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2 gap-4">
                          {subcategory.image && (
                            <div className="w-20 h-20 flex-shrink-0">
                              <img
                                src={subcategory.image}
                                alt={getTranslatedName(subcategory, language)}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            </div>
                          )}
                          <div className="flex flex-col gap-1 flex-1">
                            <Badge variant="outline" className="w-fit">
                              {getTranslatedName(subcategory, language)}
                            </Badge>
                            {parentCategory && (
                              <span className="text-xs text-gray-500">
                                Category: {getTranslatedName(parentCategory, language)}
                              </span>
                            )}
                            <span className="text-sm text-gray-500">
                              ({subcategory.productCount || 0} products)
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleSubcategoryStatus(subcategory.id)}
                              className="p-1"
                            >
                              {subcategory.isActive ? (
                                <Eye className="h-4 w-4 text-green-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-gray-400" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditSubcategory(subcategory)}
                              className="p-1"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteSubcategory(subcategory.id)}
                              className="p-1 text-red-600 hover:text-red-700"
                              disabled={(subcategory.productCount || 0) > 0}
                              title={(subcategory.productCount || 0) > 0 ? 'Cannot delete subcategory with products' : 'Delete subcategory'}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sets Tab */}
          <TabsContent value="sets">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Manage Sets ({sets.length})</CardTitle>
                  <Button onClick={handleAddSet} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Set
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sets.map((set) => (
                    <div key={set.id} className="border rounded-lg p-4">
                      {set.image && (
                        <div className="aspect-video mb-3">
                          <img
                            src={set.image}
                            alt={getTranslatedName(set, language)}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      )}
                      <div className="space-y-2">
                        <h3 className="font-semibold text-sm line-clamp-2">{getTranslatedName(set, language)}</h3>
                        {getTranslatedDescription(set, language) && (
                          <p className="text-xs text-gray-500 line-clamp-2">{getTranslatedDescription(set, language)}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <Badge variant={set.isActive ? "default" : "secondary"}>
                            {set.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleSetStatus(set.id)}
                              className="p-1"
                            >
                              {set.isActive ? (
                                <Eye className="h-4 w-4 text-green-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-gray-400" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditSet(set)}
                              className="p-1"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteSet(set.id)}
                              className="p-1 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Manage Products ({products.length})</CardTitle>
              <Button onClick={handleAddProduct} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {products.map((product) => {
                    const productCategory = categories.find(c => c.id === product.categoryId);
                    return (
                <div key={product.id} className="border rounded-lg p-4">
                        <div className="aspect-square mb-3 relative">
                    <img
                      src={product.image}
                            alt={getTranslatedName(product, language)}
                      className="w-full h-full object-cover rounded-lg"
                    />
                          {product.hasDiscount && product.discountPercent && (
                            <Badge className="absolute bottom-2 right-2 bg-red-600 text-white">
                              {product.discountPercent}% OFF
                            </Badge>
                          )}
                  </div>
                  <div className="space-y-2">
                          <h3 className="font-semibold text-sm line-clamp-2">{getTranslatedName(product, language)}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[rgb(84,29,122)]">
                        {formatPrice(product.price)}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleProductStatus(product.id)}
                          className="p-1"
                        >
                          {product.isActive ? (
                            <Eye className="h-4 w-4 text-green-600" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditProduct(product)}
                          className="p-1"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-1 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                          {productCategory && (
                    <div className="text-xs text-gray-500">
                              {getTranslatedName(productCategory, language)}
                    </div>
                          )}
                  </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sales Tab */}
          <TabsContent value="sales">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Manage Sales ({sales.length})</CardTitle>
                  <Button onClick={handleAddSale} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sale
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sales.map((sale) => {
                    const saleProducts = products.filter(p => sale.productIds?.includes(p.id));
                    return (
                      <div key={sale.id} className="border rounded-lg p-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-sm">
                              {saleProducts.length} Product{saleProducts.length !== 1 ? 's' : ''} on Sale
                            </h3>
                            <Badge variant={sale.isActive ? "default" : "secondary"}>
                              {sale.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          {saleProducts.length > 0 && (
                            <div className="grid grid-cols-2 gap-2 mb-2">
                              {saleProducts.slice(0, 4).map((product) => (
                                <div key={product.id} className="relative">
                                  <img
                                    src={product.image}
                                    alt={getTranslatedName(product, language)}
                                    className="w-full h-20 object-cover rounded"
                                  />
                                  {product.discountPercent && (
                                    <Badge className="absolute top-1 right-1 bg-red-600 text-white text-xs">
                                      {product.discountPercent}%
                                    </Badge>
                                  )}
                </div>
              ))}
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => toggleSaleStatus(sale.id)}
                                className="p-1"
                              >
                                {sale.isActive ? (
                                  <Eye className="h-4 w-4 text-green-600" />
                                ) : (
                                  <EyeOff className="h-4 w-4 text-gray-400" />
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleEditSale(sale)}
                                className="p-1"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteSale(sale.id)}
                                className="p-1 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
            </div>
          </CardContent>
        </Card>
          </TabsContent>
        </Tabs>

        {/* Product Dialog */}
        <Dialog open={isProductDialogOpen} onOpenChange={(open) => {
          if (!isSavingProduct) {
            setIsProductDialogOpen(open);
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {isSavingProduct && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-[rgb(84,29,122)]" />
                  <p className="text-sm text-gray-600">Saving product...</p>
                </div>
              </div>
            )}
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nameRu">Product Name (Russian) *</Label>
                <Input
                  id="nameRu"
                  value={productForm.nameRu}
                  onChange={(e) => setProductForm({ ...productForm, nameRu: e.target.value })}
                  placeholder="Введите название продукта"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nameTk">Product Name (Turkmen) *</Label>
                <Input
                  id="nameTk"
                  value={productForm.nameTk}
                  onChange={(e) => setProductForm({ ...productForm, nameTk: e.target.value })}
                  placeholder="Önümiň adyny giriziň"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (Final price after discount) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                  placeholder="Enter price"
                />
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label>Product Images (First image will be used as main product image)</Label>
                <MultipleImageUpload
                  images={productForm.images}
                  onChange={(images) => setProductForm({ ...productForm, images })}
                  maxImages={5}
                />
              </div>
              {/* Category selector */}
              <div className="space-y-2">
                <Label htmlFor="categoryId">Category *</Label>
                <Select
                  value={productForm.categoryId}
                  onValueChange={(value) => setProductForm({ ...productForm, categoryId: value, subcategoryId: '' })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {getTranslatedName(category, language)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subcategoryId">Subcategory</Label>
                <Select
                  value={productForm.subcategoryId}
                  onValueChange={(value) => setProductForm({ ...productForm, subcategoryId: value })}
                  disabled={!productForm.categoryId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={productForm.categoryId ? "Select subcategory" : "Select category first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {subcategories
                      .filter(sub => sub.categoryId === productForm.categoryId)
                      .map((subcategory) => (
                        <SelectItem key={subcategory.id} value={subcategory.id}>
                          {getTranslatedName(subcategory, language)}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="descriptionRu">Description (Russian) *</Label>
                <Textarea
                  id="descriptionRu"
                  value={productForm.descriptionRu}
                  onChange={(e) => setProductForm({ ...productForm, descriptionRu: e.target.value })}
                  placeholder="Введите описание продукта"
                  rows={3}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="descriptionTk">Description (Turkmen) *</Label>
                <Textarea
                  id="descriptionTk"
                  value={productForm.descriptionTk}
                  onChange={(e) => setProductForm({ ...productForm, descriptionTk: e.target.value })}
                  placeholder="Önümiň düşündirişini giriziň"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="width">Width (mm)</Label>
                <Input
                  id="width"
                  type="number"
                  value={productForm.width}
                  onChange={(e) => setProductForm({ ...productForm, width: Number(e.target.value) })}
                  placeholder="e.g., 846"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="depth">Depth (mm)</Label>
                <Input
                  id="depth"
                  type="number"
                  value={productForm.depth}
                  onChange={(e) => setProductForm({ ...productForm, depth: Number(e.target.value) })}
                  placeholder="e.g., 510"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height">Height (mm)</Label>
                <Input
                  id="height"
                  type="number"
                  value={productForm.height}
                  onChange={(e) => setProductForm({ ...productForm, height: Number(e.target.value) })}
                  placeholder="e.g., 1020"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (g)</Label>
                <Input
                  id="weight"
                  type="number"
                  value={productForm.weight}
                  onChange={(e) => setProductForm({ ...productForm, weight: Number(e.target.value) })}
                  placeholder="e.g., 85500"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="inStock"
                  checked={productForm.inStock}
                  onCheckedChange={(checked) => setProductForm({ ...productForm, inStock: checked })}
                />
                <Label htmlFor="inStock">In Stock</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={productForm.isActive}
                  onCheckedChange={(checked) => setProductForm({ ...productForm, isActive: checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
              
              {/* Discount Section */}
              <div className="md:col-span-2 space-y-4 border-t pt-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="hasDiscount"
                    checked={productForm.hasDiscount}
                    onCheckedChange={(checked) => setProductForm({ ...productForm, hasDiscount: checked, discountPercent: checked ? productForm.discountPercent : 0 })}
                  />
                  <Label htmlFor="hasDiscount">Enable Discount</Label>
                </div>
                {productForm.hasDiscount && (
                  <div className="space-y-2">
                    <Label htmlFor="discountPercent">Discount Percentage (%) *</Label>
                    <Input
                      id="discountPercent"
                      type="number"
                      min="1"
                      max="100"
                      value={productForm.discountPercent}
                      onChange={(e) => setProductForm({ ...productForm, discountPercent: Number(e.target.value) })}
                      placeholder="e.g., 25"
                    />
                  </div>
                )}
              </div>

              {/* Custom Specs Section */}
              <div className="md:col-span-2 space-y-4 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label>Custom Specifications (Optional)</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={addCustomSpec}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Spec
                  </Button>
                </div>
                {productForm.customSpecs.map((spec) => (
                  <div key={spec.id} className="border rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label className="text-sm">Spec Name (Russian) *</Label>
                        <Input
                          placeholder="Название характеристики"
                          value={spec.nameRu}
                          onChange={(e) => updateCustomSpec(spec.id, 'nameRu', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm">Spec Name (Turkmen) *</Label>
                        <Input
                          placeholder="Aýratynlyk ady"
                          value={spec.nameTk}
                          onChange={(e) => updateCustomSpec(spec.id, 'nameTk', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label className="text-sm">Spec Value (Russian) *</Label>
                        <Input
                          placeholder="Значение характеристики"
                          value={spec.valueRu}
                          onChange={(e) => updateCustomSpec(spec.id, 'valueRu', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm">Spec Value (Turkmen) *</Label>
                        <Input
                          placeholder="Aýratynlyk bahasy"
                          value={spec.valueTk}
                          onChange={(e) => updateCustomSpec(spec.id, 'valueTk', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeCustomSpec(spec.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
                {productForm.customSpecs.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No custom specifications added. Click "Add Spec" to add one. (Optional)
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button 
                variant="outline" 
                onClick={() => setIsProductDialogOpen(false)}
                disabled={isSavingProduct}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSaveProduct} 
                className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90"
                disabled={isSavingProduct}
              >
                {isSavingProduct ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {editingProduct ? 'Update' : 'Add'} Product
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Sale Dialog */}
        <Dialog open={isSaleDialogOpen} onOpenChange={setIsSaleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSale ? 'Edit Sale' : 'Add New Sale'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Select Products with Discounts *</Label>
                <p className="text-sm text-gray-500 mb-3">
                  Choose products that have discounts to display in the sales carousel
                </p>
                <div className="border rounded-lg p-4 max-h-96 overflow-y-auto">
                  {(() => {
                    // Get all product IDs that are already in active sales (excluding current sale being edited)
                    const alreadyInSales = new Set<string>();
                    sales.forEach(sale => {
                      if (sale.isActive && sale.id !== editingSale?.id && sale.productIds) {
                        sale.productIds.forEach(productId => alreadyInSales.add(productId));
                      }
                    });
                    
                    // Filter products: must have discount AND not be in other active sales
                    const availableProducts = products.filter(p => 
                      p.hasDiscount && 
                      p.discountPercent && 
                      !alreadyInSales.has(p.id)
                    );
                    
                    return availableProducts.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">
                        {products.filter(p => p.hasDiscount && p.discountPercent).length === 0
                          ? 'No products with discounts found. Please add discounts to products first.'
                          : 'All products with discounts are already in active sales. Please deactivate other sales or add more products with discounts.'}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {availableProducts.map((product) => (
                          <div key={product.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                            <input
                              type="checkbox"
                              id={`sale-product-${product.id}`}
                              checked={saleForm.productIds.includes(product.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSaleForm({
                                    ...saleForm,
                                    productIds: [...saleForm.productIds, product.id]
                                  });
                                } else {
                                  setSaleForm({
                                    ...saleForm,
                                    productIds: saleForm.productIds.filter(id => id !== product.id)
                                  });
                                }
                              }}
                              className="w-4 h-4 text-[rgb(84,29,122)] border-gray-300 rounded focus:ring-[rgb(84,29,122)]"
                            />
                            <label
                              htmlFor={`sale-product-${product.id}`}
                              className="flex-1 cursor-pointer flex items-center gap-3"
                            >
                              {product.image && (
                                <img
                                  src={product.image}
                                  alt={getTranslatedName(product, language)}
                                  className="w-12 h-12 object-cover rounded"
                                />
                              )}
                              <div className="flex-1">
                                <div className="font-medium text-sm">
                                  {getTranslatedName(product, language)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {product.discountPercent}% OFF
                                </div>
                              </div>
                            </label>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="saleActive"
                  checked={saleForm.isActive}
                  onCheckedChange={(checked) => setSaleForm({ ...saleForm, isActive: checked })}
                />
                <Label htmlFor="saleActive">Active</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsSaleDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveSale} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                <Save className="h-4 w-4 mr-2" />
                {editingSale ? 'Update' : 'Add'} Sale
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Category Dialog */}
        <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="categoryNameRu">Category Name (Russian) *</Label>
                <Input
                  id="categoryNameRu"
                  value={categoryForm.nameRu}
                  onChange={(e) => setCategoryForm({ ...categoryForm, nameRu: e.target.value })}
                  placeholder="Введите название категории"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoryNameTk">Category Name (Turkmen) *</Label>
                <Input
                  id="categoryNameTk"
                  value={categoryForm.nameTk}
                  onChange={(e) => setCategoryForm({ ...categoryForm, nameTk: e.target.value })}
                  placeholder="Kategoriýanyň adyny giriziň"
                />
              </div>
              <div className="space-y-2">
                <SimpleImageUpload
                  value={categoryForm.image}
                  onChange={(url) => setCategoryForm({ ...categoryForm, image: url })}
                  label="Category Image (Optional - will use subcategory image if not set)"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="categoryActive"
                  checked={categoryForm.isActive}
                  onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, isActive: checked })}
                />
                <Label htmlFor="categoryActive">Active</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveCategory} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                <Save className="h-4 w-4 mr-2" />
                {editingCategory ? 'Update' : 'Add'} Category
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Subcategory Dialog */}
        <Dialog open={isSubcategoryDialogOpen} onOpenChange={setIsSubcategoryDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSubcategory ? 'Edit Subcategory' : 'Add New Subcategory'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subcategoryNameRu">Subcategory Name (Russian) *</Label>
                <Input
                  id="subcategoryNameRu"
                  value={subcategoryForm.nameRu}
                  onChange={(e) => setSubcategoryForm({ ...subcategoryForm, nameRu: e.target.value })}
                  placeholder="Введите название подкатегории"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subcategoryNameTk">Subcategory Name (Turkmen) *</Label>
                <Input
                  id="subcategoryNameTk"
                  value={subcategoryForm.nameTk}
                  onChange={(e) => setSubcategoryForm({ ...subcategoryForm, nameTk: e.target.value })}
                  placeholder="Kiçi kategoriýanyň adyny giriziň"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subcategoryCategoryId">Category *</Label>
                <Select
                  value={subcategoryForm.categoryId}
                  onValueChange={(value) => setSubcategoryForm({ ...subcategoryForm, categoryId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {getTranslatedName(category, language)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <SimpleImageUpload
                  value={subcategoryForm.image}
                  onChange={(url) => setSubcategoryForm({ ...subcategoryForm, image: url })}
                  label="Subcategory Image *"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="subcategoryActive"
                  checked={subcategoryForm.isActive}
                  onCheckedChange={(checked) => setSubcategoryForm({ ...subcategoryForm, isActive: checked })}
                />
                <Label htmlFor="subcategoryActive">Active</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsSubcategoryDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveSubcategory} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                <Save className="h-4 w-4 mr-2" />
                {editingSubcategory ? 'Update' : 'Add'} Subcategory
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Set Dialog */}
        <Dialog open={isSetDialogOpen} onOpenChange={setIsSetDialogOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSet ? 'Edit Set' : 'Add New Set'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="setNameRu">Set Name (Russian) *</Label>
                <Input
                  id="setNameRu"
                  value={setForm.nameRu}
                  onChange={(e) => setSetForm({ ...setForm, nameRu: e.target.value })}
                  placeholder="Введите название набора"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setNameTk">Set Name (Turkmen) *</Label>
                <Input
                  id="setNameTk"
                  value={setForm.nameTk}
                  onChange={(e) => setSetForm({ ...setForm, nameTk: e.target.value })}
                  placeholder="Toplumyň adyny giriziň"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setDescriptionRu">Description (Russian)</Label>
                <Textarea
                  id="setDescriptionRu"
                  value={setForm.descriptionRu}
                  onChange={(e) => setSetForm({ ...setForm, descriptionRu: e.target.value })}
                  placeholder="Введите описание набора"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setDescriptionTk">Description (Turkmen)</Label>
                <Textarea
                  id="setDescriptionTk"
                  value={setForm.descriptionTk}
                  onChange={(e) => setSetForm({ ...setForm, descriptionTk: e.target.value })}
                  placeholder="Toplumyň düşündirişini giriziň"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <SimpleImageUpload
                  value={setForm.image}
                  onChange={(url) => setSetForm({ ...setForm, image: url })}
                  label="Set Image *"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setPrice">Price (TMT) *</Label>
                <Input
                  id="setPrice"
                  type="number"
                  value={setForm.price}
                  onChange={(e) => setSetForm({ ...setForm, price: Number(e.target.value) })}
                  placeholder="Enter set price"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setDisplayCategoryId">Display Category *</Label>
                <p className="text-sm text-gray-500 mb-2">
                  Select the category where this set should be displayed
                </p>
                <Select
                  value={setForm.displayCategoryId}
                  onValueChange={(value) => setSetForm({ ...setForm, displayCategoryId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select display category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {getTranslatedName(category, language)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Select Products *</Label>
                <p className="text-sm text-gray-500 mb-2">
                  Choose products from any category to include in this set
                </p>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="filterCategory" className="text-sm font-normal">Filter by Category (Optional)</Label>
                    <Select
                      value={setForm.filterCategoryId || 'all'}
                      onValueChange={(value) => setSetForm({ ...setForm, filterCategoryId: value === 'all' ? '' : value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {getTranslatedName(category, language)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="border rounded-lg p-4 max-h-96 overflow-y-auto">
                    {products.filter(p => {
                      if (!p.isActive) return false;
                      if (setForm.filterCategoryId) {
                        return p.categoryId === setForm.filterCategoryId;
                      }
                      return true;
                    }).length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">
                        {setForm.filterCategoryId 
                          ? 'No active products found in this category.'
                          : 'No active products found.'}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {products
                          .filter(p => {
                            if (!p.isActive) return false;
                            if (setForm.filterCategoryId) {
                              return p.categoryId === setForm.filterCategoryId;
                            }
                            return true;
                          })
                          .map((product) => {
                            const productCategory = categories.find(c => c.id === product.categoryId);
                            return (
                              <div key={product.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                                <input
                                  type="checkbox"
                                  id={`set-product-${product.id}`}
                                  checked={setForm.productIds.includes(product.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSetForm({
                                        ...setForm,
                                        productIds: [...setForm.productIds, product.id]
                                      });
                                    } else {
                                      setSetForm({
                                        ...setForm,
                                        productIds: setForm.productIds.filter(id => id !== product.id)
                                      });
                                    }
                                  }}
                                  className="w-4 h-4 text-[rgb(84,29,122)] border-gray-300 rounded focus:ring-[rgb(84,29,122)]"
                                />
                                <label
                                  htmlFor={`set-product-${product.id}`}
                                  className="flex-1 cursor-pointer flex items-center gap-3"
                                >
                                  {product.image && (
                                    <img
                                      src={product.image}
                                      alt={getTranslatedName(product, language)}
                                      className="w-12 h-12 object-cover rounded"
                                    />
                                  )}
                                  <div className="flex-1">
                                    <div className="font-medium text-sm">
                                      {getTranslatedName(product, language)}
                                    </div>
                                    <div className="text-xs text-gray-500 flex items-center gap-2">
                                      <span>
                                        {new Intl.NumberFormat('en-US', {
                                          minimumFractionDigits: 0,
                                          maximumFractionDigits: 0
                                        }).format(product.price)} TMT
                                      </span>
                                      {productCategory && (
                                        <span className="text-gray-400">•</span>
                                      )}
                                      {productCategory && (
                                        <span className="text-gray-400">
                                          {getTranslatedName(productCategory, language)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </label>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {setForm.productIds.length > 0 && (
                <div className="space-y-2">
                  <Label>{t('Selected Products Preview')} ({setForm.productIds.length})</Label>
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {setForm.productIds.map((productId) => {
                        const product = products.find(p => p.id === productId);
                        if (!product) return null;
                        const productCategory = categories.find(c => c.id === product.categoryId);
                        return (
                          <div key={productId} className="flex items-center gap-3 p-2 bg-white rounded border">
                            {product.image && (
                              <img
                                src={product.image}
                                alt={getTranslatedName(product, language)}
                                className="w-16 h-16 object-cover rounded"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">
                                {getTranslatedName(product, language)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Intl.NumberFormat('en-US', {
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0
                                }).format(product.price)} TMT
                              </div>
                              {productCategory && (
                                <div className="text-xs text-gray-400 mt-1">
                                  {getTranslatedName(productCategory, language)}
                                </div>
                              )}
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setSetForm({
                                  ...setForm,
                                  productIds: setForm.productIds.filter(id => id !== productId)
                                });
                              }}
                              className="text-red-600 hover:text-red-700 p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-center space-x-2">
                <Switch
                  id="setActive"
                  checked={setForm.isActive}
                  onCheckedChange={(checked) => setSetForm({ ...setForm, isActive: checked })}
                />
                <Label htmlFor="setActive">Active</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsSetDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveSet} className="bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                <Save className="h-4 w-4 mr-2" />
                {editingSet ? 'Update' : 'Add'} Set
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Notification Modal */}
        {notification && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center">
            {/* Blurred backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setNotification(null)} />
            
            {/* Notification card */}
            <div className="relative bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 z-10">
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 ${notification.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                  {notification.type === 'success' ? (
                    <CheckCircle2 className="h-8 w-8" />
                  ) : (
                    <XCircle className="h-8 w-8" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className={`text-lg font-semibold mb-2 ${notification.type === 'success' ? 'text-green-900' : 'text-red-900'}`}>
                    {notification.type === 'success' ? 'Success' : 'Error'}
                  </h3>
                  <p className="text-gray-700">{notification.message}</p>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <Button
                  onClick={() => setNotification(null)}
                  className={notification.type === 'success' 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-red-600 hover:bg-red-700 text-white'}
                >
                  OK
                </Button>
              </div>
            </div>
          </div>
        )}
          </div>

          <Footer />
        </>
      ) : (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Admin Login</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="admin"
                    autoComplete="username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••"
                    autoComplete="current-password"
                  />
                </div>
                <Button type="submit" className="w-full bg-[rgb(84,29,122)] hover:bg-[rgb(84,29,122)]/90">
                  Login
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminPage;