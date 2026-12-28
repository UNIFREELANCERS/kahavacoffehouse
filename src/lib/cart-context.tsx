"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("kahava-cart");
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("kahava-cart", JSON.stringify(items));
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    addItem(productId, variantId, quantity = 1) {
      setItems((current) => {
        const existing = current.find((item) => item.productId === productId && item.variantId === variantId);
        if (existing) {
          return current.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          );
        }
        return [...current, { productId, variantId, quantity }];
      });
    },
    updateQuantity(productId, variantId, quantity) {
      setItems((current) =>
        quantity <= 0
          ? current.filter((item) => !(item.productId === productId && item.variantId === variantId))
          : current.map((item) =>
              item.productId === productId && item.variantId === variantId ? { ...item, quantity } : item,
            ),
      );
    },
    removeItem(productId, variantId) {
      setItems((current) =>
        current.filter((item) => !(item.productId === productId && item.variantId === variantId)),
      );
    },
    clearCart: () => setItems([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
