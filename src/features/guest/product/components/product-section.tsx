"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import Link from "next/link";
import ProductCard, { type Product } from "./product-card";

interface ProductSectionProps {
  title?: string;
  subtitle?: string;
  countdownTo?: string;
  products?: Product[];
  viewAllHref?: string;
  variant?: "default" | "flash-sale";
}

export default function ProductSection({
  title = "Gợi ý dành cho bạn",
  subtitle,
  countdownTo,
  products = [],
  viewAllHref = "/category",
  variant,
}: ProductSectionProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    slidesToScroll: 1,
    align: "start",
  });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const [now, setNow] = useState(() => Date.now());

  const resolvedVariant = variant ?? (countdownTo ? "flash-sale" : "default");
  const isFlashSale = resolvedVariant === "flash-sale";

  useEffect(() => {
    if (!countdownTo) return;
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, [countdownTo]);

  const countdownParts = useMemo(() => {
    if (!countdownTo) return null;

    const endTime = new Date(countdownTo).getTime();
    if (Number.isNaN(endTime)) return null;

    const totalSeconds = Math.max(0, Math.floor((endTime - now) / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds, isEnded: totalSeconds <= 0 };
  }, [countdownTo, now]);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className={isFlashSale ? "my-4 sm:my-6" : "py-6 sm:py-8"}>
      <div
        className={
          isFlashSale
            ? "rounded-2xl border border-primary-5/70 bg-linear-to-b from-primary-6/75 via-white to-white p-4 sm:p-6"
            : ""
        }
      >
        {/* Section Header */}
        <div
          className={`mb-5 flex flex-wrap items-end justify-between gap-3 ${
            isFlashSale ? "" : "border-b border-neutral-8 pb-3"
          }`}
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              {isFlashSale ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-1 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  Ưu đãi
                </span>
              ) : null}

              <h2 className="text-lg font-bold tracking-tight text-neutral-black sm:text-xl">
                {title}
              </h2>

              {countdownParts ? (
                <div className="price-nums flex items-center gap-1">
                  {countdownParts.days > 0 ? (
                    <>
                      <span className="rounded-md bg-neutral-black px-2 py-0.5 text-xs font-bold text-white">
                        {String(countdownParts.days).padStart(2, "0")}d
                      </span>
                      <span className="text-xs font-bold text-neutral-4">:</span>
                    </>
                  ) : null}
                  <span className="rounded-md bg-neutral-black px-2 py-0.5 text-xs font-bold text-white">
                    {String(countdownParts.hours).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-bold text-neutral-4">:</span>
                  <span className="rounded-md bg-neutral-black px-2 py-0.5 text-xs font-bold text-white">
                    {String(countdownParts.minutes).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-bold text-neutral-4">:</span>
                  <span className="rounded-md bg-primary-1 px-2 py-0.5 text-xs font-bold text-white">
                    {String(countdownParts.seconds).padStart(2, "0")}
                  </span>
                  {countdownParts.isEnded ? (
                    <span className="ml-1 text-xs font-semibold text-primary-1">
                      Đã kết thúc
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>

            {subtitle ? (
              <p className="text-xs text-neutral-4 sm:text-sm">{subtitle}</p>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={viewAllHref}
              className="text-xs font-semibold text-neutral-3 transition-colors hover:text-primary-1 sm:text-sm"
            >
              Xem tất cả →
            </Link>

            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={scrollPrev}
                aria-label="Xem sản phẩm trước"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-7 bg-white text-neutral-3 transition-colors hover:border-neutral-4 hover:text-neutral-black"
              >
                <FaChevronLeft size={11} />
              </button>
              <button
                type="button"
                onClick={scrollNext}
                aria-label="Xem sản phẩm tiếp theo"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-7 bg-white text-neutral-3 transition-colors hover:border-neutral-4 hover:text-neutral-black"
              >
                <FaChevronRight size={11} />
              </button>
            </div>
          </div>
        </div>

        {/* Product Carousel */}
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="-mx-1.5 flex sm:-mx-2">
            {products.map((product) => (
              <div
                key={product._id}
                className="flex shrink-0 basis-1/2 flex-col px-1.5 sm:px-2 md:basis-1/3 lg:basis-1/4"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
