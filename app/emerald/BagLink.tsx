"use client";

import Link from "next/link";
import { useCart } from "../components/CartProvider";
import styles from "./store.module.css";

export function BagLink() {
  const { count } = useCart();
  return <Link className={styles.bag} href="/emerald/bag">Bag <span aria-live="polite">{count}</span></Link>;
}
