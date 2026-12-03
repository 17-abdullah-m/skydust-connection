"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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
];

const slideDuration = 5_600;

export function HeroSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const section = useRef<HTMLElement>(null);
  const slide = slides[activeIndex];

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (reducedMotion.matches || section.current?.matches(":hover, :focus-within")) return;
      setActiveIndex((index) => (index + 1) % slides.length);
    }, slideDuration);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section ref={section} className="bg-neutral-100" aria-label="Product slideshow">
      <Link href={slide.href} className="relative block aspect-[3/2] w-full sm:max-h-[64vh] lg:max-h-[72vh]">
        <Image
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          fill
          preload={activeIndex === 0}
          loading={activeIndex === 0 ? undefined : "eager"}
          sizes="(min-width: 1024px) min(100vw, 108vh), (min-width: 640px) min(100vw, 96vh), 100vw"
          className="hero-slide-image object-contain"
        />
      </Link>
    </section>
  );
}
