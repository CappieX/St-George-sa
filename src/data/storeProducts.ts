import { storeProductSchema, type StoreProduct } from "@/types/commerce";

export const PERSONALIZATION_FEE_ETB = 350;

export const storeProducts: readonly StoreProduct[] = storeProductSchema
  .array()
  .parse([
    {
      id: "sg-heritage-home-shirt",
      sku: "SGFC-KIT-001",
      slug: "heritage-home-shirt",
      name: "Heritage Red Supporter Shirt",
      amharicName: "የቅርስ ቀይ ደጋፊ ማሊያ",
      category: "Match Kits",
      badge: "SUPPORTER FAVOURITE",
      priceEtb: 3800,
      sizes: ["S", "M", "L", "XL", "XXL"],
      frontImage: "/images/store/heritage-red-supporter-shirt.jpg",
      backImage: "/images/store/heritage-red-supporter-shirt-back.jpg",
      customizable: true,
      description:
        "Sponsor-free crimson supporter jersey featuring a vibrant golden-yellow V-chevron, subtle tonal diagonal stripes, lower-torso gold hoops, and the official Saint George Sports Club crest on the center chest.",
    },
    {
      id: "sg-away-shirt",
      sku: "SGFC-KIT-002",
      slug: "away-shirt",
      name: "Gold Away Supporter Shirt",
      amharicName: "ወርቃማ የውጪ ደጋፊ ማሊያ",
      category: "Match Kits",
      badge: "NEW DESIGN",
      priceEtb: 3800,
      sizes: ["S", "M", "L", "XL", "XXL"],
      frontImage: "/images/store/gold-away-supporter-shirt.jpg",
      backImage: "/images/store/gold-away-supporter-shirt-back.jpg",
      customizable: true,
      description:
        "Sponsor-free golden-yellow away jersey featuring a bold crimson V-chevron, lower-torso red horizontal stripes, red crew collar, and the official Saint George Sports Club crest on the center chest.",
    },
    {
      id: "sg-training-top",
      sku: "SGFC-TRN-003",
      slug: "training-top",
      name: "Red Training Top",
      amharicName: "ቀይ የልምምድ ማሊያ",
      category: "Training Wear",
      badge: "TRAINING",
      priceEtb: 2900,
      sizes: ["S", "M", "L", "XL", "XXL"],
      frontImage: "/images/store/red-training-top.jpg",
      backImage: "/images/store/red-training-top-back.svg",
      customizable: true,
      description:
        "Modern deep-crimson athletic training jersey with golden-yellow shoulder panels, breathable micro-perforated mesh texture, ribbed V-neck trim, and the official Saint George Sports Club crest on the left chest.",
    },
    {
      id: "sg-supporter-scarf",
      sku: "SGFC-ACC-004",
      slug: "supporter-scarf",
      name: "Red & Gold Supporter Scarf",
      amharicName: "ቀይና ወርቃማ የደጋፊ ሻርፕ",
      category: "Supporter Accessories",
      badge: "HERITAGE",
      priceEtb: 1400,
      sizes: ["One Size"],
      frontImage: "/images/store/red-and-gold-supporter-scarf.jpg",
      backImage: null,
      customizable: false,
      description:
        "High-density jacquard knit supporter scarf in alternating crimson and golden-yellow bar stripes with fringed tassels, woven club crests at both ends, and bold SAINT GEORGE S.C. and Amharic lettering.",
    },
    {
      id: "sg-heritage-cap",
      sku: "SGFC-ACC-005",
      slug: "heritage-cap",
      name: "Heritage Crest Cap",
      amharicName: "የቅርስ ክሪስት ኮፍያ",
      category: "Headwear",
      badge: "ACCESSORIES",
      priceEtb: 1200,
      sizes: ["One Size (Adjustable)"],
      frontImage: "/images/store/heritage-crest-cap.jpg",
      backImage: null,
      customizable: false,
      description:
        "Structured 6-panel crimson cotton twill cap with golden-yellow sandwich visor trim, 3D embroidered Saint George Sports Club crest on the front crown, and gold 1935 embroidery on the side temple.",
    },
    {
      id: "sg-matchday-tote",
      sku: "SGFC-BAG-006",
      slug: "matchday-tote",
      name: "Matchday Canvas Tote",
      amharicName: "የጨዋታ ቀን የሸራ ቦርሳ",
      category: "Bags & Gear",
      badge: "ACCESSORIES",
      priceEtb: 1100,
      sizes: ["One Size"],
      frontImage: "/images/store/matchday-canvas-tote.jpg",
      backImage: null,
      customizable: false,
      description:
        "Heavyweight natural cream organic cotton canvas tote bag with sturdy crimson webbed shoulder handles, lower red-and-gold horizontal stripe band, and screen-printed Saint George Sports Club crest and typography.",
    },
    {
      id: "SGFC-OUT-007",
      sku: "SGFC-OUT-007",
      slug: "anthem-track-jacket",
      name: "Anthem Track Jacket",
      amharicName: "የአንቴም ትራክ ጃኬት",
      category: "Outerwear",
      badge: "OUTERWEAR",
      priceEtb: 4900,
      sizes: ["S", "M", "L", "XL", "XXL"],
      frontImage: "/images/store/anthem-track-jacket.jpg",
      backImage: null,
      customizable: false,
      description:
        "Full-zip crimson athletic tricot jacket featuring vibrant gold shoulder stripes, ribbed red-and-gold collar and cuffs, zippered pockets, and a woven Saint George Sports Club crest on the left chest.",
    },
    {
      id: "SGFC-OUT-008",
      sku: "SGFC-OUT-008",
      slug: "crest-fleece-hoodie",
      name: "Crest Fleece Hoodie",
      amharicName: "የክሪስት ፍሊስ ሁዲ",
      category: "Outerwear",
      badge: "OUTERWEAR",
      priceEtb: 4500,
      sizes: ["S", "M", "L", "XL", "XXL"],
      frontImage: "/images/store/crest-fleece-hoodie.jpg",
      backImage: null,
      customizable: false,
      description:
        "Heavyweight crimson cotton-fleece pullover hoodie with contrast gold hood lining, gold-tipped drawcords, kangaroo pocket, and an embroidered Saint George Sports Club crest above 1935 lettering.",
    },
    {
      id: "SGFC-BAG-009",
      sku: "SGFC-BAG-009",
      slug: "matchday-gym-backpack",
      name: "Matchday Gym Backpack",
      amharicName: "የጨዋታ ቀን የጂም ቦርሳ",
      category: "Bags & Gear",
      badge: "ACCESSORIES",
      priceEtb: 3400,
      sizes: ["One Size (28L)"],
      frontImage: "/images/store/matchday-gym-backpack.jpg",
      backImage: null,
      customizable: false,
      description:
        "Water-resistant crimson ballistic nylon backpack with gold piping, padded shoulder straps, ventilated lower compartment, and screen-printed Saint George Sports Club crest and SAINT GEORGE S.C. lettering.",
    },
    {
      id: "SGFC-DRK-010",
      sku: "SGFC-DRK-010",
      slug: "matchday-tumbler",
      name: "Insulated Matchday Tumbler",
      amharicName: "የሙቀት መጠበቂያ የጨዋታ ቀን ታምብለር",
      category: "Drinkware",
      badge: "DRINKWARE",
      priceEtb: 1600,
      sizes: ["500ml"],
      frontImage: "/images/store/insulated-matchday-tumbler.jpg",
      backImage: null,
      customizable: false,
      description:
        "Matte crimson stainless-steel insulated travel tumbler with a leak-proof flip lid, gold metallic base ring, and full-color Saint George Sports Club crest above KIDUS GIORGIS • 1935 lettering.",
    },
    {
      id: "SGFC-SPT-011",
      sku: "SGFC-SPT-011",
      slug: "heritage-football",
      name: "Heritage Supporter Football",
      amharicName: "የቅርስ ደጋፊ እግር ኳስ",
      category: "Sports & Collectibles",
      badge: "COLLECTIBLE",
      priceEtb: 2600,
      sizes: ["Size 5"],
      frontImage: "/images/store/heritage-supporter-football.jpg",
      backImage: null,
      customizable: false,
      description:
        "Classic 32-panel machine-stitched synthetic leather football in alternating crimson and gold panels, finished with the official Saint George Sports Club crest and KIDUS GIORGIS • EST. 1935 print.",
    },
    {
      id: "SGFC-DRK-012",
      sku: "SGFC-DRK-012",
      slug: "ceramic-club-mug",
      name: "Ceramic Club Crest Mug",
      amharicName: "የክለብ ክሪስት ሴራሚክ ኩባያ",
      category: "Drinkware & Home",
      badge: "DRINKWARE",
      priceEtb: 850,
      sizes: ["11oz (325ml)"],
      frontImage: "/images/store/ceramic-club-crest-mug.jpg",
      backImage: null,
      customizable: false,
      description:
        "11oz glossy crimson ceramic mug with contrast golden-yellow interior glaze, featuring the full-color Saint George Sports Club crest alongside 1935, ST. GEORGE S.C., and Amharic lettering.",
    },
  ]);

export const products = storeProducts;

export function getProductBySlug(slug: string): StoreProduct | undefined {
  return storeProducts.find((product) => product.slug === slug);
}

export function getProductById(id: string): StoreProduct | undefined {
  return storeProducts.find((product) => product.id === id);
}
