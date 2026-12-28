import Image from "next/image";
import { Reveal } from "@/components/Reveal";

export function BrandStory() {
  return (
    <section className="story-section" id="story">
      <Reveal className="story-section__copy">
        <p className="eyebrow eyebrow--gold">Our story</p>
        <h2>Crafted with restraint.<br />Remembered by taste.</h2>
        <p>
          Kahava brings the theatre of coffee into a calmer frame. Our approach is simple:
          honour the ingredient, refine every detail, and create a house where quality feels natural.
        </p>
      </Reveal>
      <Reveal className="story-section__image">
        <Image
          src="/frames/kahava-alpha/ezgif-frame-060.webp"
          alt="Kahava coffee still life"
          fill
          sizes="(max-width: 900px) 100vw, 42vw"
        />
      </Reveal>
    </section>
  );
}
