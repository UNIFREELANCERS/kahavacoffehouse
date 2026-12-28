import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="hero-section" id="top">
      <div className="hero-section__copy">
        <p className="eyebrow eyebrow--gold">Kahava Coffee House</p>
        <h1>From bean<br />to experience.</h1>
        <p className="hero-section__intro">
          Specialty coffee, composed for the moment. Thoughtfully sourced, precisely roasted,
          and served with quiet ceremony.
        </p>
        <div className="hero-section__actions">
          <Link className="button button--gold" href="/#collection">Explore Our Coffee</Link>
          <Link className="text-link" href="/#cafe">Discover the Café <ArrowDownRight size={17} /></Link>
        </div>
      </div>
      <div className="hero-section__visual">
        <Image
          src="/frames/kahava-alpha/ezgif-frame-090.webp"
          alt="Kahava coffee collection arranged in warm studio lighting"
          fill
          priority
          sizes="(max-width: 900px) 100vw, 46vw"
        />
        <div className="hero-section__seal">HOUSE<br /><b>NO. 01</b></div>
      </div>
    </section>
  );
}
