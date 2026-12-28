import { CinematicIntro } from "@/components/cinematic/CinematicIntro";
import { HeroSection } from "@/components/sections/HeroSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { ProductCollection } from "@/components/sections/ProductCollection";
import { CafeSection } from "@/components/sections/CafeSection";
import { MenuSection } from "@/components/sections/MenuSection";
import { BrandStory } from "@/components/sections/BrandStory";
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <CinematicIntro frameCount={90} startFrame={1} />
      <div className="live-homepage">
        <HeroSection />
        <ExperienceSection />
        <ProductCollection />
        <CafeSection />
        <MenuSection />
        <BrandStory />
        <section className="final-statement" aria-label="Kahava Coffee House brand statement">
          <p className="eyebrow eyebrow--gold">Kahava Coffee House</p>
          <h2>From bean<br />to experience.</h2>
          <Link className="button button--gold" href="/#collection">Shop Coffee</Link>
        </section>
      </div>
    </main>
  );
}
