"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { FaChevronRight } from "react-icons/fa";
import { IoCloseOutline, IoOptionsOutline } from "react-icons/io5";
import CategorySidebar from "@/features/guest/category/components/category-sidebar";
import ProductCard, {
  type Product,
} from "@/features/guest/product/components/product-card";
import {
  type CategoryBrandFilterOption,
  type SidebarCategory,
} from "@/utils/category";

interface CategoryProductsPageProps {
  sidebarCategories: SidebarCategory[];
  currentCategorySlug: string;
  currentSubcategorySlug?: string;
  categoryName: string;
  subcategoryName?: string;
  brandFilters: CategoryBrandFilterOption[];
  initialSelectedBrandIds: string[];
  initialSelectedOrigins: string[];
  initialMinPrice?: number;
  initialMaxPrice?: number;
  initialSelectedProductType?: string;
  products: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

type SortMode = "default" | "price-asc" | "price-desc";

const formatPrice = (value: number) => `${value.toLocaleString("vi-VN")}₫`;
const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 5_000_000;

const PRODUCT_TYPE_LABELS: Record<string, string> = {
  new: "Sản phẩm mới",
  popular: "Sản phẩm ưa chuộng",
  "best-selling": "Sản phẩm bán chạy",
};

const normalizeBrandToken = (value: string): string =>
  value.replace(/\+/g, " ").trim().toLowerCase();

export default function CategoryProductsPage({
  sidebarCategories,
  currentCategorySlug,
  currentSubcategorySlug,
  categoryName,
  subcategoryName,
  brandFilters,
  initialSelectedBrandIds,
  initialSelectedOrigins,
  initialMinPrice,
  initialMaxPrice,
  initialSelectedProductType,
  products,
  pagination,
}: CategoryProductsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const minPrice = DEFAULT_MIN_PRICE;
  const maxPrice = DEFAULT_MAX_PRICE;

  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialSelectedBrandIds,
  );
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>(
    initialSelectedOrigins,
  );
  const [draftMinPrice, setDraftMinPrice] = useState(
    initialMinPrice ?? minPrice,
  );
  const [draftMaxPrice, setDraftMaxPrice] = useState(
    initialMaxPrice ?? maxPrice,
  );
  const [selectedProductType, setSelectedProductType] = useState<string>(
    initialSelectedProductType ?? "",
  );
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const buildUrl = (overrides: Record<string, string | number>) => {
    const nextParams = new URLSearchParams(currentSearchParams.toString());
    Object.entries(overrides).forEach(([k, v]) => {
      nextParams.set(k, String(v));
    });
    return `${pathname}?${nextParams.toString()}`;
  };

  const brandTokenToId = useMemo(() => {
    const map = new Map<string, string>();
    for (const brand of brandFilters) {
      map.set(brand.id, brand.id);
      map.set(normalizeBrandToken(brand.id), brand.id);
      map.set(normalizeBrandToken(brand.name), brand.id);
    }
    return map;
  }, [brandFilters]);

  const brandIdToName = useMemo(() => {
    const map = new Map<string, string>();
    for (const brand of brandFilters) {
      map.set(brand.id, brand.name);
    }
    return map;
  }, [brandFilters]);

  const sortedProducts = useMemo(() => {
    if (sortMode === "price-asc") {
      return [...products].sort((a, b) => a.price - b.price);
    }
    if (sortMode === "price-desc") {
      return [...products].sort((a, b) => b.price - a.price);
    }
    return products;
  }, [products, sortMode]);

  const toggleSelection = (
    value: string,
    selectedValues: string[],
    setSelectedValues: (values: string[]) => void,
  ) => {
    if (selectedValues.includes(value)) {
      setSelectedValues(selectedValues.filter((item) => item !== value));
      return;
    }
    setSelectedValues([...selectedValues, value]);
  };

