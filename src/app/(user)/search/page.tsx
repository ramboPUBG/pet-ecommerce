import { Metadata } from "next";
import Link from "next/link";
import { IoSearchOutline } from "react-icons/io5";
import ProductCard, {
  Product,
} from "@/features/guest/product/components/product-card";
import { getServerVariables } from "@/server_variables/sync";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    limit?: string;
    sortBy?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = params.q ?? "";
  return {
    title: q ? `Kết quả tìm kiếm cho "${q}" – Pet Spots` : "Tìm kiếm – Pet Spots",
    description: `Tìm kiếm sản phẩm thú cưng${q ? ` cho "${q}"` : ""} tại Pet Spots.`,
  };
}

interface SearchResult {
  data: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const SORT_OPTIONS = [
  { value: "", label: "Mặc định" },
  { value: "priceAsc", label: "Giá tăng dần" },
  { value: "priceDesc", label: "Giá giảm dần" },
  { value: "newest", label: "Mới nhất" },
];

async function searchProducts(
  q: string,
  page: number,
  limit: number,
  sortBy?: string
): Promise<SearchResult | null> {
  const apiBase =
    getServerVariables("PET_ECOMMERCE_API") || "http://localhost:9000";

  const params = new URLSearchParams({
    q,
    page: String(page),
    limit: String(limit),
  });
  if (sortBy) params.set("sortBy", sortBy);

  try {
    const res = await fetch(`${apiBase}/products/search?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as SearchResult;
  } catch {
    return null;
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const limit = Math.max(1, parseInt(params.limit ?? "12", 10) || 12);
  const sortBy = typeof params.sortBy === "string" ? params.sortBy : "";

  const result = await searchProducts(q, page, limit, sortBy || undefined);
  const products: Product[] = result?.data ?? [];
  const pagination = result?.pagination ?? {
    total: 0,
    page,
    limit,
    totalPages: 0,
  };

  const buildUrl = (overrides: Record<string, string | number>) => {
    const next: Record<string, string> = {
      q,
      page: String(page),
      limit: String(limit),
      ...(sortBy ? { sortBy } : {}),
      ...Object.fromEntries(
        Object.entries(overrides).map(([k, v]) => [k, String(v)])
      ),
    };
    return `/search?${new URLSearchParams(next).toString()}`;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-neutral-8 bg-neutral-9/60 py-6 sm:py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-neutral-4">
                Tìm kiếm sản phẩm
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-neutral-black sm:text-3xl">
                {q ? (
                  <>
                    Kết quả cho{" "}
                    <span className="text-primary-1">&ldquo;{q}&rdquo;</span>
                  </>
                ) : (
                  "Tìm kiếm sản phẩm"
                )}
              </h1>
              {q ? (
                <p className="mt-1.5 text-sm text-neutral-4">
                  Tìm thấy{" "}
                  <span className="price-nums font-semibold text-neutral-1">
                    {pagination.total}
                  </span>{" "}
                  sản phẩm phù hợp
                </p>
              ) : null}
            </div>

            {/* Sort pills */}
            {products.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-neutral-4 sm:text-sm">
                  Sắp xếp:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SORT_OPTIONS.map((opt) => (
                    <Link
                      key={opt.value}
                      href={buildUrl({ sortBy: opt.value, page: 1 })}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                        sortBy === opt.value
                          ? "border-neutral-black bg-neutral-black text-white"
                          : "border-neutral-7 bg-white text-neutral-2 hover:border-neutral-4 hover:text-neutral-black"
                      }`}
                    >
                      {opt.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {!q ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-7 bg-neutral-9/40 px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-neutral-4 shadow-xs ring-1 ring-neutral-7">
              <IoSearchOutline size={28} />
            </div>
            <p className="text-base font-semibold text-neutral-1">
              Nhập tên sản phẩm vào thanh tìm kiếm phía trên
            </p>
            <p className="text-sm text-neutral-4">
              Gợi ý: pate mèo, hạt Royal Canin, sữa tắm, đồ chơi chó mèo...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-7 bg-neutral-9/40 px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-neutral-4 shadow-xs ring-1 ring-neutral-7">
              <IoSearchOutline size={28} />
            </div>
            <p className="text-lg font-bold text-neutral-black">
              Không tìm thấy sản phẩm nào
            </p>
            <p className="max-w-md text-sm text-neutral-4">
              Thử tìm kiếm với từ khóa ngắn hơn, kiểm tra lại chính tả hoặc khám phá danh mục sản phẩm của PetSpots.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2.5">
              <Link
                href="/category"
                className="rounded-xl bg-primary-1 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
              >
                Khám phá danh mục
              </Link>
              <Link
                href="/"
                className="rounded-xl border border-neutral-7 bg-white px-5 py-2.5 text-sm font-medium text-neutral-2 transition-colors hover:bg-neutral-9"
              >
                Về trang chủ
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Product grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 ? (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
                {page > 1 ? (
                  <Link
                    href={buildUrl({ page: page - 1 })}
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
                      Math.abs(p - page) <= 1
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
                          p === page
                            ? "border-neutral-black bg-neutral-black text-white"
                            : "border-neutral-7 bg-white text-neutral-2 hover:border-neutral-4 hover:text-neutral-black"
                        }`}
                      >
                        {p}
                      </Link>
                    )
                  )}

                {page < pagination.totalPages ? (
                  <Link
                    href={buildUrl({ page: page + 1 })}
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
          </>
        )}
      </div>
    </div>
  );
}
