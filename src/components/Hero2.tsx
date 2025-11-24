import hero2Image from "@/assets/hero2.webp";

export const Hero2 = () => {
  return (
    <section className="relative">
      <div className="container mx-auto px-4">
        <img 
          src={hero2Image} 
          alt="Hero 2" 
          className="w-full h-auto object-cover"
        />
      </div>
    </section>
  );
};