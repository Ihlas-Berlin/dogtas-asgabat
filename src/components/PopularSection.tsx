import { ArrowRight } from "lucide-react";
import pop1Image from "@/assets/pop1.webp";
import pop2Image from "@/assets/pop2.webp";
import { useLanguage } from "@/contexts/LanguageContext";

export const PopularSection = () => {
  const { t } = useLanguage();
  
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 60% - Most Popular Product */}
          <div className="w-full lg:w-[60%] border border-gray-300 rounded-lg overflow-hidden">
            {/* Image */}
            <div className="w-full">
              <img
                src={pop1Image}
                alt="This Month's Most Popular Product"
                className="w-full h-[300px] lg:h-[400px] object-cover"
              />
            </div>
            
            {/* Text Content */}
            <div className="p-6">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col space-y-2">
                    <h3 className="text-lg lg:text-xl font-bold text-foreground">
                      {t("This Month's Most Popular Product")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {t("Discover the furniture piece that everyone is talking about this month")}
                    </p>
                  </div>
                  
                  {/* Button with arrow */}
                  <a href="/categories" className="border border-[rgb(84,29,122)] rounded-lg p-3 w-fit hover:bg-[rgb(84,29,122)] hover:text-white transition-colors duration-300 cursor-pointer group">
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 40% - Best Selling Product */}
          <div className="w-full lg:w-[40%] border border-gray-300 rounded-lg overflow-hidden">
            {/* Image */}
            <div className="w-full">
              <img
                src={pop2Image}
                alt="This Month's Best Selling Product"
                className="w-full h-[300px] lg:h-[400px] object-cover"
              />
            </div>
            
            {/* Text Content */}
            <div className="p-6">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col space-y-2">
                    <h3 className="text-lg lg:text-xl font-bold text-foreground">
                      {t("This Month's Best Selling Product")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {t("The top-selling furniture that customers love and recommend")}
                    </p>
                  </div>
                  
                  {/* Button with arrow */}
                  <a href="/categories" className="border border-[rgb(84,29,122)] rounded-lg p-3 w-fit hover:bg-[rgb(84,29,122)] hover:text-white transition-colors duration-300 cursor-pointer group">
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};