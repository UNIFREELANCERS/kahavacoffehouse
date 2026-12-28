import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { Clock3, MapPin } from "lucide-react";

export function CafeSection() {
  return (
    <section className="cafe-section" id="cafe">
      <Reveal className="cafe-section__visual">
        <Image
          src="/frames/kahava-alpha/ezgif-frame-090.webp"
          alt="Kahava coffee collection displayed in the Kahava house style"
          fill
          sizes="(max-width: 900px) 100vw, 58vw"
        />
      </Reveal>
      <Reveal className="cafe-section__copy">
        <p className="eyebrow eyebrow--gold">The Kahava Café</p>
        <h2>A room for<br />good rituals.</h2>
        <p>Settle in for a slow cup, a morning conversation or an afternoon reset.</p>
        <div className="cafe-section__details">
          <div><MapPin size={17} /><span><b>Location</b>City Centre · Placeholder</span></div>
          <div><Clock3 size={17} /><span><b>Opening hours</b>Available on request · Placeholder</span></div>
        </div>
        <Link className="button button--outline" href="/menu">Explore the Menu</Link>
      </Reveal>
    </section>
  );
}
