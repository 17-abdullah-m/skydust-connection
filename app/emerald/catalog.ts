import type { Product } from "@/lib/products";

const categories = [
  { id: "diffuser", name: "Scent diffusers" },
  { id: "oil", name: "Aroma oils" },
  { id: "reeds", name: "Reed diffusers" },
  { id: "candle", name: "Candles" },
  { id: "spray", name: "Room sprays" },
  { id: "sample", name: "Samples & cartridges" },
] as const;

export { categories };

export function categoryOf(product: Product) {
  const { collection, kind } = product;
  if (kind === "diffuser") return "diffuser";
  if (collection === "candles") return "candle";
  if (collection.endsWith("-spray")) return "spray";
  if (collection === "samples" || collection === "car-cartridges") return "sample";
  if (collection.includes("reeds") && !collection.includes("refill")) return "reeds";
  return "oil";
}
