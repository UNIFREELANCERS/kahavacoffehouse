import { CoffeeCarousel } from "@/components/products/CoffeeCarousel";
import { Reveal } from "@/components/Reveal";

export function ProductCollection() {
  return (
    <section className="collection-section" id="collection">
      <Reveal className="section-heading section-heading--light">
        <p className="eyebrow eyebrow--gold">Signature collection</p>
        <h2>Coffee with<br />a point of view.</h2>
        <p>Three expressions, each composed to reveal a distinct character.</p>
      </Reveal>
      <CoffeeCarousel />
    </section>
  );
}
