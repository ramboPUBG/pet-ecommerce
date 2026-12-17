"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const slides = [
  { src: "/slide_1_img.jpg", alt: "Ưu đãi thức ăn và dinh dưỡng chính hãng cho thú cưng" },
  { src: "/slide_3_img.jpg", alt: "Chăm sóc chó mèo toàn diện cùng PetSpots" },
];

export default function HeroSlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 4500, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  return (
    <section className="w-full">
      <div className="group relative w-full overflow-hidden bg-neutral-9">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {slides.map((slide, index) => (
              <div
                key={slide.src}
                className="relative min-w-0 flex-[0_0_100%]"
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  width={4096}
                  height={1024}
                  sizes="100vw"
                  className="block h-auto w-full"
                  priority={index === 0}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={scrollPrev}
          aria-label="Slide trước"
          className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-neutral-1 shadow-sm backdrop-blur-xs transition-all hover:bg-white sm:left-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <FaChevronLeft size={13} />
        </button>

        <button
          type="button"
          onClick={scrollNext}
          aria-label="Slide tiếp theo"
          className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-neutral-1 shadow-sm backdrop-blur-xs transition-all hover:bg-white sm:right-4 sm:h-10 sm:w-10 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <FaChevronRight size={13} />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-neutral-black/30 px-2.5 py-1.5 backdrop-blur-xs">
          {slides.map((slide, index) => {
            const isActive = index === selectedIndex;
            return (
              <button
                key={slide.src}
                type="button"
                onClick={() => scrollTo(index)}
                aria-label={`Chuyển tới banner ${index + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all ${
                  isActive ? "w-6 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
