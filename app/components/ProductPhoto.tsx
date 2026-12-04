import Image from "next/image";
import { type Product } from "@/lib/products";
import { productPackshot } from "./product-packshots";
import { StockBadge } from "./StockBadge";
import styles from "./ProductPackaging.module.css";

type PhotoSize = "card" | "hero" | "thumb";

export function ProductPhoto({
  product,
  size = "card",
  priority = false,
}: {
  product: Product;
  size?: PhotoSize;
  priority?: boolean;
}) {
  const { src, isConcept, count, wordmark, paleGold } = productPackshot(product);
  const description = `${product.title}${isConcept ? ", product concept" : ""}`;
  const sizes =
    size === "hero"
      ? "(min-width: 1024px) 42vw, 84vw"
      : size === "thumb"
        ? "81px"
        : "(min-width: 1024px) 21vw, 42vw";

  return (
    <div
      className={`relative overflow-hidden bg-[#f6f4f0] ${
        size === "thumb" ? "h-24 w-24" : "aspect-square"
      } ${product.price !== null && product.stock <= 0 ? "grayscale-[0.35]" : ""}`}
    >
      <div
        className={`${styles.stage} absolute inset-0 origin-center transition duration-700 ease-out group-hover:scale-105`}
        data-collection={product.collection}
      >
        <div className={styles.photoSet} data-count={count} role="img" aria-label={description}>
          {Array.from({ length: count }, (_, index) => (
            <div className={styles.photo} key={index}>
              <Image src={src} alt="" fill preload={priority && index === 0} sizes={sizes} className="object-contain" />
              {wordmark && (
                <span className={styles.wordmarkFrame} data-surface={wordmark} data-pale-gold={paleGold} aria-hidden="true">
                  <span>SKYDUST</span>
                </span>
              )}
            </div>
          ))}
        </div>
        {isConcept && size !== "thumb" && <span className={styles.caption}>Product concept</span>}
      </div>
      {size !== "thumb" && product.price !== null ? <StockBadge stock={product.stock} /> : null}
    </div>
  );
}
