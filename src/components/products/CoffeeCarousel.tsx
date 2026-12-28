"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { products } from "@/data/products";
import { useCart } from "@/lib/cart-context";

const packshotClasses: Record<string, string> = {
  "kahava-nocturne": "coffee-carousel__packshot--pouch",
  "kahava-solstice": "coffee-carousel__packshot--bottle",
  "kahava-reserve": "coffee-carousel__packshot--box",
};

export function CoffeeCarousel() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [variantId, setVariantId] = useState(products[0].variants[0].id);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const product = products[activeIndex];

  useEffect(() => {
    const element = carouselRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      !inView ||
      hovered ||
      focused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % products.length);
      setVariantId(products[(activeIndex + 1) % products.length].variants[0].id);
      setAdded(false);
    }, 5200);
    return () => window.clearInterval(interval);
  }, [activeIndex, focused, hovered, inView]);

  const selectProduct = (index: number) => {
    setActiveIndex(index);
    setVariantId(products[index].variants[0].id);
    setAdded(false);
  };

  const move = (direction: -1 | 1) => {
    selectProduct((activeIndex + direction + products.length) % products.length);
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  return (
    <div
      ref={carouselRef}
      className="coffee-carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={handleBlur}
    >
      <div className="coffee-carousel__gallery">
        <div className="coffee-carousel__stage" aria-label="Select a Kahava coffee">
          {products.map((item, index) => {
            const relativeIndex = (index - activeIndex + products.length) % products.length;
            const position = relativeIndex === 0 ? "active" : relativeIndex === 1 ? "next" : "previous";

            return (
              <button
                className="coffee-carousel__slide"
                data-position={position}
                key={item.id}
                type="button"
                aria-label={`Bring ${item.name} to the center`}
                aria-pressed={index === activeIndex}
                onClick={() => {
                  if (index !== activeIndex) selectProduct(index);
                }}
                tabIndex={position === "active" ? 0 : -1}
              >
                <span
                  className={`coffee-carousel__packshot ${packshotClasses[item.id]}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
          <button
            className="coffee-carousel__arrow coffee-carousel__arrow--previous"
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous coffee"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            className="coffee-carousel__arrow coffee-carousel__arrow--next"
            type="button"
            onClick={() => move(1)}
            aria-label="Next coffee"
          >
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="coffee-carousel__thumbnails" role="group" aria-label="Choose a coffee">
          {products.map((item, index) => (
            <button
              className={`coffee-carousel__thumbnail ${index === activeIndex ? "is-active" : ""}`}
              key={item.id}
              type="button"
              aria-label={`Select ${item.name}`}
              aria-pressed={index === activeIndex}
              onClick={() => selectProduct(index)}
            >
              <span
                className={`coffee-carousel__packshot ${packshotClasses[item.id]}`}
                aria-hidden="true"
              />
              <span>{item.shortName}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="coffee-carousel__details" id="coffee-product-details" aria-live="polite">
        <p className="eyebrow eyebrow--gold">
          {String(activeIndex + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")} · Signature roast
        </p>
        <h3>{product.name}</h3>
        <p className="coffee-carousel__description">{product.description}</p>
        <p className="coffee-carousel__notes">
          <span>Tasting notes</span>
          {product.tastingNotes.join(" · ")}
        </p>
        <label className="coffee-carousel__format">
          <span>Choose format</span>
          <select value={variantId} onChange={(event) => setVariantId(event.target.value)}>
            {product.variants.map((variant) => (
              <option key={variant.id} value={variant.id}>{variant.label}</option>
            ))}
          </select>
        </label>
        <div className="coffee-carousel__purchase">
          <span className="coffee-carousel__price">
            {product.price > 0 ? `$${product.price.toFixed(2)}` : "Price on request"}
          </span>
          <div className="coffee-carousel__actions">
            <button
              className="button button--gold"
              type="button"
              onClick={() => {
                addItem(product.id, variantId);
                setAdded(true);
              }}
            >
              <ShoppingBag size={16} />
              {added ? "Added to cart" : "Add to cart"}
            </button>
            <Link
              className="button button--outline"
              href="/checkout"
              onClick={() => addItem(product.id, variantId)}
            >
              Buy now
            </Link>
          </div>
        </div>
        <p className="coffee-carousel__checkout-note">
          Checkout is a demonstration; no payment will be processed.
        </p>
      </div>
    </div>
  );
}
