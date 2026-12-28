"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/lib/cart-context";

export function ProductDetails({ product }: { product: Product }) {
  const [variant, setVariant] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  return (
    <section className="product-detail">
      <div className="product-detail__visual">
        <Image src={product.frame} alt={product.name} fill priority sizes="(max-width: 900px) 100vw, 55vw" />
      </div>
      <div className="product-detail__copy">
        <p className="eyebrow eyebrow--gold">Signature collection</p>
        <h1>{product.name}</h1>
        <p className="product-detail__description">{product.description}</p>
        <div className="product-detail__notes">
          {product.tastingNotes.map((note) => <span key={note}>{note}</span>)}
        </div>
        <div className="product-detail__strength">
          <span>Strength</span>
          <div>{[1, 2, 3, 4, 5].map((level) => <i className={level <= product.strength ? "is-active" : ""} key={level} />)}</div>
        </div>
        <fieldset className="product-detail__variants">
          <legend>Choose format</legend>
          {product.variants.map((item) => (
            <label key={item.id}>
              <input type="radio" name="variant" checked={variant === item.id} onChange={() => setVariant(item.id)} />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="product-detail__purchase">
          <div className="quantity-control" aria-label="Quantity">
            <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={16} /></button>
            <span>{quantity}</span>
            <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label="Increase quantity"><Plus size={16} /></button>
          </div>
          <button className="button button--gold" type="button" onClick={() => addItem(product.id, variant, quantity)}>
            <ShoppingBag size={17} /> {product.price > 0 ? `Add to cart · $${product.price * quantity}` : "Enquire for availability"}
          </button>
        </div>
      </div>
    </section>
  );
}
