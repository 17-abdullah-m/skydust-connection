import Image from "next/image";
import styles from "./CollectionArtwork.module.css";

const bottleWordmarks: Record<string, string> = {
  "/collections/diffusers-packaging.webp": "diffuser",
  "/collections/oils-packaging.webp": "oil",
  "/collections/spray-packaging.webp": "spray",
};

export function CollectionArtwork({ src, sizes, animated = false }: {
  src: string;
  sizes: string;
  animated?: boolean;
}) {
  const bottle = bottleWordmarks[src];

  return (
    <div className={`${styles.artwork} absolute inset-0 ${animated ? "collection-kenburns" : "transition duration-700 ease-out group-hover:scale-110"}`}>
      <Image src={src} alt="" fill sizes={sizes} className="object-cover" />
      {bottle && (
        <span className={styles.wordmark} data-bottle={bottle} aria-hidden="true">
          SKYDUST
        </span>
      )}
    </div>
  );
}
