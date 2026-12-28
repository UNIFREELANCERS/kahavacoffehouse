export type ProductVariant = {
  id: string;
  label: string;
  priceAdjustment: number;
};

export type Product = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  tastingNotes: string[];
  strength: number;
  price: number;
  category: "Coffee";
  frame: string;
  variants: ProductVariant[];
};

export type CartItem = {
  productId: string;
  variantId: string;
  quantity: number;
};
