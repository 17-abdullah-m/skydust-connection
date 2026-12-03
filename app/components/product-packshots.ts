import type { Product } from "@/lib/products";

const conceptPhotos: Record<string, string> = {
  "car-diffusers": "car-diffuser",
  "bundle-car-diffusers": "car-diffuser",
  "ecoscent-diffusers": "ecoscent",
  "plug-in-diffusers": "plug-in",
  "scent-splash-diffusers": "scent-splash",
  "hotel-oils": "hotel-oil",
  "car-cartridges": "car-cartridge",
  "mino-oils": "mino-oil",
  samples: "sample",
  "premium-reeds": "reeds-premium",
  "luxury-reeds-500": "reeds-500",
  "luxury-reeds-1000": "reeds-1000",
  "luxury-reeds-2800": "reeds-2800",
  "premium-reeds-refill": "reeds-premium-refill",
  "luxury-reeds-refill": "reeds-luxury-refill",
  "premium-spray": "spray-premium",
  "luxury-spray": "spray-luxury",
};

export function productPackshot(product: Product) {
  const concept = conceptPhotos[product.collection];
  const count = product.collection === "bundle-car-diffusers" ? 2 : product.collection === "scent-trio" ? 3 : 1;

  return {
    src: concept ? `/products/packshots/${concept}.webp` : product.image,
    isConcept: Boolean(concept),
    count,
  };
}
