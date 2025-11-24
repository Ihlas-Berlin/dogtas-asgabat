import hero3Image from "@/assets/hero3.webp";

export const Hero3 = () => {
  return (
    <section className="relative">
      <div className="container mx-auto px-4">
        <img 
          src={hero3Image} 
          alt="Hero 3" 
          className="w-full h-auto object-cover"
        />
      </div>
    </section>
  );
};