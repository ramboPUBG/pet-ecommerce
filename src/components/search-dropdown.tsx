"use client";

import SafeImage from "@/components/safe-image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoCloseOutline, IoSearchOutline } from "react-icons/io5";

interface SearchSuggestion {
  _id: string;
  name: string;
  image: string;
  price: number;
  slug?: string;
}

interface SearchDropdownProps {
  onClose?: () => void;
  variant?: "inline" | "overlay";
  autoFocus?: boolean;
}

const API_BASE =
  process.env.NEXT_PUBLIC_PET_ECOMMERCE_API || "http://localhost:9000";

export default function SearchDropdown({
  onClose,
  variant = "overlay",
  autoFocus = true,
}: SearchDropdownProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (autoFocus && variant === "overlay") {
      inputRef.current?.focus();
    }
  }, [autoFocus, variant]);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/products/search?q=${encodeURIComponent(q)}&page=1&limit=5`
      );
      if (!res.ok) throw new Error("fetch failed");
      const json = await res.json();
      const items: SearchSuggestion[] = Array.isArray(json.data)
        ? json.data.slice(0, 5)
        : [];
      setSuggestions(items);
    } catch {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void fetchSuggestions(query);
    }, 280);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsFocused(false);
        if (variant === "overlay") {
          onClose?.();
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose, variant]);

  const navigateToSearch = useCallback(
    (q: string) => {
      if (!q.trim()) return;
      setIsFocused(false);
      onClose?.();
      router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    },
    [router, onClose]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        const item = suggestions[activeIndex];
        setIsFocused(false);
        onClose?.();
        router.push(`/products/${item.slug ?? item._id}`);
      } else {
        navigateToSearch(query);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Escape") {
      setIsFocused(false);
      inputRef.current?.blur();
      onClose?.();
    }
  };

  const showDropdown =
    query.trim().length >= 2 && (variant === "overlay" || isFocused);

  const containerClass =
    variant === "inline"
      ? "relative w-full"
      : "relative w-full";

  return (
    <div ref={dropdownRef} className={containerClass}>
      <div
        className={`flex items-center gap-2.5 rounded-full border transition-all ${
          variant === "inline"
            ? "border-neutral-7 bg-neutral-9 px-4 py-2 focus-within:border-neutral-4 focus-within:bg-white focus-within:shadow-xs"
            : "border-neutral-7 bg-neutral-9 px-4 py-2.5 focus-within:border-neutral-4 focus-within:bg-white"
        }`}
      >
        <IoSearchOutline size={18} className="shrink-0 text-neutral-4" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsFocused(true)}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tìm thức ăn, pate, phụ kiện cho chó mèo..."
          className="min-w-0 flex-1 bg-transparent text-sm text-neutral-1 outline-none placeholder:text-neutral-4"
          aria-label="Tìm kiếm sản phẩm"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-activedescendant={
            activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined
          }
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              inputRef.current?.focus();
            }}
            className="rounded-full p-0.5 text-neutral-4 transition-colors hover:bg-neutral-8 hover:text-neutral-1"
            aria-label="Xóa từ khóa"
          >
            <IoCloseOutline size={18} />
          </button>
        ) : null}
        {variant === "inline" && query.trim().length > 0 ? (
          <button
            type="button"
            onClick={() => navigateToSearch(query)}
            className="shrink-0 rounded-full bg-primary-1 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-primary-2"
          >
            Tìm
          </button>
        ) : null}
      </div>

      {showDropdown && (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-neutral-7 bg-white shadow-xl ring-1 ring-black/5"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-5 text-sm text-neutral-4">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-7 border-t-primary-1" />
              Đang tìm kiếm...
            </div>
          ) : suggestions.length > 0 ? (
            <>
              <div className="divide-y divide-neutral-8">
                {suggestions.map((item, idx) => (
                  <button
                    key={item._id}
                    id={`suggestion-${idx}`}
                    role="option"
                    aria-selected={idx === activeIndex}
                    type="button"
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                      idx === activeIndex
                        ? "bg-neutral-9 text-primary-1"
                        : "hover:bg-neutral-9"
                    }`}
                    onClick={() => {
                      setIsFocused(false);
                      onClose?.();
                      router.push(`/products/${item.slug ?? item._id}`);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-neutral-8 bg-neutral-9">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="line-clamp-1 text-sm font-medium text-neutral-1">
                        {item.name}
                      </span>
                      <span className="price-nums text-xs font-semibold text-primary-1">
                        {item.price.toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-1.5 border-t border-neutral-8 bg-neutral-9/60 px-4 py-2.5 text-xs font-semibold text-primary-1 transition-colors hover:bg-primary-6"
                onClick={() => navigateToSearch(query)}
              >
                <IoSearchOutline size={15} />
                Xem tất cả kết quả cho &ldquo;{query}&rdquo;
              </button>
            </>
          ) : (
            <div className="px-4 py-5 text-center text-sm text-neutral-4">
              Không tìm thấy sản phẩm phù hợp với &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
