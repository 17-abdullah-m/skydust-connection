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
  const [step, setStep] = useState(0);
  const section = useRef<HTMLElement>(null);
  const activeIndex = step % slides.length;
  const previousIndex = (activeIndex + slides.length - 1) % slides.length;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (reducedMotion.matches || section.current?.matches(":focus-within")) return;
      setStep((current) => current + 1);
    }, slideDuration);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      ref={section}
      className="relative aspect-[3/2] w-full overflow-hidden bg-neutral-100 sm:max-h-[64vh] lg:max-h-[72vh]"
      aria-label="Product slideshow"
    >
      {slides.map((slide, index) => {
        const active = index === activeIndex;
        const position = active
          ? step === 0 ? "initial" : "entering"
          : step > 0 && index === previousIndex ? "exiting" : "hidden";
        return (
          <Link
            key={slide.src}
            href={slide.href}
            className="hero-slide-panel absolute inset-0"
            data-position={position}
            aria-hidden={!active}
            tabIndex={active ? undefined : -1}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              preload={index === 0}
              loading={index === 0 ? undefined : "eager"}
              sizes="(min-width: 1024px) min(100vw, 108vh), (min-width: 640px) min(100vw, 96vh), 100vw"
              className="object-contain"
            />
          </Link>
        );
      })}
    </section>
  );
}
