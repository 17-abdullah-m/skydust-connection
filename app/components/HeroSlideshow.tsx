"use client";

import Image from "next/image";
import Link from "next/link";

const slides = [
  {
    src: "/slides/slide-mino-skydust.png",
    href: "/products/diffuser-midnight-oud",
    alt: "SKYDUST Midnight Oud diffuser",
  },
  {
    src: "/slides/slide-trio-skydust.png",
    href: "/products/diffuser-velvet-rose",
    alt: "SKYDUST Velvet Rose set",
  },
  {
    src: "/slides/slide-lobby-skydust.png",
    href: "/collections/room-diffusers",
    alt: "SKYDUST commercial diffuser",
  },
  {
    src: "/slides/slide-car-skydust.png",
    href: "/collections/car-diffusers",
    alt: "SKYDUST car diffuser",
  },
  {
    src: "/slides/slide-oils-skydust.png",
    href: "/collections/aroma-oils-diffusers",
    alt: "SKYDUST aroma oils",
  },
  {
    src: "/slides/catalogue-room.webp",
    href: "/collections/machine-catalogue",
    alt: "Compact scent diffusers on a living room console",
    fullFrame: true,
  },
  {
    src: "/slides/catalogue-car.webp",
    href: "/collections/car-diffusers",
    alt: "Compact scent diffuser in a car interior",
    fullFrame: true,
  },
  {
    src: "/slides/catalogue-commercial.webp",
    href: "/collections/machine-catalogue",
    alt: "Commercial scent diffuser in a meeting room",
    fullFrame: true,
  },
];

const loop = [...slides, ...slides];

export function HeroSlideshow() {
  return (
    <section className="relative overflow-hidden bg-neutral-100" aria-label="Product slideshow">
      <div className="hero-slide-track flex" style={{ animationDuration: `${slides.length * 5.6}s` }}>
        {loop.map((slide, index) => (
          <Link
            key={`${slide.src}-${index}`}
            href={slide.href}
            className="relative h-[48vh] w-screen shrink-0 sm:h-[64vh] lg:h-[72vh]"
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={index === 0}
              sizes="100vw"
              className={slide.fullFrame ? "object-contain" : "object-cover"}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
