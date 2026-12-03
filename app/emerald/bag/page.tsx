"use client";

import Link from "next/link";
import { CheckoutButton } from "@/app/components/CheckoutButton";
import { useCart } from "@/app/components/CartProvider";
import { formatPrice, getProduct } from "@/lib/products";
import { Packshot } from "../Packshot";
import styles from "../store.module.css";

export default function EmeraldBag() {
  const { add, decrease, lines, remove, total } = useCart();

  return (
    <main className={styles.collection}>
      <div className={styles.collectionHeading}>
        <h1>Your bag</h1>
        <Link className={styles.textLink} href="/emerald?view=all#collection">Continue shopping</Link>
      </div>
      {lines.length === 0 ? (
        <p className={styles.emptyBag}>Your bag is empty.</p>
      ) : (
        <div className={styles.bagGrid}>
          <ul className={styles.bagItems}>
            {lines.map(({ qty, ...line }) => {
              const product = getProduct(line.slug);
              return (
                <li className={styles.bagItem} key={line.slug}>
                  {product && <Link className={styles.bagPhoto} href={`/emerald/products/${line.slug}`}><Packshot product={product} /></Link>}
                  <div>
                    <Link className={styles.bagTitle} href={`/emerald/products/${line.slug}`}>{line.title}</Link>
                    <p className={styles.price}>{formatPrice(line.price)}</p>
                    <div className={styles.quantity}>
                      <button type="button" onClick={() => decrease(line.slug)} disabled={qty <= 1} aria-label={`Decrease quantity of ${line.title}`}>−</button>
                      <span aria-live="polite">{qty}</span>
                      <button type="button" onClick={() => add(line)} disabled={qty >= (product?.stock ?? 0)} aria-label={`Increase quantity of ${line.title}`}>+</button>
                    </div>
                    <button className={styles.textLink} type="button" onClick={() => remove(line.slug)} aria-label={`Remove ${line.title}`}>Remove</button>
                  </div>
                  <p className={styles.price}>{formatPrice(line.price * qty)}</p>
                </li>
              );
            })}
          </ul>
          <aside className={styles.bagSummary} aria-label="Order summary">
            <h2>Order summary</h2>
            <p><span>Subtotal</span><strong>{formatPrice(total)}</strong></p>
            <CheckoutButton cartPath="/emerald/bag" />
          </aside>
        </div>
      )}
    </main>
  );
}
