"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { getProduct } from "@/data/products";
import { useCart } from "@/lib/cart-context";

export default function CartPage() {
  const { items, updateQuantity, removeItem } = useCart();
  const subtotal = items.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  return (
    <main className="inner-page cart-page">
      <div className="cart-page__heading">
        <p className="eyebrow eyebrow--gold">Your selection</p>
        <h1>Shopping cart</h1>
      </div>
      {items.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is currently empty.</p>
          <Link className="button button--gold" href="/#collection">Explore the collection</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const product = getProduct(item.productId);
              if (!product) return null;
              const variant = product.variants.find((entry) => entry.id === item.variantId);
              return (
                <article className="cart-item" key={`${item.productId}-${item.variantId}`}>
                  <div className="cart-item__image">
                    <Image src={product.frame} alt="" fill sizes="140px" />
                  </div>
                  <div className="cart-item__info">
                    <h2>{product.name}</h2>
                    <p>{variant?.label ?? "Whole bean"}</p>
                    <strong>${product.price}</strong>
                  </div>
                  <div className="cart-item__actions">
                    <div className="quantity-control">
                      <button type="button" onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
                    </div>
                    <button className="cart-item__remove" type="button" onClick={() => removeItem(item.productId, item.variantId)} aria-label={`Remove ${product.name}`}>
                      <Trash2 size={15} /> Remove
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <aside className="cart-summary">
            <h2>Order summary</h2>
            <div><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
            <div><span>Delivery</span><span>Calculated at checkout</span></div>
            <Link className="button button--gold" href="/checkout">Proceed to checkout</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
