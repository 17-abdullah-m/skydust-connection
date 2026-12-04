import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogueSpecs } from "@/app/components/CatalogueSpecs";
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
          <p className={styles.eyebrow}>{product.labelKind}{product.volume && ` · ${product.volume}`}</p>
          <h1>{product.title}</h1>
          <p className={styles.price}>{product.price === null ? "Price on request" : formatPrice(product.price)}</p>
          <p>{product.blurb}</p>
          {product.labelUse && <p>{product.labelUse}</p>}
          <CatalogueSpecs product={product} />
          <div className={styles.buy}>
            {product.price === null ? (
              <Link href="/contact" className={styles.primary}>Enquire about this machine</Link>
            ) : (
              <AddToCartButton slug={slug} title={product.title} price={product.price} image={product.image} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
