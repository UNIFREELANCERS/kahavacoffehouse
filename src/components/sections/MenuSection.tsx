"use client";

import { useState } from "react";
import { Reveal } from "@/components/Reveal";

const categories = ["Espresso", "Brewed", "Signature", "Cold", "Tea"];

const menu = {
  Espresso: [
    ["Espresso", "Espresso · 1 oz", "Placeholder"],
    ["Americano", "Espresso · Hot water", "Placeholder"],
    ["Flat White", "Espresso · Steamed milk", "Placeholder"],
  ],
  Brewed: [
    ["House Filter", "Daily roast · Filter", "Placeholder"],
    ["Pour-over", "Single origin · Hand brewed", "Placeholder"],
  ],
  Signature: [
    ["Kahava Velvet", "Espresso · Cocoa · Milk", "Placeholder"],
    ["House Tonic", "Espresso · Tonic · Citrus", "Placeholder"],
  ],
  Cold: [
    ["Cold Brew", "Slow steeped · Smooth finish", "Placeholder"],
    ["Iced Velvet", "Espresso · Milk · Cocoa", "Placeholder"],
  ],
  Tea: [
    ["Sencha", "Green tea · Clean · Floral", "Placeholder"],
    ["Chai", "Black tea · Spice · Milk", "Placeholder"],
  ],
};

export function MenuSection() {
  const [category, setCategory] = useState<keyof typeof menu>("Espresso");

  return (
    <section className="menu-section" id="menu">
      <Reveal className="menu-section__heading">
        <p className="eyebrow">Interactive menu</p>
        <h2>Made for your<br />kind of morning.</h2>
      </Reveal>
      <Reveal className="menu-section__content">
        <div className="menu-tabs" role="tablist" aria-label="Menu categories">
          {categories.map((item) => (
            <button
              type="button"
              role="tab"
              aria-selected={category === item}
              className={category === item ? "is-active" : ""}
              onClick={() => setCategory(item as keyof typeof menu)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="menu-list" role="tabpanel">
          {menu[category].map(([name, description, price]) => (
            <div className="menu-item" key={name}>
              <div><h3>{name}</h3><p>{description}</p></div>
              <strong>{price}</strong>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
