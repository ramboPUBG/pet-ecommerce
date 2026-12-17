"use client";

import Link from "next/link";
import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import { getSubCategories } from "@/features/guest/category";
import { Subcategory } from "@/types/category";

interface CategoryDropdownProps {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
}

export default function CategoryDropdown({
  categoryId,
  categoryName,
  categorySlug,
}: CategoryDropdownProps) {
  const [subcategories, setSubcategories] = useState<Subcategory[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const handleMouseEnter = async () => {
    if (fetched || loading) return;

    setLoading(true);
    try {
      const data = await getSubCategories(categoryId);
      setSubcategories(data);
      setFetched(true);
    } catch (error) {
      console.error("Failed to fetch subcategories:", error);
    } finally {
      setLoading(false);
    }
  };

  const activeSubcategories =
    subcategories?.filter((sub) => sub.is_active) ?? [];
  const useTwoColumns = activeSubcategories.length > 6;

  return (
    <div className="group relative" onMouseEnter={handleMouseEnter}>
      <Link
        href={`/category/${categorySlug}`}
        className="inline-flex items-center gap-1.5 py-1 text-sm font-medium text-neutral-2 transition-colors hover:text-primary-1"
      >
        <span>{categoryName}</span>
        <FaChevronDown
          size={10}
          className="text-neutral-5 transition-transform duration-200 group-hover:rotate-180 group-hover:text-primary-1"
        />
      </Link>

      <div className="invisible absolute left-0 top-full z-50 pt-2.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
        <div
          className={`rounded-xl border border-neutral-7 bg-white p-2 shadow-lg ring-1 ring-black/5 ${
            useTwoColumns ? "grid w-112 grid-cols-2 gap-1" : "min-w-52 space-y-0.5"
          }`}
        >
          {loading ? (
            <div className="col-span-full flex items-center gap-2 px-3 py-2.5 text-xs text-neutral-4">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-neutral-7 border-t-primary-1" />
              Đang tải danh mục...
            </div>
          ) : activeSubcategories.length > 0 ? (
            <>
              {activeSubcategories.map((subcategory) => (
                <Link
                  key={subcategory._id}
                  href={`/category/${categorySlug}/${subcategory.slug}`}
                  className="block rounded-lg px-3 py-2 text-sm text-neutral-2 transition-colors hover:bg-neutral-9 hover:text-primary-1"
                >
                  {subcategory.name}
                </Link>
              ))}
              <Link
                href={`/category/${categorySlug}`}
                className="col-span-full mt-1 block border-t border-neutral-8 px-3 pt-2 pb-1.5 text-xs font-semibold text-primary-1 transition-colors hover:underline"
              >
                Xem tất cả {categoryName} →
              </Link>
            </>
          ) : (
            fetched && (
              <Link
                href={`/category/${categorySlug}`}
                className="block rounded-lg px-3 py-2 text-sm text-neutral-3 hover:bg-neutral-9 hover:text-primary-1"
              >
                Xem sản phẩm {categoryName}
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  );
}
