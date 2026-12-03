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
  const { src, isConcept, count } = productPackshot(product);
  const description = `${product.title}${isConcept ? ", product concept" : ""}`;
  const sizes =
    size === "hero"
      ? "(min-width: 1024px) 27vw, 56vw"
      : size === "thumb"
        ? "54px"
        : "(min-width: 1024px) 14vw, 28vw";

  return (
    <div
      className={`relative overflow-hidden bg-[#f6f4f0] ${
        size === "thumb" ? "h-24 w-24" : "aspect-square"
      } ${product.stock <= 0 ? "grayscale-[0.35]" : ""}`}
    >
      <div
        className={`${styles.stage} absolute inset-0 origin-center transition duration-700 ease-out group-hover:scale-105`}
        data-collection={product.collection}
      >
        <div className={styles.photoSet} data-count={count} data-concept={isConcept} role="img" aria-label={description}>
          {Array.from({ length: count }, (_, index) => (
            <div className={styles.photo} key={index}>
              <Image src={src} alt="" fill preload={priority && index === 0} sizes={sizes} className="object-contain" />
            </div>
          ))}
        </div>
        <div
          className={styles.carton}
          role="img"
          aria-label={`${product.title}, ${product.volume}, packaging concept`}
        >
          <div className={styles.paper} aria-hidden="true">
            <span>SKYDUST</span>
            <strong>{product.scent}</strong>
            <small>{product.labelKind}</small>
            <small>{product.volume}</small>
          </div>
        </div>
        {size !== "thumb" && <span className={styles.caption}>{isConcept ? "Product & packaging concept" : "Packaging concept"}</span>}
      </div>
      {size !== "thumb" ? <StockBadge stock={product.stock} /> : null}
    </div>
  );
}
