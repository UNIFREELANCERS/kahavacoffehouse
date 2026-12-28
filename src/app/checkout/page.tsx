"use client";

import { useState } from "react";
import Link from "next/link";
import { getProduct } from "@/data/products";
import { useCart } from "@/lib/cart-context";

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const [submitted, setSubmitted] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + (getProduct(item.productId)?.price ?? 0) * item.quantity, 0);

  if (submitted) {
    return (
      <main className="inner-page checkout-page">
        <div className="checkout-confirmation">
          <p className="eyebrow eyebrow--gold">Order prepared</p>
          <h1>Thank you.</h1>
          <p>This demonstration has prepared your order, but no payment was processed.</p>
          <Link className="button button--gold" href="/">Return home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="inner-page checkout-page">
      <div className="checkout-heading"><p className="eyebrow eyebrow--gold">Secure checkout interface</p><h1>Checkout</h1></div>
      {items.length === 0 ? (
        <div className="cart-empty"><p>Your cart is empty.</p><Link className="button button--gold" href="/#collection">Explore coffee</Link></div>
      ) : (
        <form className="checkout-layout" onSubmit={(event) => { event.preventDefault(); clearCart(); setSubmitted(true); }}>
          <div className="checkout-form">
            <fieldset><legend>Contact</legend><label>Email address<input type="email" required /></label></fieldset>
            <fieldset><legend>Delivery details</legend>
              <div className="checkout-form__row"><label>First name<input required /></label><label>Last name<input required /></label></div>
              <label>Address<input required /></label>
              <div className="checkout-form__row"><label>City<input required /></label><label>Postal code<input required /></label></div>
            </fieldset>
            <fieldset><legend>Payment</legend><p>Payment provider not configured. No payment details are collected in this demonstration.</p></fieldset>
          </div>
          <aside className="cart-summary">
            <h2>Order summary</h2>
            {items.map((item) => {
              const product = getProduct(item.productId);
              return product ? <div key={`${item.productId}-${item.variantId}`}><span>{product.name} × {item.quantity}</span><strong>${(product.price * item.quantity).toFixed(2)}</strong></div> : null;
            })}
            <div><span>Total</span><strong>${subtotal.toFixed(2)}</strong></div>
            <button className="button button--gold" type="submit">Place demonstration order</button>
          </aside>
        </form>
      )}
    </main>
  );
}
