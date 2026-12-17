"use client";

import Link from "next/link";
import { useState } from "react";
import { FaChevronDown, FaChevronRight } from "react-icons/fa";
import { ORIGIN_FILTERS, type CategoryBrandFilterOption } from "@/utils/category";
import { type Category, type Subcategory } from "@/types/category";

interface SidebarCategory extends Omit<Category, "subcategories"> {
  subcategories: Subcategory[];
}

interface CategorySidebarProps {
  categories: SidebarCategory[];
  currentCategorySlug: string;
  currentSubcategorySlug?: string;
  brandFilters: CategoryBrandFilterOption[];
  selectedBrands: string[];
  selectedOrigins: string[];
  selectedProductType: string;
  minPrice: number;
  maxPrice: number;
  draftMinPrice: number;
  draftMaxPrice: number;
  formatPrice: (value: number) => string;
  onToggleBrand: (brandId: string) => void;
  onToggleOrigin: (origin: string) => void;
  onSelectProductType: (value: string) => void;
  onDraftMinPriceChange: (value: number) => void;
  onDraftMaxPriceChange: (value: number) => void;
  onApplyFilter: () => void;
  onResetFilter: () => void;
}

const PRICE_PRESETS = [
  { label: "Dưới 200k", min: 0, max: 200_000 },
  { label: "200k – 500k", min: 200_000, max: 500_000 },
  { label: "500k – 1tr", min: 500_000, max: 1_000_000 },
  { label: "Trên 1tr", min: 1_000_000, max: 5_000_000 },
];

const PRODUCT_TYPES = [
  { id: "new", name: "Sản phẩm mới" },
  { id: "popular", name: "Sản phẩm ưa chuộng" },
  { id: "best-selling", name: "Sản phẩm bán chạy" },
];

