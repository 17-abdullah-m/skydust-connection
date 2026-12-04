import type { Product } from "@/lib/products";

const emeraldVessels: Record<string, string> = {
  "premium-reeds": "emerald-reeds-premium",
  "luxury-reeds-500": "emerald-reeds-500",
  "luxury-reeds-1000": "emerald-reeds-1000",
  "luxury-reeds-2800": "emerald-reeds-2800",
  candles: "emerald-candle",
};

const conceptPhotos: Record<string, string> = {
  "car-diffusers": "car-diffuser-graphite",
  "bundle-car-diffusers": "car-diffuser-graphite",
  "ecoscent-diffusers": "ecoscent",
  "plug-in-diffusers": "plug-in",
  "scent-splash-diffusers": "scent-splash",
  "hotel-oils": "hotel-oil",
  "car-cartridges": "car-cartridge",
  "mino-oils": "mino-oil",
  samples: "sample",
  "premium-reeds-refill": "reeds-premium-refill",
  "luxury-reeds-refill": "reeds-luxury-refill",
  "premium-spray": "spray-premium",
  "luxury-spray": "spray-luxury",
};

const wordmarkSurfaces: Record<string, string> = {
  "room-diffusers": "room",
  "scent-trio": "room",
  "car-diffusers": "car",
  "bundle-car-diffusers": "car",
  "ecoscent-diffusers": "ecoscent",
  "plug-in-diffusers": "plug-in",
  "scent-splash-diffusers": "splash",
  "hotel-oils": "oil",
  "mino-oils": "oil",
  "premium-reeds-refill": "oil",
  "luxury-reeds-refill": "oil",
  "premium-spray": "spray",
  "luxury-spray": "spray",
};

const darkRoomFinishes = new Set([
  "Arabian Amber", "Black Tea", "Cedar Mist", "Fig Orchard", "Honey Tobacco",
  "Incense Noir", "Midnight Oud", "Rain Vetiver", "Rosewood", "Royal Saffron", "Velvet Rose",
]);

export function productPackshot(product: Product) {
  if (product.catalogueSpecs) return { src: product.image, isConcept: false, hasEmeraldVessel: false, wordmark: undefined, paleGold: false, count: 1 };

  const emeraldVessel = emeraldVessels[product.collection];
  const concept = emeraldVessel ?? conceptPhotos[product.collection];
  const machine = product.slug.startsWith("diffuser-machine-");
  const wordmark = machine ? "machine" : wordmarkSurfaces[product.collection];
  const paleGold = wordmark === "machine"
    ? product.slug !== "diffuser-machine-ivory"
    : wordmark === "room" && darkRoomFinishes.has(product.scent);
  const count = product.collection === "bundle-car-diffusers" ? 2 : product.collection === "scent-trio" ? 3 : 1;

  return {
    src: concept ? `/products/packshots/${concept}.webp` : product.image,
    isConcept: Boolean(concept) || machine,
    hasEmeraldVessel: Boolean(emeraldVessel),
    wordmark,
    paleGold,
    count,
  };
}
