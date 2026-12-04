import Image from "next/image";
import type { Product } from "@/lib/products";
import { ProductPhoto } from "../components/ProductPhoto";
import { productPackshot } from "../components/product-packshots";
import { categoryOf } from "./catalog";
import styles from "./store.module.css";

export function Packshot({ product, large = false }: { product: Product; large?: boolean }) {
  const { hasEmeraldVessel, wordmark } = productPackshot(product);
  if (product.catalogueSpecs || hasEmeraldVessel || wordmark || product.collection === "aroma-oils-diffusers") {
    return <ProductPhoto product={product} size={large ? "hero" : "card"} />;
  }

  return (
    <div className={styles.packshot}>
      <Image
        src={`/emerald/${categoryOf(product)}.webp`}
        alt={`${product.title} packaging concept`}
        fill
        sizes={large ? "(max-width: 760px) 100vw, 50vw" : "(max-width: 600px) 50vw, 25vw"}
      />
      <span className={styles.packLabel} aria-hidden="true">
        <span className={styles.packBrand}>SKYDUST</span>
        <i />
        <strong>{product.scent}</strong>
        <small>{product.labelKind}</small>
        <small>{product.volume}</small>
      </span>
    </div>
  );
}
