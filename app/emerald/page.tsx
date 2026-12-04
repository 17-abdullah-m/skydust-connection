import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, products } from "@/lib/products";
import { categories, categoryOf } from "./catalog";
import { ProductPhoto } from "../components/ProductPhoto";
import { Packshot } from "./Packshot";
import styles from "./store.module.css";

const featured = ["reeds-premium-midnight-oud", "oil-arabian-amber", "candle-white-musk", "spray-premium-ocean-linen"];
const pageSize = 12;

function collectionHref(view: string, page = 1, search = "") {
  const query = new URLSearchParams({ view });
  if (search) query.set("q", search);
  if (page > 1) query.set("page", String(page));
  return `/emerald?${query}#collection`;
}

export default async function EmeraldPage({ searchParams }: PageProps<"/emerald">) {
  const { view, page, q } = await searchParams;
  const category = categories.find(({ id }) => id === view);
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const active = category?.id ?? (view === "all" || search ? "all" : "featured");
  const matching = active === "featured"
    ? featured.flatMap((slug) => products.filter((product) => product.slug === slug))
    : products.filter((product) => {
      if (active !== "all" && categoryOf(product) !== active) return false;
      const text = [product.title, product.labelKind, product.blurb].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term));
    });
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const requested = typeof page === "string" ? Number(page) : 1;
  const current = Number.isInteger(requested) ? Math.min(Math.max(1, requested), pageCount) : 1;
  const visible = matching.slice((current - 1) * pageSize, current * pageSize);

  return (
    <main>
      {active === "featured" && (
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>THE EMERALD EDIT</p>
            <h1>Make room<br />for <em>fragrance.</em></h1>
            <p>From the first light of a candle to the last notes of oud. Find a scent that feels at home.</p>
            <Link className={styles.primary} href="#collection">Explore the collection <span className={styles.arrow} aria-hidden="true" /></Link>
          </div>
          <div className={styles.heroImage}>
            <Image src="/emerald/hero.webp" alt="SKYDUST emerald reed diffuser, candle and boxed home fragrance" fill preload sizes="(max-width: 760px) 100vw, 60vw" />
          </div>
        </section>
      )}
      <section className={styles.collection} id="collection">
        <div className={styles.collectionHeading}>
          {active === "featured" ? <h2>Find your signature scent</h2> : <h1>{category?.name ?? "All fragrances"}</h1>}
          {active === "featured" && <Link className={styles.textLink} href={collectionHref("all")}>Shop all <span className={styles.arrow} aria-hidden="true" /></Link>}
        </div>
        <Form action="/emerald#collection" className={styles.search} key={search} role="search">
          <input type="hidden" name="view" value={category?.id ?? "all"} />
          <input type="search" name="q" aria-label="Search fragrances" placeholder="Search by scent or product" defaultValue={search} maxLength={100} />
          <button type="submit">Search</button>
        </Form>
        <nav className={styles.filters} aria-label="Filter by fragrance type">
          <Link href="/emerald#collection" aria-current={active === "featured" ? "page" : undefined}>Featured</Link>
          <Link href={collectionHref("all", 1, search)} aria-current={active === "all" ? "page" : undefined}>All</Link>
          {categories.map(({ id, name }) => (
            <Link key={id} href={collectionHref(id, 1, search)} aria-current={active === id ? "page" : undefined}>{name}</Link>
          ))}
        </nav>
        {search && <p className={styles.resultCount}>{matching.length} {matching.length === 1 ? "result" : "results"} for “{search}” · <Link className={styles.textLink} href={collectionHref(active)}>Clear search</Link></p>}
        <div className={styles.grid}>
          {visible.map((product) => (
            <article className={styles.card} key={product.slug}>
              <Link href={`/emerald/products/${product.slug}`}>
                {active === "featured" ? <Packshot product={product} /> : <ProductPhoto product={product} />}
                <p className={styles.productType}>{product.labelKind}{product.volume && ` · ${product.volume}`}</p>
                <h3>{product.title}</h3>
              </Link>
              <p className={styles.price}>{product.price === null ? "Price on request" : formatPrice(product.price)}</p>
            </article>
          ))}
        </div>
        {pageCount > 1 && (
          <nav className={styles.pagination} aria-label="Catalog pages">
            {current > 1 && <Link href={collectionHref(active, current - 1, search)} rel="prev">← Previous</Link>}
            <span>Page {current} of {pageCount}</span>
            {current < pageCount && <Link href={collectionHref(active, current + 1, search)} rel="next">Next →</Link>}
          </nav>
        )}
      </section>
    </main>
  );
}
