// API-based data store for server persistence
export interface Product {
  id: string;
  name: string; // Legacy - will be replaced by translations
  nameRu: string; // Russian name
  nameTk: string; // Turkmen name
  price: number;
  image: string;
  images?: string[];
  description: string; // Legacy - will be replaced by translations
  descriptionRu: string; // Russian description
  descriptionTk: string; // Turkmen description
  inStock: boolean;
  categoryId: string; // Parent category ID
  subcategoryId: string; // Parent subcategory ID
  isActive: boolean;
  width?: number; // mm
  depth?: number; // mm
  weight?: number; // grams or kg depending on source
  height?: number; // mm
  material?: string; // free text from site
  attributes?: Record<string, string>; // All scraped attributes
  // Discount fields
  hasDiscount?: boolean;
  discountPercent?: number;
}

export interface Category {
  id: string;
  name: string; // Legacy - will be replaced by translations
  nameRu: string; // Russian name
  nameTk: string; // Turkmen name
  color: string;
  image?: string; // Optional image for category
  isActive: boolean;
  productCount: number;
}

export interface Sale {
  id: string;
  productIds: string[];
  isActive: boolean;
}

export interface Subcategory {
  id: string;
  name: string; // Legacy - will be replaced by translations
  nameRu: string; // Russian name
  nameTk: string; // Turkmen name
  image: string; // Required image for display
  categoryId: string; // Parent category ID
  isActive: boolean;
  productCount?: number;
}

export interface Set {
  id: string;
  name: string; // Legacy - will be replaced by translations
  nameRu: string; // Russian name
  nameTk: string; // Turkmen name
  description?: string; // Legacy
  descriptionRu?: string; // Russian description
  descriptionTk?: string; // Turkmen description
  image: string; // Required image for display
  categoryId: string; // Required parent category (legacy - kept for backward compatibility)
  displayCategoryId: string; // Category where this set should be displayed
  productIds: string[]; // Array of product IDs included in the set
  price: number; // Set price (can be different from sum of items)
  isActive: boolean;
  productCount?: number;
}

// Determine API URL based on environment or hostname
const getApiBaseUrl = () => {
  // Highest priority: explicit env var
  const envUrl = (import.meta as any)?.env?.VITE_API_BASE_URL as string | undefined;
  if (envUrl) return envUrl.replace(/\/$/, '');

  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocalhost = host === 'localhost' || host === '127.0.0.1';
    const isLanIp = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host);
    if (isLocalhost || isLanIp) {
      // When accessed over LAN, keep the same host for CORS simplicity
      const baseHost = isLocalhost ? 'localhost' : host;
      return `http://${baseHost}:3001/api`;
    }
  }
  // Fallback production URL
  return 'https://dogtasweb.pikir.biz/api';
};

const API_BASE_URL = getApiBaseUrl();

// API helper functions
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
      // Ensure CORS mode in browsers
      mode: typeof window !== 'undefined' ? 'cors' : (options as any).mode,
    });

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text().catch(() => '');

    if (!response.ok) {
      throw new Error(`API ${response.status} ${response.statusText} at ${url}\n${text.slice(0, 300)}`);
    }

    if (!contentType.includes('application/json')) {
      throw new Error(`Expected JSON from ${url} but got: ${contentType}\n${text.slice(0, 300)}`);
    }

    return JSON.parse(text);
  } catch (error) {
    throw error;
  }
};

// Cache for API responses
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper to get cached data or fetch new
const getCachedOrFetch = async <T>(key: string, fetcher: () => Promise<T>): Promise<T> => {
  const cached = cache.get(key);
  const now = Date.now();
  
  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.data as T;
  }
  
  const data = await fetcher();
  cache.set(key, { data, timestamp: now });
  return data;
};

// Clear cache for a specific key
const clearCache = (key: string) => {
  cache.delete(key);
};

// Clear all cache
const clearAllCache = () => {
  cache.clear();
};

// Data store class
class ApiStore {
  // Category methods
  async getCategories(): Promise<Category[]> {
    return await getCachedOrFetch('categories', () => apiCall('/categories'));
  }

  async getAllCategories(): Promise<Category[]> {
    return await this.getCategories();
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const categories = await this.getCategories();
    return categories.find(cat => cat.id === id);
  }

