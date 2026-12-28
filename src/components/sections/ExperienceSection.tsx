import Image from "next/image";
import { Reveal } from "@/components/Reveal";

const steps = [
  { number: "01", title: "The bean", text: "Character begins with careful selection and a respect for origin." },
  { number: "02", title: "The roast", text: "Heat reveals sweetness, texture and the defining notes of each coffee." },
  { number: "03", title: "The brew", text: "Measured extraction turns craft into a balanced, aromatic cup." },
  { number: "04", title: "The moment", text: "Coffee becomes ritual—in conversation, in quiet, and in the café." },
];

export function ExperienceSection() {
  return (
    <section className="experience-section" id="experience">
      <Reveal className="experience-section__heading">
        <p className="eyebrow">The Kahava experience</p>
        <h2>A considered journey,<br />from seed to cup.</h2>
      </Reveal>
      <div className="experience-section__grid">
        <Reveal className="experience-section__visual">
          <Image
            src="/frames/kahava-alpha/ezgif-frame-045.webp"
            alt="Coffee being prepared through a pour-over brewer"
            fill
            sizes="(max-width: 900px) 100vw, 55vw"
          />
        </Reveal>
        <div className="experience-section__steps">
          {steps.map((step) => (
            <Reveal className="experience-step" key={step.number}>
              <span>{step.number}</span>
              <div><h3>{step.title}</h3><p>{step.text}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
