"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";

const links = [
  { href: "/#experience", label: "The Ritual" },
  { href: "/#collection", label: "Collection" },
  { href: "/menu", label: "Menu" },
  { href: "/#story", label: "Our Story" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <Link className="navbar__brand" href="/" aria-label="Kahava Coffee House home">
        <span>KAHAVA</span>
        <small>COFFEE HOUSE</small>
      </Link>
      <nav className="navbar__links" aria-label="Main navigation">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>{link.label}</Link>
        ))}
      </nav>
      <div className="navbar__actions">
        <Link className="navbar__cart" href="/cart" aria-label={`Shopping cart with ${count} items`}>
          <ShoppingBag size={18} strokeWidth={1.5} />
          <span>Cart</span>
          <b>{count}</b>
        </Link>
        <button
          className="navbar__menu"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <nav id="mobile-navigation" className={`mobile-nav ${open ? "is-open" : ""}`} aria-label="Mobile navigation">
        {links.map((link) => (
          <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>
        ))}
        <Link href="/cart" onClick={() => setOpen(false)}>Shopping cart ({count})</Link>
      </nav>
    </header>
  );
}