  async addCategory(category: Omit<Category, 'id' | 'productCount'>): Promise<Category> {
    return await apiCall('/categories', {
      method: 'POST',
      body: JSON.stringify(category),
    });
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    try {
      return await apiCall(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      return null;
    }
  }

  async deleteCategory(id: string): Promise<boolean> {
    try {
      await apiCall(`/categories/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Product methods
  async getProducts(): Promise<Product[]> {
    return await getCachedOrFetch('products', () => apiCall('/products'));
  }

  async getAllProducts(): Promise<Product[]> {
    return await this.getProducts();
  }

  async getProductById(id: string): Promise<Product | undefined> {
    try {
      return await apiCall(`/products/${id}`);
    } catch (error) {
      return undefined;
    }
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    const cacheKey = `products-${categoryId}`;
    return await getCachedOrFetch(cacheKey, async () => {
      const products = await this.getProducts();
      return products.filter(product => 
        product.categoryId === categoryId && product.isActive
      );
    });
  }

  async addProduct(product: Omit<Product, 'id'>): Promise<Product> {
    return await apiCall('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    try {
      return await apiCall(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      return null;
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    try {
      await apiCall(`/products/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Scrape product info from external URL (server-side fetch)
  async scrapeProduct(url: string): Promise<Partial<Product>> {
    return await apiCall('/scrape', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  // Batch import multiple product URLs into a single category
  async batchImport(urls: string[], categoryId: string): Promise<{ categoryId: string; total: number; imported: number; failed: number; results: any[]; }> {
    return await apiCall('/batch-import', {
      method: 'POST',
      body: JSON.stringify({ urls, categoryId }),
    });
  }

  // Search methods
  async searchProducts(query: string): Promise<Product[]> {
    const products = await this.getProducts();
    const lowercaseQuery = query.toLowerCase();
    return products.filter(product => 
      product.isActive && (
        (product.nameRu || '').toLowerCase().includes(lowercaseQuery) ||
        (product.nameTk || '').toLowerCase().includes(lowercaseQuery) ||
        (product.name || '').toLowerCase().includes(lowercaseQuery) ||
        (product.descriptionRu || '').toLowerCase().includes(lowercaseQuery) ||
        (product.descriptionTk || '').toLowerCase().includes(lowercaseQuery) ||
        (product.description || '').toLowerCase().includes(lowercaseQuery)
      )
    );
  }

  // Utility methods
  async resetToInitialData(): Promise<boolean> {
    try {
      await apiCall('/reset', {
        method: 'POST',
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      await apiCall('/health');
      return true;
    } catch (error) {
      return false;
    }
  }

  // Sale methods
  async getSales(): Promise<Sale[]> {
    return await getCachedOrFetch('sales', () => apiCall('/sales'));
  }

  async addSale(sale: Omit<Sale, 'id'>): Promise<Sale> {
    return await apiCall('/sales', {
      method: 'POST',
      body: JSON.stringify(sale),
    });
  }

  async updateSale(id: string, updates: Partial<Sale>): Promise<Sale | null> {
    try {
      return await apiCall(`/sales/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      return null;
    }
  }

  async deleteSale(id: string): Promise<boolean> {
    try {
      await apiCall(`/sales/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Subcategory methods
  async getSubcategories(): Promise<Subcategory[]> {
    return await getCachedOrFetch('subcategories', () => apiCall('/subcategories'));
  }

  async getAllSubcategories(): Promise<Subcategory[]> {
    return await this.getSubcategories();
  }

  async getSubcategoryById(id: string): Promise<Subcategory | undefined> {
    try {
      return await apiCall(`/subcategories/${id}`);
    } catch (error) {
      return undefined;
    }
  }

  async getSubcategoriesByCategory(categoryId: string): Promise<Subcategory[]> {
    const cacheKey = `subcategories-${categoryId}`;
    return await getCachedOrFetch(cacheKey, async () => {
      const subcategories = await this.getSubcategories();
      return subcategories.filter(sub => sub.categoryId === categoryId);
    });
  }

  async addSubcategory(subcategory: Omit<Subcategory, 'id'>): Promise<Subcategory> {
    return await apiCall('/subcategories', {
      method: 'POST',
      body: JSON.stringify(subcategory),
    });
  }

  async updateSubcategory(id: string, updates: Partial<Subcategory>): Promise<Subcategory | null> {
    try {
      return await apiCall(`/subcategories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      return null;
    }
  }

  async deleteSubcategory(id: string): Promise<boolean> {
    try {
      await apiCall(`/subcategories/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Set methods
  async getSets(): Promise<Set[]> {
    return await getCachedOrFetch('sets', () => apiCall('/sets'));
  }

  async getAllSets(): Promise<Set[]> {
    return await this.getSets();
  }
  
  // Cache management methods
  clearCache(key?: string) {
    if (key) {
      cache.delete(key);
    } else {
      cache.clear();
    }
  }

  async getSetsByCategory(categoryId: string): Promise<Set[]> {
    const cacheKey = `sets-${categoryId}`;
    return await getCachedOrFetch(cacheKey, async () => {
      const allSets = await this.getAllSets();
      return allSets.filter(set => set.categoryId === categoryId && set.isActive);
    });
  }

  async getSetById(id: string): Promise<Set | undefined> {
    try {
      return await apiCall(`/sets/${id}`);
    } catch (error) {
      return undefined;
    }
  }

  async addSet(set: Omit<Set, 'id'>): Promise<Set> {
    return await apiCall('/sets', {
      method: 'POST',
      body: JSON.stringify(set),
    });
  }

  async updateSet(id: string, updates: Partial<Set>): Promise<Set | null> {
    try {
      return await apiCall(`/sets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      return null;
    }
  }

  async deleteSet(id: string): Promise<boolean> {
    try {
      await apiCall(`/sets/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const apiStore = new ApiStore();

// Helper functions to get translated names/descriptions
export const getTranslatedName = (item: { name?: string; nameRu?: string; nameTk?: string }, language: 'ru' | 'tk'): string => {
  if (language === 'ru' && item.nameRu) return item.nameRu;
  if (language === 'tk' && item.nameTk) return item.nameTk;
  return item.name || item.nameRu || item.nameTk || '';
};

export const getTranslatedDescription = (item: { description?: string; descriptionRu?: string; descriptionTk?: string }, language: 'ru' | 'tk'): string => {
  if (language === 'ru' && item.descriptionRu) return item.descriptionRu;
  if (language === 'tk' && item.descriptionTk) return item.descriptionTk;
  return item.description || item.descriptionRu || item.descriptionTk || '';
};