  const pushFilterParams = (overrides: {
    brands?: string[];
    origins?: string[];
    productType?: string;
    min?: number;
    max?: number;
  }) => {
    const nextParams = new URLSearchParams(currentSearchParams.toString());
    const brands = overrides.brands ?? selectedBrands;
    const origins = overrides.origins ?? selectedOrigins;
    const productType =
      overrides.productType !== undefined ? overrides.productType : selectedProductType;
    const nextMin = overrides.min !== undefined ? overrides.min : draftMinPrice;
    const nextMax = overrides.max !== undefined ? overrides.max : draftMaxPrice;

    const normalizedMinPrice = Math.min(nextMin, nextMax);
    const normalizedMaxPrice = Math.max(nextMin, nextMax);

    const normalizedSelectedBrandIds = [
      ...new Set(
        brands
          .map((token) => {
            const trimmedToken = token.trim();
            if (OBJECT_ID_REGEX.test(trimmedToken)) {
              return trimmedToken;
            }
            return brandTokenToId.get(normalizeBrandToken(trimmedToken));
          })
          .filter((value): value is string => Boolean(value)),
      ),
    ];

    if (normalizedSelectedBrandIds.length > 0) {
      nextParams.set("brandIds", normalizedSelectedBrandIds.join(","));
    } else {
      nextParams.delete("brandIds");
    }

    if (origins.length > 0) {
      nextParams.set("origins", origins.join(","));
    } else {
      nextParams.delete("origins");
    }

    if (productType) {
      nextParams.set("productType", productType);
    } else {
      nextParams.delete("productType");
    }

    if (normalizedMinPrice > minPrice || normalizedMaxPrice < maxPrice) {
      nextParams.set("minPrice", String(normalizedMinPrice));
      nextParams.set("maxPrice", String(normalizedMaxPrice));
    } else {
      nextParams.delete("minPrice");
      nextParams.delete("maxPrice");
    }

    nextParams.delete("page");

    const queryString = nextParams.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const handleApplyFilter = () => {
    pushFilterParams({});
  };

  const handleResetFilter = () => {
    setSelectedBrands([]);
    setSelectedOrigins([]);
    setSelectedProductType("");
    setDraftMinPrice(minPrice);
    setDraftMaxPrice(maxPrice);

    const nextParams = new URLSearchParams(currentSearchParams.toString());
    nextParams.delete("brandIds");
    nextParams.delete("origins");
    nextParams.delete("minPrice");
    nextParams.delete("maxPrice");
    nextParams.delete("productType");
    nextParams.delete("page");

    const queryString = nextParams.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const hasPriceFilter =
    (initialMinPrice !== undefined && initialMinPrice > minPrice) ||
    (initialMaxPrice !== undefined && initialMaxPrice < maxPrice);

  const activeFilterCount =
    initialSelectedBrandIds.length +
    initialSelectedOrigins.length +
    (initialSelectedProductType ? 1 : 0) +
    (hasPriceFilter ? 1 : 0);

  const pageHeading = subcategoryName || categoryName || "Tất cả sản phẩm";

  return (
    <div className="container mx-auto px-4 py-5 sm:py-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-2 text-xs text-neutral-4 sm:text-sm"
      >
        <Link href="/" className="transition-colors hover:text-primary-1">
          Trang chủ
        </Link>
        <FaChevronRight size={9} className="text-neutral-5" />
        {currentCategorySlug ? (
          <Link
            href={`/category/${currentCategorySlug}`}
            className={`transition-colors hover:text-primary-1 ${
              !subcategoryName ? "font-semibold text-neutral-1" : ""
            }`}
          >
            {categoryName}
          </Link>
        ) : (
          <span className="font-semibold text-neutral-1">{categoryName}</span>
        )}
        {subcategoryName ? (
          <>
            <FaChevronRight size={9} className="text-neutral-5" />
            <span className="font-semibold text-neutral-1">{subcategoryName}</span>
          </>
        ) : null}
      </nav>

      {/* Page Title */}
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-black sm:text-3xl">
          {pageHeading}
        </h1>
        <p className="price-nums text-sm text-neutral-4">
          <span className="font-semibold text-neutral-1">{pagination.total}</span> sản phẩm
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr] lg:gap-8">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-36">
            <CategorySidebar
              categories={sidebarCategories}
              currentCategorySlug={currentCategorySlug}
              currentSubcategorySlug={currentSubcategorySlug}
              brandFilters={brandFilters}
              selectedBrands={selectedBrands}
              selectedOrigins={selectedOrigins}
              selectedProductType={selectedProductType}
              minPrice={minPrice}
              maxPrice={maxPrice}
              draftMinPrice={draftMinPrice}
              draftMaxPrice={draftMaxPrice}
              formatPrice={formatPrice}
              onToggleBrand={(brandId) =>
                toggleSelection(brandId, selectedBrands, setSelectedBrands)
              }
              onToggleOrigin={(origin) =>
                toggleSelection(origin, selectedOrigins, setSelectedOrigins)
              }
              onSelectProductType={setSelectedProductType}
              onDraftMinPriceChange={setDraftMinPrice}
              onDraftMaxPriceChange={setDraftMaxPrice}
              onApplyFilter={handleApplyFilter}
              onResetFilter={handleResetFilter}
            />
          </div>
        </aside>

        {/* Main Listing Column */}
        <section className="min-w-0">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-7 bg-neutral-9/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-7 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-1 transition hover:border-neutral-4 lg:hidden"
              >
                <IoOptionsOutline size={16} />
                <span>Bộ lọc</span>
                {activeFilterCount > 0 ? (
                  <span className="price-nums inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-1 px-1 text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                ) : null}
              </button>

              <span className="hidden text-sm text-neutral-3 lg:inline">
                Hiển thị <strong className="price-nums text-neutral-black">{products.length}</strong> /{" "}
                <span className="price-nums">{pagination.total}</span> sản phẩm
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="category-sort"
                className="text-xs font-medium text-neutral-4 sm:text-sm"
              >
                Sắp xếp:
              </label>
              <select
                id="category-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="rounded-xl border border-neutral-7 bg-white px-3 py-2 text-xs font-medium text-neutral-1 outline-none transition focus:border-neutral-4 sm:text-sm"
              >
                <option value="default">Phù hợp nhất</option>
                <option value="price-asc">Giá: Thấp đến cao</option>
                <option value="price-desc">Giá: Cao đến thấp</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilterCount > 0 ? (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {initialSelectedProductType ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProductType("");
                    pushFilterParams({ productType: "" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-7 bg-white px-3 py-1 text-xs font-medium text-neutral-2 transition hover:border-primary-1 hover:text-primary-1"
                >
                  <span>
                    {PRODUCT_TYPE_LABELS[initialSelectedProductType] ??
                      initialSelectedProductType}
                  </span>
                  <IoCloseOutline size={14} />
                </button>
              ) : null}

              {initialSelectedBrandIds.map((brandId) => (
                <button
                  key={brandId}
                  type="button"
                  onClick={() => {
                    const nextBrands = selectedBrands.filter((id) => id !== brandId);
                    setSelectedBrands(nextBrands);
                    pushFilterParams({ brands: nextBrands });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-7 bg-white px-3 py-1 text-xs font-medium text-neutral-2 transition hover:border-primary-1 hover:text-primary-1"
                >
                  <span>{brandIdToName.get(brandId) ?? brandId}</span>
                  <IoCloseOutline size={14} />
                </button>
              ))}

              {initialSelectedOrigins.map((origin) => (
                <button
                  key={origin}
                  type="button"
                  onClick={() => {
                    const nextOrigins = selectedOrigins.filter((item) => item !== origin);
                    setSelectedOrigins(nextOrigins);
                    pushFilterParams({ origins: nextOrigins });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-7 bg-white px-3 py-1 text-xs font-medium text-neutral-2 transition hover:border-primary-1 hover:text-primary-1"
                >
                  <span>Xuất xứ: {origin}</span>
                  <IoCloseOutline size={14} />
                </button>
              ))}

              {hasPriceFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraftMinPrice(minPrice);
                    setDraftMaxPrice(maxPrice);
                    pushFilterParams({ min: minPrice, max: maxPrice });
                  }}
                  className="price-nums inline-flex items-center gap-1.5 rounded-full border border-neutral-7 bg-white px-3 py-1 text-xs font-medium text-neutral-2 transition hover:border-primary-1 hover:text-primary-1"
                >
                  <span>
                    {formatPrice(initialMinPrice ?? minPrice)} –{" "}
                    {formatPrice(initialMaxPrice ?? maxPrice)}
                  </span>
                  <IoCloseOutline size={14} />
                </button>
              ) : null}

              <button
                type="button"
                onClick={handleResetFilter}
                className="px-2 py-1 text-xs font-semibold text-primary-1 transition hover:underline"
              >
                Xóa tất cả
              </button>
            </div>
          ) : null}

          {/* Product Grid or Empty State */}
          {sortedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-7 bg-neutral-9/50 px-6 py-14 text-center">
              <h3 className="text-lg font-bold text-neutral-black">
                Không tìm thấy sản phẩm phù hợp
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-4">
                {activeFilterCount > 0
                  ? "Thử bỏ bớt một số bộ lọc hoặc mở rộng khoảng giá để xem thêm nhiều sản phẩm."
                  : "Danh mục này hiện chưa có sản phẩm. Vui lòng quay lại sau hoặc khám phá danh mục khác."}
              </p>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={handleResetFilter}
                  className="mt-5 rounded-xl bg-primary-1 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
                >
                  Xóa tất cả bộ lọc
                </button>
              ) : (
                <Link
                  href="/category"
                  className="mt-5 inline-block rounded-xl bg-primary-1 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
                >
                  Xem tất cả sản phẩm
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {sortedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 ? (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
              {pagination.page > 1 ? (
                <Link
                  href={buildUrl({ page: pagination.page - 1 })}
                  className="rounded-xl border border-neutral-7 bg-white px-3.5 py-2 text-sm font-medium text-neutral-2 transition-colors hover:border-neutral-4 hover:text-neutral-black"
                >
                  ← Trước
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-xl border border-neutral-8 px-3.5 py-2 text-sm text-neutral-5">
                  ← Trước
                </span>
              )}

              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === pagination.totalPages ||
                    Math.abs(p - pagination.page) <= 1,
                )
                .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                    acc.push("...");
                  }
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, idx) =>
                  p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-1.5 text-neutral-4">
                      …
                    </span>
                  ) : (
                    <Link
                      key={p}
                      href={buildUrl({ page: p })}
                      className={`price-nums flex h-9 min-w-9 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors ${
                        p === pagination.page
                          ? "border-neutral-black bg-neutral-black text-white"
                          : "border-neutral-7 bg-white text-neutral-2 hover:border-neutral-4 hover:text-neutral-black"
                      }`}
                    >
                      {p}
                    </Link>
                  ),
                )}

              {pagination.page < pagination.totalPages ? (
                <Link
                  href={buildUrl({ page: pagination.page + 1 })}
                  className="rounded-xl border border-neutral-7 bg-white px-3.5 py-2 text-sm font-medium text-neutral-2 transition-colors hover:border-neutral-4 hover:text-neutral-black"
                >
                  Tiếp →
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-xl border border-neutral-8 px-3.5 py-2 text-sm text-neutral-5">
                  Tiếp →
                </span>
              )}
            </div>
          ) : null}
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-neutral-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Đóng bộ lọc"
          />

