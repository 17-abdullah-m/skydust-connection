import type { Metadata } from "next";
import Link from "next/link";
import { BagLink } from "./BagLink";
import styles from "./store.module.css";

export const metadata: Metadata = {
  title: "SKYDUST | The Emerald Edit",
  description: "Explore SKYDUST home fragrance, from aroma oils and reed diffusers to candles and room sprays.",
};

export default function EmeraldLayout({ children }: LayoutProps<"/emerald">) {
  return (
    <div className={styles.store}>
      <div className={styles.ribbon}>HOME FRAGRANCE FOR PAKISTAN &amp; OMAN</div>
      <header className={styles.header}>
        <Link className={styles.wordmark} href="/emerald">SKYDUST</Link>
        <nav aria-label="Storefront">
          <Link href="/emerald#collection">Shop</Link>
          <Link href="/emerald?view=all#collection">Collections</Link>
          <Link href="/about">About</Link>
        </nav>
        <BagLink />
      </header>
      {children}
      <footer className={styles.footer}>
        <Link className={styles.wordmark} href="/emerald">SKYDUST</Link>
        <nav aria-label="Footer">
          <Link href="/contact">Contact</Link>
          <Link href="/refund">Returns</Link>
          <Link href="/">Original storefront</Link>
        </nav>
      </footer>
    </div>
  );
}
