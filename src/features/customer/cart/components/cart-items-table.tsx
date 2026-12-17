import SafeImage from "@/components/safe-image";
import Link from "next/link";
import { IoTrashOutline } from "react-icons/io5";
import type { CartItem } from "@/store";

interface CartItemsTableProps {
  items: CartItem[];
  updateItemQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  formatCurrency: (value: number) => string;
}

export default function CartItemsTable({
  items,
  updateItemQuantity,
  removeItem,
  formatCurrency,
}: CartItemsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-7 bg-white">
      {/* Desktop Table Header */}
      <div className="hidden grid-cols-[1fr_144px_140px_48px] items-center border-b border-neutral-8 bg-neutral-9/70 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-neutral-4 md:grid">
        <span>Sản phẩm ({items.length})</span>
        <span className="text-center">Số lượng</span>
        <span className="text-right">Thành tiền</span>
        <span className="sr-only">Thao tác</span>
      </div>

      <div className="divide-y divide-neutral-8">
        {items.map((item) => (
          <div key={item._id} className="px-4 py-4 sm:px-6 sm:py-5">
            {/* Mobile Item Card */}
            <div className="flex gap-3.5 md:hidden">
              <Link
                href={item.slug ? `/products/${item.slug}` : "#"}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-8 bg-neutral-9"
              >
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-contain p-1.5"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={item.slug ? `/products/${item.slug}` : "#"}
                    className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-1 transition-colors hover:text-primary-1"
                  >
                    {item.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeItem(item._id)}
                    className="shrink-0 rounded-lg p-1.5 text-neutral-4 transition-colors hover:bg-primary-6 hover:text-primary-1"
                    aria-label="Xóa sản phẩm"
                  >
                    <IoTrashOutline size={17} />
                  </button>
                </div>

                <p className="price-nums mt-1 text-xs text-neutral-4">
                  Đơn giá: {formatCurrency(item.price)}
                </p>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center overflow-hidden rounded-xl border border-neutral-7 bg-white">
                    <button
                      type="button"
                      onClick={() => updateItemQuantity(item._id, Math.max(1, item.quantity - 1))}
                      className="flex h-8 w-8 items-center justify-center text-base text-neutral-3 transition-colors hover:bg-neutral-9 hover:text-neutral-black"
                      aria-label="Giảm số lượng"
                    >
                      −
                    </button>
                    <span className="price-nums min-w-9 border-x border-neutral-8 text-center text-xs font-semibold text-neutral-1">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItemQuantity(item._id, item.quantity + 1)}
                      className="flex h-8 w-8 items-center justify-center text-base text-neutral-3 transition-colors hover:bg-neutral-9 hover:text-neutral-black"
                      aria-label="Tăng số lượng"
                    >
                      +
                    </button>
                  </div>

                  <p className="price-nums text-base font-bold text-neutral-black">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            </div>

            {/* Desktop Item Row */}
            <div className="hidden grid-cols-[1fr_144px_140px_48px] items-center gap-4 md:grid">
              <div className="flex min-w-0 items-center gap-4">
                <Link
                  href={item.slug ? `/products/${item.slug}` : "#"}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-8 bg-neutral-9"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain p-1.5"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={item.slug ? `/products/${item.slug}` : "#"}
                    className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-1 transition-colors hover:text-primary-1"
                  >
                    {item.name}
                  </Link>
                  <p className="price-nums mt-1 text-xs text-neutral-4">
                    {formatCurrency(item.price)} / sản phẩm
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="inline-flex items-center overflow-hidden rounded-xl border border-neutral-7 bg-white">
                  <button
                    type="button"
                    onClick={() => updateItemQuantity(item._id, Math.max(1, item.quantity - 1))}
                    className="flex h-9 w-9 items-center justify-center text-base text-neutral-3 transition-colors hover:bg-neutral-9 hover:text-neutral-black"
                    aria-label="Giảm số lượng"
                  >
                    −
                  </button>
                  <span className="price-nums min-w-10 border-x border-neutral-8 text-center text-sm font-semibold text-neutral-1">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateItemQuantity(item._id, item.quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center text-base text-neutral-3 transition-colors hover:bg-neutral-9 hover:text-neutral-black"
                    aria-label="Tăng số lượng"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="price-nums text-right text-base font-bold text-neutral-black">
                {formatCurrency(item.price * item.quantity)}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => removeItem(item._id)}
                  className="rounded-lg p-2 text-neutral-4 transition-colors hover:bg-primary-6 hover:text-primary-1"
                  aria-label="Xóa sản phẩm"
                >
                  <IoTrashOutline size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
