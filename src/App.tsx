import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CategoriesPage from "./pages/CategoriesPage";
import SubcategoriesPage from "./pages/SubcategoriesPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import SetDetailPage from "./pages/SetDetailPage";
import AdminPage from "./pages/AdminPage";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SearchProvider } from "./contexts/SearchContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SearchProvider>
        <LanguageProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <GoogleAnalytics />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/category/:categoryId" element={<SubcategoriesPage />} />
              <Route path="/product/:productId" element={<ProductDetailPage />} />
              <Route path="/set/:setId" element={<SetDetailPage />} />
              <Route path="/admin" element={<AdminPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <ScrollToTop />
          </BrowserRouter>
        </LanguageProvider>
      </SearchProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
