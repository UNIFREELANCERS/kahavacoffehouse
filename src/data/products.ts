import type { Product } from "@/types";

export const products: Product[] = [
  {
    id: "kahava-nocturne",
    name: "Nocturne House Blend",
    shortName: "Nocturne",
    description: "A poised, full-bodied blend for an exceptionally smooth daily ritual.",
    tastingNotes: ["Dark chocolate", "Toasted almond", "Black cherry"],
    strength: 4,
    price: 0,
    category: "Coffee",
    frame: "/frames/kahava-alpha/ezgif-frame-020.webp",
    variants: [
      { id: "whole-bean", label: "Whole bean", priceAdjustment: 0 },
      { id: "ground-filter", label: "Filter grind", priceAdjustment: 0 },
      { id: "ground-espresso", label: "Espresso grind", priceAdjustment: 0 },
    ],
  },
  {
    id: "kahava-solstice",
    name: "Solstice Signature Roast",
    shortName: "Solstice",
    description: "An expressive roast with caramel warmth and a bright, clean finish.",
    tastingNotes: ["Caramel", "Citrus", "Cacao nib"],
    strength: 3,
    price: 0,
    category: "Coffee",
    frame: "/frames/kahava-alpha/ezgif-frame-050.webp",
    variants: [
      { id: "whole-bean", label: "Whole bean", priceAdjustment: 0 },
      { id: "ground-filter", label: "Filter grind", priceAdjustment: 0 },
    ],
  },
  {
    id: "kahava-reserve",
    name: "House Reserve",
    shortName: "Reserve",
    description: "Our most considered coffee, balanced for exceptional clarity and depth.",
    tastingNotes: ["Brown sugar", "Hazelnut", "Plum"],
    strength: 5,
    price: 0,
    category: "Coffee",
    frame: "/frames/kahava-alpha/ezgif-frame-075.webp",
    variants: [
      { id: "whole-bean", label: "Whole bean", priceAdjustment: 0 },
      { id: "ground-espresso", label: "Espresso grind", priceAdjustment: 0 },
    ],
  },
];

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}