export default function CategorySidebar({
  categories,
  currentCategorySlug,
  currentSubcategorySlug,
  brandFilters,
  selectedBrands,
  selectedOrigins,
  selectedProductType,
  minPrice,
  maxPrice,
  draftMinPrice,
  draftMaxPrice,
  formatPrice,
  onToggleBrand,
  onToggleOrigin,
  onSelectProductType,
  onDraftMinPriceChange,
  onDraftMaxPriceChange,
  onApplyFilter,
  onResetFilter,
}: CategorySidebarProps) {
  const [openCategorySlug, setOpenCategorySlug] = useState(currentCategorySlug);
  const selectedSubcategorySlug = currentSubcategorySlug ?? "";

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-7 bg-white">
      <div className="divide-y divide-neutral-8">
        {/* Danh mục sản phẩm */}
        <section className="p-4 sm:p-5">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-4">
            Danh mục sản phẩm
          </h2>

          <div className="space-y-1">
            {categories.map((item) => {
              const isOpen = openCategorySlug === item.slug;
              const isCurrent = item.slug === currentCategorySlug;

              return (
                <div key={item._id}>
                  <div
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                      isCurrent
                        ? "bg-primary-6 font-semibold text-primary-1"
                        : "font-medium text-neutral-2 hover:bg-neutral-9 hover:text-neutral-black"
                    }`}
                  >
                    <Link
                      href={`/category/${item.slug}`}
                      className="min-w-0 flex-1 truncate text-left"
                    >
                      {item.name}
                    </Link>
                    {item.subcategories.length > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenCategorySlug((prev) => (prev === item.slug ? "" : item.slug))
                        }
                        className="ml-2 rounded-md p-1 text-neutral-4 transition-colors hover:text-primary-1"
                        aria-label={isOpen ? "Thu gọn danh mục" : "Mở rộng danh mục"}
                      >
                        {isOpen ? <FaChevronDown size={10} /> : <FaChevronRight size={10} />}
                      </button>
                    ) : null}
                  </div>

                  {isOpen && item.subcategories.length > 0 ? (
                    <div className="ml-3 mt-1 space-y-0.5 border-l border-neutral-8 pl-3">
                      {item.subcategories.map((sub) => {
                        const isSelected =
                          item.slug === currentCategorySlug &&
                          sub.slug === selectedSubcategorySlug;

                        return (
                          <Link
                            key={sub._id}
                            href={`/category/${item.slug}/${sub.slug}`}
                            className={`block rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                              isSelected
                                ? "bg-neutral-9 font-semibold text-primary-1"
                                : "text-neutral-4 hover:bg-neutral-9 hover:text-neutral-black"
                            }`}
                          >
                            {sub.name}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Loại sản phẩm */}
        <section className="p-4 sm:p-5">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-4">
            Nhóm nổi bật
          </h3>
          <div className="space-y-2">
            {PRODUCT_TYPES.map((type) => (
              <label
                key={type.id}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-2 transition-colors hover:text-neutral-black"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-neutral-6 accent-primary-1"
                  checked={selectedProductType === type.id}
                  onChange={() =>
                    onSelectProductType(selectedProductType === type.id ? "" : type.id)
                  }
                />
                <span>{type.name}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Thương hiệu */}
        {brandFilters.length > 0 ? (
          <section className="p-4 sm:p-5">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-4">
              Thương hiệu
            </h3>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {brandFilters.map((brand) => (
                <label
                  key={brand.id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-2 transition-colors hover:text-neutral-black"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-neutral-6 accent-primary-1"
                    checked={selectedBrands.includes(brand.id)}
                    onChange={() => onToggleBrand(brand.id)}
                  />
                  <span className="truncate">{brand.name}</span>
                </label>
              ))}
            </div>
          </section>
        ) : null}

        {/* Xuất xứ */}
        <section className="p-4 sm:p-5">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-4">
            Xuất xứ
          </h3>
          <div className="space-y-2">
            {ORIGIN_FILTERS.map((origin) => (
              <label
                key={origin}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-2 transition-colors hover:text-neutral-black"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-neutral-6 accent-primary-1"
                  checked={selectedOrigins.includes(origin)}
                  onChange={() => onToggleOrigin(origin)}
                />
                <span>{origin}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Khoảng giá */}
        <section className="p-4 sm:p-5">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-4">
            Khoảng giá
          </h3>

          {/* Quick Price Presets */}
          <div className="mb-4 grid grid-cols-2 gap-1.5">
            {PRICE_PRESETS.map((preset) => {
              const isSelected =
                draftMinPrice === preset.min && draftMaxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onDraftMinPriceChange(preset.min);
                    onDraftMaxPriceChange(preset.max);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-primary-1 bg-primary-6 text-primary-1"
                      : "border-neutral-7 bg-neutral-9 text-neutral-2 hover:border-neutral-5 hover:bg-white"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-neutral-4">
                <span>Từ</span>
                <span className="price-nums font-semibold text-neutral-1">
                  {formatPrice(draftMinPrice)}
                </span>
              </div>
              <input
                type="range"
                min={minPrice}
                max={maxPrice}
                step={50_000}
                value={draftMinPrice}
                onChange={(event) => onDraftMinPriceChange(Number(event.target.value))}
                className="w-full accent-primary-1"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-neutral-4">
                <span>Đến</span>
                <span className="price-nums font-semibold text-neutral-1">
                  {formatPrice(draftMaxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={minPrice}
                max={maxPrice}
                step={50_000}
                value={draftMaxPrice}
                onChange={(event) => onDraftMaxPriceChange(Number(event.target.value))}
                className="w-full accent-primary-1"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Filter Actions */}
      <div className="flex items-center gap-2 border-t border-neutral-8 bg-neutral-9/60 p-4">
        <button
          type="button"
          onClick={onApplyFilter}
          className="flex-1 rounded-xl bg-primary-1 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
        >
          Áp dụng
        </button>
        <button
          type="button"
          onClick={onResetFilter}
          className="rounded-xl border border-neutral-7 bg-white px-4 py-2.5 text-sm font-medium text-neutral-2 transition-colors hover:bg-neutral-8"
        >
          Đặt lại
        </button>
      </div>
    </div>
  );
}
