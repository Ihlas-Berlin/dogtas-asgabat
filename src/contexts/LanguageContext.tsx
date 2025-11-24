import React, { createContext, useContext, useState, useEffect } from 'react';
import { translateStatic } from '@/utils/translations';

type Language = 'ru' | 'tk';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => string;
  isLoading: boolean;
  forceUpdate: number; // Force re-render when language changes
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('app_language');
      if (stored === 'ru' || stored === 'tk') return stored;
    } catch {}
    return 'ru'; // Default to Russian
  });
  const [isLoading, setIsLoading] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);

  // Translation function for static content
  const t = (text: string): string => {
    return translateStatic(text, language);
  };

  // Handle language change
  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem('app_language', lang);
    } catch {}
    setForceUpdate(prev => prev + 1); // Force re-render
  };

  // Keep <html lang> in sync
  useEffect(() => {
    try {
      document.documentElement.setAttribute('lang', language);
    } catch {}
  }, [language]);

  // Apply translations to DOM elements (fallback for non-React elements)
  useEffect(() => {
    // Only operate within a dedicated non-react container if present
    const nonReactContainer = document.getElementById('non-react-content');
    if (!nonReactContainer) {
      return; // No non-react content to translate
    }

    // Reset all previous translations first within the container
    const elementsWithOriginal = nonReactContainer.querySelectorAll('[data-original]');
    elementsWithOriginal.forEach(element => {
      const originalText = element.getAttribute('data-original');
      if (originalText) {
        element.textContent = originalText;
        element.removeAttribute('data-original');
      }
    });

    // Apply translations to DOM elements (fallback for non-React elements)
    if (language !== 'en') {
      const textElements = nonReactContainer.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, button, a, label, input[placeholder]');
      textElements.forEach(element => {
        const originalText = element.textContent?.trim() || element.getAttribute('placeholder') || '';
        if (originalText && originalText.length > 0 && originalText.length < 200) {
          const translatedText = translateStatic(originalText, language);
          if (translatedText !== originalText) {
            element.setAttribute('data-original', originalText);
            if (element.tagName === 'INPUT') {
              element.setAttribute('placeholder', translatedText);
            } else {
              element.textContent = translatedText;
            }
          }
        }
      });
    }
  }, [language, forceUpdate]);

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage: handleSetLanguage,
      t,
      isLoading,
      forceUpdate
    }}>
      {children}
    </LanguageContext.Provider>
  );
};