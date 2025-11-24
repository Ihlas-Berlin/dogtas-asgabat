import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { initGA, trackPageView } from '@/utils/analytics';

const GoogleAnalytics = () => {
  const location = useLocation();
  const initialized = useRef(false);

  useEffect(() => {
    // Get GA measurement ID from environment variable
    const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    
    // Initialize GA only once on mount
    if (measurementId && !initialized.current) {
      initGA(measurementId);
      initialized.current = true;
    }
  }, []);

  useEffect(() => {
    // Track page view on route change
    const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    
    if (measurementId && initialized.current) {
      trackPageView(location.pathname + location.search, document.title);
    }
  }, [location]);

  return null;
};

export default GoogleAnalytics;

