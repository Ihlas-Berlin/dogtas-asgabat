import ReactGA from 'react-ga4';

// Initialize Google Analytics
export const initGA = (measurementId: string) => {
  if (measurementId) {
    ReactGA.initialize(measurementId);
  }
};

// Track page views
export const trackPageView = (path: string, title?: string) => {
  ReactGA.send({ 
    hitType: 'pageview', 
    page: path, 
    title: title || document.title 
  });
};

// Track custom events
export const trackEvent = (
  category: string,
  action: string,
  label?: string,
  value?: number
) => {
  ReactGA.event({
    category,
    action,
    label,
    value,
  });
};

// Track product views
export const trackProductView = (productId: string, productName: string) => {
  ReactGA.event({
    category: 'Product',
    action: 'View',
    label: productName,
    value: parseInt(productId) || 0,
  });
};

// Track category views
export const trackCategoryView = (categoryName: string) => {
  ReactGA.event({
    category: 'Category',
    action: 'View',
    label: categoryName,
  });
};

// Track search events
export const trackSearch = (searchTerm: string) => {
  ReactGA.event({
    category: 'Search',
    action: 'Search',
    label: searchTerm,
  });
};

