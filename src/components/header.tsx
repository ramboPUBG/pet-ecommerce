"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import {
  IoCartOutline,
  IoCloseOutline,
  IoMenuOutline,
  IoPersonOutline,
  IoSearchOutline,
} from "react-icons/io5";
import { BrandItem } from "@/features/guest/brand";
import { getSubCategories } from "@/features/guest/category";
import { logout } from "@/features/guest/logout";
import { useCartStore } from "@/store";
import { Category, Subcategory } from "@/types/category";
import { useToast } from "@/hooks";
import CategoryDropdown from "./category-dropdown";
import SearchDropdown from "./search-dropdown";

interface HeaderProps {
  isLoggedIn: boolean;
  isAdmin?: boolean;
  categories: Category[] | null;
  brands?: BrandItem[] | null;
}

const staticLinks = [
  { href: "/about", label: "Về Pet Spots" },
  { href: "/contact", label: "Liên hệ" },
];

export default function Header({
  isLoggedIn,
  isAdmin = false,
  categories,
  brands,
}: HeaderProps) {
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const cartCount = useCartStore((state) => state.totalItems);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileOpenCategorySlug, setMobileOpenCategorySlug] = useState<string | null>(null);
  const [mobileOpenBrandPanel, setMobileOpenBrandPanel] = useState(false);
  const [mobileSubcategories, setMobileSubcategories] = useState<Record<string, Subcategory[]>>(
    {},
  );
  const [mobileLoadingCategorySlug, setMobileLoadingCategorySlug] = useState<string | null>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const activeCategories = useMemo(
    () => categories?.filter((category) => category.is_active) ?? [],
    [categories],
  );
  const activeBrands = useMemo(() => brands?.filter((brand) => brand.slug) ?? [], [brands]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (
      mobileOpenCategorySlug &&
      !activeCategories.some((category) => category.slug === mobileOpenCategorySlug)
    ) {
      setMobileOpenCategorySlug(null);
    }
  }, [activeCategories, mobileOpenCategorySlug]);

  useEffect(() => {
    const activeCategory = activeCategories.find(
      (category) => category.slug === mobileOpenCategorySlug,
    );

    if (!mobileMenuOpen || !activeCategory) {
      return;
    }

    if (mobileSubcategories[activeCategory.slug]) {
      return;
    }

    let cancelled = false;

    const loadSubcategories = async () => {
      setMobileLoadingCategorySlug(activeCategory.slug);
      try {
        const data = await getSubCategories(activeCategory._id);
        if (cancelled) return;

        setMobileSubcategories((prev) => ({
          ...prev,
          [activeCategory.slug]: data?.filter((subcategory) => subcategory.is_active) ?? [],
        }));
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch mobile subcategories:", error);
          setMobileSubcategories((prev) => ({
            ...prev,
            [activeCategory.slug]: [],
          }));
        }
      } finally {
        if (!cancelled) {
          setMobileLoadingCategorySlug((current) =>
            current === activeCategory.slug ? null : current,
          );
        }
      }
    };

    void loadSubcategories();

    return () => {
      cancelled = true;
    };
  }, [activeCategories, mobileMenuOpen, mobileOpenCategorySlug, mobileSubcategories]);

  const handleCloseOverlays = () => {
    setSearchOpen(false);
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    try {
      await logout();
      showSuccess("Đăng xuất thành công");
      router.push("/");
      router.refresh();
    } catch {
      showError("Đăng xuất thất bại. Vui lòng thử lại.");
    }
  };

  const useTwoColBrands = activeBrands.length > 6;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-7 bg-white/95 backdrop-blur-md">
      {/* Subtle Minimal Announcement Bar */}
      <div className="bg-neutral-black text-white/85">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-1.5 text-xs">
          <p className="truncate font-normal">
            Chính hãng 100% · Giao nhanh nội thành TP.HCM · Đổi trả dễ dàng trong 7 ngày
          </p>

          <div className="hidden shrink-0 items-center gap-4 md:flex">
            <Link href="/userinfo" className="transition-colors hover:text-white">
              Kiểm tra đơn hàng
            </Link>
            <span className="text-white/25">|</span>
            <Link href="/contact" className="transition-colors hover:text-white">
              Chăm sóc khách hàng
            </Link>
            <span className="text-white/25">|</span>
            <a
              href="tel:0909090909"
              className="price-nums font-medium text-white transition-colors hover:text-primary-4"
            >
              Hotline: 0909 090 909
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-7 text-neutral-2 transition hover:border-neutral-4 hover:bg-neutral-9 lg:hidden"
            onClick={() => {
              setMobileMenuOpen((prev) => {
                const nextOpen = !prev;
                if (nextOpen) {
                  setMobileOpenCategorySlug(null);
                  setMobileOpenBrandPanel(false);
                }
                return nextOpen;
              });
              setSearchOpen(false);
              setAccountMenuOpen(false);
            }}
            aria-label="Mở menu"
          >
            {mobileMenuOpen ? <IoCloseOutline size={22} /> : <IoMenuOutline size={22} />}
          </button>

          <Link href="/" className="shrink-0" onClick={handleCloseOverlays}>
            <Image
              src="/logo.png"
              alt="Pet Spots Logo"
              width={120}
              height={60}
              className="h-9 w-auto object-contain sm:h-10"
              priority
            />
          </Link>
        </div>

        {/* Always-Visible Inline Search on Desktop */}
        <div className="hidden max-w-xl flex-1 lg:block">
          <SearchDropdown variant="inline" autoFocus={false} />
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMobileMenuOpen(false);
              setAccountMenuOpen(false);
            }}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors lg:hidden ${
              searchOpen
                ? "bg-primary-6 text-primary-1"
                : "text-neutral-2 hover:bg-neutral-9 hover:text-primary-1"
            }`}
            aria-label="Tìm kiếm"
          >
            {searchOpen ? <IoCloseOutline size={22} /> : <IoSearchOutline size={22} />}
          </button>

          {/* Account Menu */}
          <div className="relative" ref={accountMenuRef}>
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="inline-flex h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-neutral-2 transition-colors hover:bg-neutral-9 hover:text-primary-1 sm:px-3"
              aria-label="Tài khoản"
            >
              <IoPersonOutline size={20} />
              <span className="hidden sm:inline">
                {isLoggedIn ? "Tài khoản" : "Đăng nhập"}
              </span>
              <FaChevronDown
                size={10}
                className={`hidden text-neutral-5 transition-transform sm:inline ${
                  accountMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {accountMenuOpen ? (
              <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 overflow-hidden rounded-xl border border-neutral-7 bg-white p-1.5 shadow-xl ring-1 ring-black/5">
                {isLoggedIn ? (
                  <>
                    {isAdmin ? (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-primary-1 transition hover:bg-primary-6"
                      >
                        Trang quản trị
                      </Link>
                    ) : null}
                    <Link
                      href="/userinfo"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-neutral-2 transition hover:bg-neutral-9 hover:text-neutral-black"
                    >
                      Thông tin cá nhân
                    </Link>
                    <div className="my-1 border-t border-neutral-8" />
                    <button
                      type="button"
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-neutral-3 transition hover:bg-neutral-9 hover:text-primary-1"
                      onClick={handleLogout}
                    >
                      Đăng xuất
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-1 transition hover:bg-neutral-9 hover:text-primary-1"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-neutral-3 transition hover:bg-neutral-9 hover:text-primary-1"
                    >
                      Tạo tài khoản mới
                    </Link>
                  </>
                )}
              </div>
            ) : null}
          </div>

          {/* Cart Button */}
          <Link
            href="/cart"
            onClick={handleCloseOverlays}
            className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-7 bg-white px-3 text-sm font-medium text-neutral-1 transition-all hover:border-neutral-4 hover:bg-neutral-9"
            aria-label="Giỏ hàng"
          >
            <IoCartOutline size={21} />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartCount > 0 ? (
              <span className="price-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-1 px-1.5 text-[11px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {searchOpen ? (
        <div className="border-t border-neutral-8 bg-white px-4 py-2.5 lg:hidden">
          <SearchDropdown
            variant="overlay"
            autoFocus={true}
            onClose={() => setSearchOpen(false)}
          />
        </div>
      ) : null}

      {/* Desktop Category Navigation Bar */}
      <div className="hidden border-t border-neutral-8 bg-white lg:block">
        <nav className="container mx-auto flex items-center gap-7 px-4 py-2.5">
          <Link
            href="/category"
            className="text-sm font-semibold text-neutral-black transition-colors hover:text-primary-1"
          >
            Tất cả sản phẩm
          </Link>

          <span className="h-4 w-px bg-neutral-7" aria-hidden="true" />

          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-1">
            {activeCategories.map((category) => (
              <CategoryDropdown
                key={category._id}
                categoryId={category._id}
                categoryName={category.name}
                categorySlug={category.slug}
              />
            ))}

            {activeBrands.length > 0 ? (
              <div className="group relative">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 py-1 text-sm font-medium text-neutral-2 transition-colors hover:text-primary-1"
                >
                  <span>Thương hiệu</span>
                  <FaChevronDown
                    size={10}
                    className="text-neutral-5 transition-transform duration-200 group-hover:rotate-180 group-hover:text-primary-1"
                  />
                </button>

                <div className="invisible absolute left-0 top-full z-50 pt-2.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                  <div
                    className={`rounded-xl border border-neutral-7 bg-white p-2 shadow-lg ring-1 ring-black/5 ${
                      useTwoColBrands
                        ? "grid w-96 grid-cols-2 gap-1"
                        : "min-w-48 space-y-0.5"
                    }`}
                  >
                    {activeBrands.map((brand) => (
                      <Link
                        key={brand._id}
                        href={`/brands/${brand.slug}`}
                        className="block rounded-lg px-3 py-2 text-sm text-neutral-2 transition-colors hover:bg-neutral-9 hover:text-primary-1"
                      >
                        {brand.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-5">
            {staticLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-neutral-4 transition-colors hover:text-neutral-black"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-70 transition lg:hidden ${
          mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 z-40 bg-neutral-black/40 backdrop-blur-[2px] transition-opacity ${
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`absolute left-0 top-0 z-50 flex h-full w-[86%] max-w-sm flex-col overflow-hidden bg-white shadow-2xl transition-transform duration-300 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-neutral-7 px-4 py-3.5">
            <Image
              src="/logo.png"
              alt="Pet Spots Logo"
              width={110}
              height={48}
              className="h-8 w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-7 text-neutral-3 transition hover:bg-neutral-9"
              aria-label="Đóng"
            >
              <IoCloseOutline size={20} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-4">
            <div className="space-y-5">
              <div>
                <Link
                  href="/category"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mb-2 block rounded-xl bg-neutral-9 px-3.5 py-2.5 text-sm font-semibold text-neutral-black transition hover:bg-neutral-8"
                >
                  Tất cả sản phẩm
                </Link>
              </div>

              <div>
                <p className="mb-2.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-4">
                  Danh mục
                </p>

                <div className="divide-y divide-neutral-8 rounded-xl border border-neutral-7">
                  {activeCategories.map((category) => {
                    const isOpen = mobileOpenCategorySlug === category.slug;
                    const localSubcategories = (category.subcategories ?? []).filter(
                      (subcategory) => subcategory.is_active,
                    );

                    const loadedSubcategories = mobileSubcategories[category.slug];
                    const effectiveSubcategories = Array.isArray(loadedSubcategories)
                      ? loadedSubcategories
                      : localSubcategories;

                    return (
                      <div key={category._id}>
                        <div className="flex items-center gap-2 px-3.5 py-2.5">
                          <Link
                            href={`/category/${category.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="min-w-0 flex-1 text-sm font-medium text-neutral-1"
                          >
                            {category.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setMobileOpenCategorySlug((prev) =>
                                prev === category.slug ? null : category.slug,
                              )
                            }
                            className="rounded-lg p-1.5 text-neutral-4 transition hover:bg-neutral-9 hover:text-primary-1"
                            aria-label={
                              isOpen ? `Thu gọn ${category.name}` : `Mở rộng ${category.name}`
                            }
                          >
                            <FaChevronDown
                              size={11}
                              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                            />
                          </button>
                        </div>

                        {isOpen ? (
                          <div className="border-t border-neutral-8 bg-neutral-9 px-3.5 py-2">
                            {mobileLoadingCategorySlug === category.slug &&
                            !Array.isArray(loadedSubcategories) ? (
                              <div className="py-1 text-xs text-neutral-4">Đang tải...</div>
                            ) : effectiveSubcategories.length > 0 ? (
                              <div className="grid gap-1">
                                {effectiveSubcategories.map((subcategory) => (
                                  <Link
                                    key={subcategory._id}
                                    href={`/category/${category.slug}/${subcategory.slug}`}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="rounded-lg px-2 py-1.5 text-sm text-neutral-3 transition hover:bg-white hover:text-primary-1"
                                  >
                                    {subcategory.name}
                                  </Link>
                                ))}
                              </div>
                            ) : (
                              <div className="py-1 text-xs text-neutral-4">
                                Không có danh mục con
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              {activeBrands.length > 0 ? (
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileOpenBrandPanel((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-xl border border-neutral-7 px-3.5 py-2.5 text-left"
                    aria-label={
                      mobileOpenBrandPanel ? "Thu gọn thương hiệu" : "Mở rộng thương hiệu"
                    }
                  >
                    <span className="text-sm font-medium text-neutral-1">Thương hiệu</span>
                    <FaChevronDown
                      size={11}
                      className={`text-neutral-4 transition-transform ${
                        mobileOpenBrandPanel ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {mobileOpenBrandPanel ? (
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {activeBrands.map((brand) => (
                        <Link
                          key={brand._id}
                          href={`/brands/${brand.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg border border-neutral-7 px-3 py-2 text-center text-xs font-medium text-neutral-2 transition hover:border-primary-1 hover:text-primary-1"
                        >
                          {brand.name}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-center gap-2 border-t border-neutral-8 pt-4">
                {staticLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-xl border border-neutral-7 px-3 py-2 text-center text-xs font-medium text-neutral-2 transition hover:border-neutral-4"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-auto border-t border-neutral-8 pt-4">
              <div className="grid grid-cols-2 gap-2">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/userinfo"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl border border-neutral-7 px-3 py-2.5 text-center text-xs font-semibold text-neutral-1 transition hover:bg-neutral-9"
                    >
                      Tài khoản
                    </Link>
                    {isAdmin ? (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-xl border border-primary-5 bg-primary-6 px-3 py-2.5 text-center text-xs font-semibold text-primary-1"
                      >
                        Quản trị
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="col-span-2 rounded-xl border border-neutral-7 px-3 py-2.5 text-center text-xs font-medium text-neutral-3 transition hover:bg-neutral-9 hover:text-primary-1"
                    >
                      Đăng xuất
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl bg-primary-1 px-3 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-primary-2"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl border border-neutral-7 px-3 py-2.5 text-center text-xs font-semibold text-neutral-1 transition hover:bg-neutral-9"
                    >
                      Đăng ký
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </header>
  );
}
