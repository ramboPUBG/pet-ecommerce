"use client";

import SafeImage from "@/components/safe-image";
import Link from "next/link";
import { useState } from "react";
import { IoCartOutline, IoCheckmarkOutline } from "react-icons/io5";
import { useCartStore } from "@/store";
import { useToast } from "@/hooks";
import { IoMdHeart, IoMdHeartEmpty } from "react-icons/io";
import { syncOpenCartItem } from "@/features/customer/cart/servers";
import { addFavoriteProduct, removeFavoriteProduct } from "@/features/customer/userinfo/servers";
import { trackProductActivity } from "../servers";

export interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  review?: number;
  image: string;
  slug?: string;
}

interface ProductCardProps {
  product: Product;
  initialFavorited?: boolean;
}

const getCookie = (name: string): string => {
  if (typeof document === "undefined") return "";
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || "";
  return "";
};

export default function ProductCard({ product, initialFavorited = false }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const { showSuccess, showWarning } = useToast();
  const [isAddingFavorite, setIsAddingFavorite] = useState(false);
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [justAdded, setJustAdded] = useState(false);

  const formattedPrice = product.price.toLocaleString("vi-VN") + "₫";
  const hasOriginalPrice =
    typeof product.originalPrice === "number" && product.originalPrice > product.price;
  const formattedOriginalPrice = hasOriginalPrice
    ? product.originalPrice!.toLocaleString("vi-VN") + "₫"
    : "";
  const savings = hasOriginalPrice ? product.originalPrice! - product.price : 0;
  const productLink = product.slug ? `/products/${product.slug}` : "#";

  const handleTrackClick = () => {
    if (!product._id) {
      return;
    }

    const userId = getCookie("userId") || undefined;
    void trackProductActivity(userId, product._id, "click");
  };

  const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      _id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      slug: product.slug,
      quantity: 1,
    });

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
    showSuccess("Đã thêm sản phẩm vào giỏ hàng");

    const result = await syncOpenCartItem({
      productId: product._id,
      quantity: 1,
      name: product.name,
      price: product.price,
      image: product.image,
      slug: product.slug,
    });

    if (!result.success) {
      showWarning("Chưa đồng bộ được giỏ hàng lên hệ thống");
    }
  };

  const handleAddToFavorite = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAddingFavorite) {
      return;
    }

    setIsAddingFavorite(true);

    if (isFavorited) {
      const result = await removeFavoriteProduct(product._id);
      if (result.success) {
        setIsFavorited(false);
        showSuccess("Đã bỏ khỏi danh sách yêu thích");
      } else {
        showWarning("Không thể bỏ sản phẩm yêu thích");
      }
    } else {
      const result = await addFavoriteProduct(product._id);
      if (result.success) {
        setIsFavorited(true);
        showSuccess("Đã thêm vào danh sách yêu thích");
      } else {
        showWarning("Không thể thêm vào danh sách yêu thích");
      }
    }

    setIsAddingFavorite(false);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-7 bg-white transition-all duration-200 hover:border-neutral-6 hover:shadow-md">
      {/* Discount Badge */}
      {product.discount && product.discount > 0 ? (
        <span className="price-nums pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full bg-primary-1 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
          -{product.discount}%
        </span>
      ) : null}

      {/* Floating Favorite Button */}
      <button
        type="button"
        onClick={handleAddToFavorite}
        disabled={isAddingFavorite}
        aria-label={isFavorited ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
        className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 shadow-xs backdrop-blur-xs transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
          isFavorited
            ? "border-primary-5 text-primary-1"
            : "border-neutral-7/80 text-neutral-4 hover:border-primary-5 hover:text-primary-1"
        }`}
      >
        {isFavorited ? <IoMdHeart size={16} /> : <IoMdHeartEmpty size={16} />}
      </button>

      {/* Product Image */}
      <Link
        href={productLink}
        onClick={handleTrackClick}
        className="relative block aspect-square w-full overflow-hidden bg-neutral-9"
      >
        <SafeImage
          src={product.image}
          alt={product.name}
          fill
          className="object-contain p-3.5 transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <Link
          href={productLink}
          onClick={handleTrackClick}
          className="line-clamp-2 min-h-10 text-xs font-medium leading-snug text-neutral-1 transition-colors hover:text-primary-1 sm:text-sm"
        >
          {product.name}
        </Link>

        {/* Price Block */}
        <div className="mt-2.5 flex flex-col gap-0.5">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="price-nums text-sm font-bold text-primary-1 sm:text-base">
              {formattedPrice}
            </span>
            {formattedOriginalPrice ? (
              <span className="price-nums text-xs text-neutral-5 line-through">
                {formattedOriginalPrice}
              </span>
            ) : null}
          </div>
          {savings > 0 ? (
            <span className="price-nums text-[11px] font-medium text-neutral-4">
              Tiết kiệm {savings.toLocaleString("vi-VN")}₫
            </span>
          ) : (
            <span className="text-[11px] text-transparent select-none" aria-hidden="true">
              &nbsp;
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-all sm:text-sm ${
            justAdded
              ? "border-neutral-black bg-neutral-black text-white"
              : "border-neutral-7 bg-white text-neutral-1 hover:border-primary-1 hover:bg-primary-1 hover:text-white"
          }`}
        >
          {justAdded ? (
            <>
              <IoCheckmarkOutline size={16} />
              <span>Đã thêm</span>
            </>
          ) : (
            <>
              <IoCartOutline size={16} />
              <span>Thêm vào giỏ</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
