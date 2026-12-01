import { z } from "zod";
import { productSchema, type Product } from "@/types/commerce";

/**
 * The captured source shop contains no products or prices. These locally
 * authored supporter concepts and ETB amounts make the storefront usable;
 * they are illustrative and are not represented as the club's approved stock.
 */
export const products: readonly Product[] = z
  .array(productSchema)
  .parse([
    {
      id: "sg-heritage-home-shirt",
      slug: "heritage-home-shirt",
      name: "Heritage Red Supporter Shirt",
      description:
        "A supporter-first red match shirt concept, finished with gold details and a quiet nod to the club's long history.",
      priceEtb: 1850,
      category: "Shirts",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Heritage Red"],
      images: ["/store/heritage-shirt.svg"],
      badge: "bestseller",
      inStock: true,
      featured: true,
    },
    {
      id: "sg-away-shirt",
      slug: "away-shirt",
      name: "Gold Away Supporter Shirt",
      description:
        "A bright gold supporter shirt concept with black contrast panels for matchdays and everyday wear.",
      priceEtb: 1750,
      category: "Shirts",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Club Gold"],
      images: ["/store/gold-shirt.svg"],
      badge: "new",
      inStock: true,
      featured: true,
    },
    {
      id: "sg-training-top",
      slug: "training-top",
      name: "Red Training Top",
      description:
        "A lightweight training top concept in the club's signature red and black palette.",
      priceEtb: 1450,
      category: "Training",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Red / Black"],
      images: ["/store/training-top.svg"],
      badge: null,
      inStock: true,
      featured: true,
    },
    {
      id: "sg-supporter-scarf",
      slug: "supporter-scarf",
      name: "Red & Gold Supporter Scarf",
      description:
        "A classic two-tone supporter scarf concept made for the stands and the journey to the ground.",
      priceEtb: 650,
      category: "Supporters",
      sizes: [],
      colors: ["Red / Gold"],
      images: ["/store/supporter-scarf.svg"],
      badge: "limited",
      inStock: true,
      featured: true,
    },
    {
      id: "sg-heritage-cap",
      slug: "heritage-cap",
      name: "Heritage Crest Cap",
      description:
        "A structured black cap concept with a red crown, gold detailing and a club-inspired crest mark.",
      priceEtb: 780,
      category: "Accessories",
      sizes: ["One size"],
      colors: ["Black / Red"],
      images: ["/store/heritage-cap.svg"],
      badge: null,
      inStock: true,
      featured: false,
    },
    {
      id: "sg-matchday-tote",
      slug: "matchday-tote",
      name: "Matchday Canvas Tote",
      description:
        "A reusable supporter tote concept for carrying matchday essentials in a simple heritage palette.",
      priceEtb: 520,
      category: "Accessories",
      sizes: [],
      colors: ["Natural / Red"],
      images: ["/store/matchday-tote.svg"],
      badge: null,
      inStock: true,
      featured: false,
    },
  ]);

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