          <div className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-7 px-4 py-3.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-black">
                Bộ lọc sản phẩm
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-7 text-neutral-3"
                aria-label="Đóng"
              >
                <IoCloseOutline size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <CategorySidebar
                categories={sidebarCategories}
                currentCategorySlug={currentCategorySlug}
                currentSubcategorySlug={currentSubcategorySlug}
                brandFilters={brandFilters}
                selectedBrands={selectedBrands}
                selectedOrigins={selectedOrigins}
                selectedProductType={selectedProductType}
                minPrice={minPrice}
                maxPrice={maxPrice}
                draftMinPrice={draftMinPrice}
                draftMaxPrice={draftMaxPrice}
                formatPrice={formatPrice}
                onToggleBrand={(brandId) =>
                  toggleSelection(brandId, selectedBrands, setSelectedBrands)
                }
                onToggleOrigin={(origin) =>
                  toggleSelection(origin, selectedOrigins, setSelectedOrigins)
                }
                onSelectProductType={setSelectedProductType}
                onDraftMinPriceChange={setDraftMinPrice}
                onDraftMaxPriceChange={setDraftMaxPrice}
                onApplyFilter={() => {
                  handleApplyFilter();
                  setMobileFiltersOpen(false);
                }}
                onResetFilter={() => {
                  handleResetFilter();
                  setMobileFiltersOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
