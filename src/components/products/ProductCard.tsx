"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/lib/cart-context";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <article className="product-card">
      <Link className="product-card__image" href={`/products/${product.id}`} aria-label={`View ${product.name}`}>
        <Image src={product.frame} alt={product.name} fill sizes="(max-width: 768px) 100vw, 33vw" />
        <span>Discover</span>
      </Link>
      <div className="product-card__body">
        <div>
          <p className="eyebrow">Signature roast</p>
          <h3><Link href={`/products/${product.id}`}>{product.name}</Link></h3>
        </div>
        <p className="product-card__notes">{product.tastingNotes.join(" · ")}</p>
        <div className="product-card__footer">
          <strong>{product.price > 0 ? `$${product.price}` : "Price on request"}</strong>
          <button
            type="button"
            onClick={() => addItem(product.id, product.variants[0].id)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag size={16} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
