import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProduct } from "@/lib/products";
import { AddToCartButton } from "@/app/components/AddToCartButton";
import { categoryOf } from "../../catalog";
import { ProductPhoto } from "@/app/components/ProductPhoto";
import styles from "../../store.module.css";

export default async function EmeraldProduct({ params }: PageProps<"/emerald/products/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <main className={styles.detail}>
      <Link className={styles.textLink} href={`/emerald?view=${categoryOf(product)}#collection`}>← Back to collection</Link>
      <div className={styles.detailGrid}>
        <ProductPhoto product={product} size="hero" priority />
        <div className={styles.detailCopy}>
          <p className={styles.eyebrow}>{product.labelKind} · {product.volume}</p>
          <h1>{product.title}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <p>{product.blurb}</p>
          <p>{product.labelUse}</p>
          <div className={styles.buy}>
            <AddToCartButton slug={slug} title={product.title} price={product.price} image={product.image} />
          </div>
        </div>
      </div>
    </main>
  );
}
