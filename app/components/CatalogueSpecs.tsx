import type { Product } from "@/lib/products";

export function CatalogueSpecs({ product }: { product: Product }) {
  if (!product.catalogueSpecs) return null;

  return (
    <dl className="mt-4 grid max-w-md grid-cols-2 gap-x-5 gap-y-3 text-sm">
      <div><dt className="text-neutral-500">Capacity</dt><dd>{product.volume}</dd></div>
      <div><dt className="text-neutral-500">Catalogue coverage</dt><dd>{product.catalogueSpecs.coverage}</dd></div>
      <div><dt className="text-neutral-500">Power</dt><dd>{product.catalogueSpecs.power}</dd></div>
    </dl>
  );
}
